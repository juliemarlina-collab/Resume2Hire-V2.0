import React, { useState, useRef, useEffect, useMemo } from 'react';
import { BOOTCAMP_DATA, ACTION_VERBS } from '../constants';
import { ResumeData, AppView, Keyword, FeedbackItem, User } from '../types';
import { GeminiService } from '../services/geminiService';
import { ApiService } from '../services/apiService';

interface BootcampProps {
  data: ResumeData;
  user: User | null;
  feedbackItems: FeedbackItem[];
  onUpdate: (data: ResumeData) => void;
  onComplete: () => void;
  onNavigate: (view: AppView) => void;
}

interface QuickAdvice {
  optimizedText: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  coachAdvice: string[];
  atsStrengthScore: number;
}

const stepToKey: { [key: number]: keyof ResumeData } = {
  0: 'contact', 
  1: 'objective', 
  2: 'education', 
  3: 'projects', 
  4: 'work', 
  5: 'activities', 
  6: 'skills', 
  7: 'references'
};

const RobotAvatar = () => (
  <svg viewBox="0 0 24 24" className="w-12 h-12 text-comic-blue fill-current">
    <path d="M12 2a2 2 0 0 1 2 2v2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V4a2 2 0 0 1 2-2zM9 9v2h2V9H9zm4 0v2h2V9h-2zm-5 5v2h8v-2H8z" />
  </svg>
);

const Bootcamp: React.FC<BootcampProps> = ({ data, user, feedbackItems, onUpdate, onComplete, onNavigate }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [intelReport, setIntelReport] = useState<QuickAdvice | null>(null);

  const step = BOOTCAMP_DATA[currentStep];
  const activeKey = stepToKey[currentStep];
  const missionFeedback = feedbackItems.filter(f => f.missionId === activeKey || f.missionId === 'general');
  const currentContent: string = (data[activeKey] as string) || '';
  const progress = ((currentStep + 1) / BOOTCAMP_DATA.length) * 100;

  const completedCount = useMemo(() => {
    return Object.values(stepToKey).filter(key => (data[key] as string || '').trim().length > 20).length;
  }, [data]);
  const completionProgress = (completedCount / Object.keys(stepToKey).length) * 100;

  const keywordMatches = useMemo(() => {
    const combinedText = Object.values(data).filter(v => typeof v === 'string').join(' ').toLowerCase();
    return data.keywords.map(k => ({
      ...k,
      matched: combinedText.includes(k.text.toLowerCase())
    }));
  }, [data]);

  const missingKeywords = useMemo(() => 
    keywordMatches.filter(k => !k.matched).map(k => k.text),
  [keywordMatches]);

  const copyMissingKeywords = () => {
    navigator.clipboard.writeText(missingKeywords.join(', '));
    alert('Missing keywords copied!');
  };

  const getAIOptimization = async () => {
    if (!currentContent) return;
    setIsAnalyzing(true);
    setIntelReport(null);
    try {
      const result = await GeminiService.optimizeSection(
        step.title,
        currentContent,
        data.keywords.map(k => k.text)
      );
      setIntelReport(result);
    } catch (error) { 
      alert(error instanceof Error ? error.message : "AI optimization failed."); 
    } finally { 
      setIsAnalyzing(false); 
    }
  };

  const jumpToStep = (index: number) => {
    if (isAnalyzing) return;
    setCurrentStep(index);
    setIntelReport(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleManualSave = async () => {
    if (!user || !user.studentKey) return;
    setIsSaving(true);
    try {
      await ApiService.saveDraft(user.regNo, user.studentKey, data, user.status);
      alert("Mission progress saved! 💾✅");
    } catch (e) {
      alert("Manual sync failed. System logged out or connection lost.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto animate-[fadeIn_0.5s_ease-out] space-y-10 pb-48 px-4">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-end border-b-4 border-black pb-4">
        <div>
          <p className="text-xs font-black uppercase text-comic-blue tracking-widest">STEP {currentStep + 1} OF 8</p>
          <h1 className="text-5xl font-head leading-none uppercase">{step.title.split('. ')[1]}</h1>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase text-gray-400">STEP PROGRESS</p>
          <div className="w-48 h-4 bg-gray-200 border-2 border-black rounded-full overflow-hidden mt-1">
            <div className="h-full bg-comic-teal transition-all duration-500" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      {/* Completion Progress Bar */}
      <div className="bg-white border-4 border-black p-5 rounded-2xl shadow-comic pop-animation">
        <div className="flex justify-between items-center mb-3">
           <div className="flex items-center gap-2">
             <span className="text-3xl">🎯</span>
             <div>
               <h3 className="font-head text-2xl uppercase leading-none text-comic-blue">Resume Strength</h3>
               <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1">Required Mission Completion</p>
             </div>
           </div>
           <div className="text-right">
             <p className="font-head text-3xl text-comic-ink leading-none">{completedCount}/8</p>
             <p className="text-[10px] font-black text-comic-teal uppercase tracking-widest">Missions Done</p>
           </div>
        </div>
        
        <div className="w-full h-10 bg-gray-100 border-4 border-black rounded-xl overflow-hidden relative">
          <div 
            className="h-full bg-comic-yellow transition-all duration-1000 ease-out flex items-center justify-center border-r-4 border-black" 
            style={{ width: `${completionProgress}%` }}
          >
            {completionProgress > 15 && (
              <span className="text-comic-ink font-head text-xl uppercase tracking-tighter whitespace-nowrap">
                {Math.round(completionProgress)}% OPTIMIZED
              </span>
            )}
          </div>
          {completionProgress <= 15 && (
              <span className="absolute inset-0 flex items-center justify-center text-comic-ink font-head text-xl uppercase tracking-tighter">
                {Math.round(completionProgress)}% OPTIMIZED
              </span>
          )}
        </div>
        <div className="flex justify-between mt-2">
          <p className="text-[10px] font-bold text-comic-blue uppercase italic">
            Complete all 8 missions to achieve maximum ATS compatibility!
          </p>
          {completionProgress === 100 && (
            <p className="text-[10px] font-black text-comic-teal uppercase animate-bounce">
              MISSION COMPLETE! YOU ARE READY FOR EXTRACTION! 🚀
            </p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-10 items-start">
        {/* Navigation Sidebar (THE VAULT) */}
        <aside className="md:col-span-2 space-y-4 md:sticky md:top-[110px] h-fit">
          <h3 className="font-head text-2xl text-comic-blue uppercase tracking-tighter">Missions</h3>
          <div className="missions-container custom-scrollbar flex flex-col gap-1.5 pr-2">
            {BOOTCAMP_DATA.map((s, idx) => {
              const isActive = currentStep === idx;
              const hasContent = (data[stepToKey[idx]] as string || '').length > 20;
              return (
                <button key={idx} onClick={() => jumpToStep(idx)}
                  className={`px-3 py-2.5 border-2 border-black rounded font-head text-[11px] uppercase text-left transition-all ${isActive ? 'bg-comic-yellow translate-x-1 shadow-comic-active' : 'bg-white hover:bg-gray-50'}`}
                >
                  {idx + 1}. {s.title.split('. ')[1]} {hasContent ? '✅' : '⏳'}
                </button>
              );
            })}
            {/* Visual scroll indicator */}
            <div className="md:hidden text-center py-2 text-[8px] font-black text-comic-blue uppercase tracking-widest animate-pulse">
              Scroll down to view all missions ↓
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="md:col-span-7 space-y-8">
          <div className="comic-box bg-white p-6 rounded-2xl border-4 border-black">
             <div className="flex items-center gap-4 mb-4">
               <div className="bg-comic-paper p-2 rounded-lg border-2 border-black"><RobotAvatar /></div>
               <div>
                  <h4 className="font-head text-2xl text-comic-ink leading-none uppercase">ATS RECRUITER INTEL</h4>
                  <p className="text-[10px] font-black text-comic-blue uppercase tracking-widest mt-1">Mission Strategy</p>
               </div>
             </div>
             <div className="bg-gray-50 p-5 rounded-xl border-2 border-dashed border-gray-300">
                <ul className="space-y-2">
                   {step.coach.split('\n').map((line, i) => (
                     <li key={i} className="text-sm font-bold text-gray-700 flex gap-2">
                       <span className="text-comic-blue shrink-0">•</span>
                       <span>{line.replace('• ', '')}</span>
                     </li>
                   ))}
                </ul>
             </div>
          </div>

          {missionFeedback.length > 0 && <div className="comic-box p-5 bg-comic-paper rounded-xl" role="status"><h3 className="font-head text-xl">Lecturer feedback</h3>{missionFeedback.map((f,i)=><p key={i} className="text-sm whitespace-pre-wrap mt-2"><strong>{f.severity === 'must' ? 'Required: ' : 'Advice: '}</strong>{f.message}</p>)}</div>}
          <div className="comic-box p-6 bg-white min-h-[450px] flex flex-col relative rounded-2xl border-4 border-black">
             <div className="flex justify-between items-center mb-4">
               <h4 className="font-head text-xl uppercase">Tactical Entry</h4>
               {/* Removed Load Blueprint Template button as requested */}
             </div>
             <textarea 
                value={currentContent} 
                onChange={(e) => onUpdate({ ...data, [activeKey]: e.target.value })} 
                className="flex-grow w-full p-8 comic-input rounded-xl resize-none text-xl font-mono leading-relaxed focus:bg-white border-[3px]" 
                placeholder="Structure your information here..."
             />
             <div className="mt-6 flex justify-end">
                <button onClick={getAIOptimization} disabled={isAnalyzing || !currentContent} className="comic-btn bg-comic-teal text-white px-10 py-4 rounded-xl text-2xl shadow-comic transition-all active:translate-y-1">
                  {isAnalyzing ? '⚡ SCANNING...' : 'AI OPTIMIZE SCAN ✨'}
                </button>
             </div>
          </div>
        </div>

        {/* Real-time Side Panels */}
        <div className="md:col-span-3 space-y-6 md:sticky md:top-[110px] h-fit">
          {/* Keywords Radar */}
          <div className="comic-box p-5 bg-comic-ink text-white rounded-2xl border-comic-teal border-4">
             <h3 className="font-head text-xl text-comic-teal mb-3 uppercase flex justify-between items-center">
               Radar Status
               <button onClick={copyMissingKeywords} className="text-[8px] bg-white/10 px-2 py-1 rounded hover:bg-white/20">Copy List</button>
             </h3>
             <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                {keywordMatches.map((k, i) => (
                  <span key={i} className={`px-2 py-1 rounded text-[9px] font-bold border transition-all ${k.matched ? 'bg-comic-teal text-comic-ink border-comic-teal' : 'text-white/40 border-white/10'}`}>
                    {k.text} {k.matched ? '✓' : ''}
                  </span>
                ))}
             </div>
          </div>

          {/* AI Insights */}
          <div className="comic-box p-6 bg-white rounded-2xl shadow-comic border-4 border-comic-red">
             <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-full bg-comic-red flex items-center justify-center text-white font-head">AI</div>
                <h3 className="font-head text-xl text-comic-red uppercase leading-none">Optimization tips</h3>
             </div>
             <div className="space-y-4">
                {intelReport ? (
                   intelReport.coachAdvice.map((tip, i) => (
                      <div key={i} className="bg-red-50 p-3 rounded border border-comic-red/20 text-xs font-bold text-gray-700 leading-tight flex gap-2">
                         <span className="text-comic-red shrink-0">🚩</span> <span>{tip}</span>
                      </div>
                   ))
                ) : (
                   <div className="text-center py-6 opacity-30 italic">
                      <p className="text-[10px] font-bold uppercase">Awaiting AI Scan...</p>
                   </div>
                )}
             </div>
             {intelReport && (
                <button onClick={() => onUpdate({ ...data, [activeKey]: intelReport.optimizedText })} className="comic-btn w-full mt-6 bg-comic-red text-white py-3 rounded text-xl uppercase shadow-comic-hover">Apply Optimized Draft</button>
             )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 w-full bg-comic-yellow border-t-4 border-black p-5 z-40 shadow-[0_-10px_20px_rgba(0,0,0,0.1)] footer-fixed">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <button onClick={() => onNavigate(AppView.DASHBOARD)} className="font-head text-xl uppercase underline">Return to Vault</button>
          <div className="flex flex-wrap gap-2 justify-center">
            {currentStep > 0 && (
              <button onClick={() => jumpToStep(currentStep - 1)} className="comic-btn bg-white px-4 md:px-6 py-2 rounded text-lg">
                BACK
              </button>
            )}
            <button onClick={handleManualSave} disabled={isSaving} className="comic-btn bg-comic-teal text-white px-4 md:px-6 py-2 rounded text-lg shadow-comic-hover disabled:opacity-50">
              {isSaving ? '...' : 'SAVE'}
            </button>
            <button onClick={() => onComplete()} className="comic-btn bg-comic-blue text-white px-4 md:px-6 py-2 rounded text-lg shadow-comic-hover">
              PREVIEW
            </button>
            <button onClick={() => currentStep < BOOTCAMP_DATA.length - 1 ? jumpToStep(currentStep + 1) : onComplete()} className="comic-btn bg-comic-red text-white px-6 md:px-12 py-2 md:py-3 rounded text-lg md:text-2xl shadow-comic">
              {currentStep === BOOTCAMP_DATA.length - 1 ? 'PROCEED TO FINAL SCAN 🚀' : `NEXT: ${BOOTCAMP_DATA[currentStep + 1].title.split('. ')[1]} →`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Bootcamp;