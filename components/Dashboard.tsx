
import React, { useRef, useState, useMemo } from 'react';
import { AppView, User, ResumeData } from '../types';
import { GeminiService } from '../services/geminiService';

interface DashboardProps {
  user: User;
  onNavigate: (view: AppView) => void;
  onUpdateResume: (data: Partial<ResumeData>) => Promise<void>;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate, onUpdateResume }) => {
  const [files, setFiles] = useState<{
    jobAdFiles: File[];
    resumeFiles: File[];
    proofFiles: File[];
  }>({
    jobAdFiles: [],
    resumeFiles: [],
    proofFiles: []
  });
  
  const [status, setStatus] = useState<'IDLE' | 'UPLOADING' | 'EXTRACTING' | 'SAVING' | 'DONE'>('IDLE');
  const [log, setLog] = useState(`CONNECTED TO POLITEKNIK HUB. IDENTITY: ${user.fullName}`);

  const jobAdInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const proofInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (key: keyof typeof files, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => ({ ...prev, [key]: [...prev[key], ...newFiles] }));
      setLog(`Added ${newFiles.length} file(s) to secure vault.`);
    }
  };

  const removeFile = (key: keyof typeof files, index: number) => {
    setFiles(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  const clearVault = () => {
    setFiles({ jobAdFiles: [], resumeFiles: [], proofFiles: [] });
    setLog("Vault cleared. Awaiting new resources.");
  };

  const handleExtractAndSync = async () => {
    const totalFiles = files.jobAdFiles.length + files.resumeFiles.length + files.proofFiles.length;
    if (totalFiles === 0) {
      alert("Please upload required documents to begin extraction!");
      return;
    }

    setStatus('EXTRACTING');
    setLog("INITIALIZING AI RECRUITER ENGINE... ⚡");

    try {
      const flatFiles: { category: string; file: File }[] = [
        ...files.jobAdFiles.map(f => ({ category: "Job Ad", file: f })),
        ...files.resumeFiles.map(f => ({ category: "Legacy Resume", file: f })),
        ...files.proofFiles.map(f => ({ category: "Achievement Proof", file: f }))
      ];

      setLog("SCANNING DOCUMENTS FOR MISSION INTEL...");
      const raw = await GeminiService.extractAll(flatFiles, user.fullName);
      
      const newResumeData: Partial<ResumeData> = { 
        contact: raw.contact || user.fullName, 
        objective: raw.objective || "", 
        education: raw.education || "", 
        work: raw.work || "", 
        activities: raw.activities || "", 
        skills: raw.skills || "", 
        projects: raw.projects || "", 
        references: raw.references || "", 
        keywords: raw.keywordBank || [] 
      };
      
      setStatus('SAVING');
      setLog("SYNCHRONIZING WITH CLOUD DATABASE...");
      await onUpdateResume(newResumeData);

      setStatus('DONE');
      setLog("SUCCESS! MISSIONS POPULATED. REDIRECTING...");
      
      setTimeout(() => {
        onNavigate(AppView.BOOTCAMP);
      }, 2500);

    } catch (error: any) {
      setStatus('IDLE');
      setLog(`ERROR: ${error.message || "Extraction failed."}`);
      alert(error.message || "Extraction failed.");
    }
  };

  const isApproved = ['approved','pending'].includes(user.status.toLowerCase());

  return (
    <section className="animate-[fadeIn_0.5s_ease-out] space-y-10 pb-20 px-4">
      {/* Step Indicator */}
      <div className="flex flex-col md:flex-row justify-between items-end border-b-4 border-black pb-4">
        <div>
          <p className="text-xs font-black uppercase text-comic-blue tracking-widest">PHASE 1 — STEP 1: THE SYNTHESIS</p>
          <h1 className="text-6xl font-head leading-none uppercase">RESOURCE VAULT</h1>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-[10px] font-black uppercase text-gray-400">SYSTEM LOG</p>
          <p className="font-bold text-xs text-comic-blue uppercase tracking-tighter">{log}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-1 gap-8">
        {/* ATS Coach Radar Preview - Expanded to full width */}
        <div className="comic-box p-8 bg-comic-paper border-4 border-black rounded-2xl shadow-comic relative overflow-hidden">
          <div className="absolute -top-4 -right-4 bg-comic-ink text-white p-3 font-head text-xl rotate-12 border-2 border-white z-10">
            RADAR
          </div>
          <h3 className="text-3xl font-head border-b-4 border-comic-ink pb-2 mb-6 uppercase">ATS COACH PREVIEW</h3>
          <div className="grid md:grid-cols-2 gap-10">
            <div className="bg-white p-6 rounded-2xl border-4 border-black shadow-comic-hover">
               <div className="text-5xl mb-2 font-head text-comic-blue">{files.jobAdFiles.length + files.resumeFiles.length + files.proofFiles.length}</div>
               <p className="font-head text-xl text-comic-ink uppercase leading-none">Files in Vault</p>
               <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase">Ready for synthesis</p>
            </div>
            <div className="bg-comic-ink text-white p-6 rounded-2xl border-4 border-comic-yellow shadow-comic-hover">
               <div className="text-5xl mb-2 font-head text-comic-yellow">READY</div>
               <p className="font-head text-xl text-white uppercase leading-none">Extraction Logic</p>
               <p className="text-[10px] font-bold text-white/50 mt-2 uppercase">Atomic Sync Enabled</p>
            </div>
          </div>
        </div>
      </div>

      {/* Resource Vault Area */}
      <div className="comic-box p-10 bg-white border-8 border-black rounded-3xl relative">
        <h3 className="text-4xl font-head text-comic-ink uppercase mb-10 border-b-8 border-comic-yellow inline-block">SECURE VAULT ACCESS</h3>
        
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <ResourceBox 
            icon="📢" title="Job Ads" desc="Required for keyword calibration." 
            onClick={() => jobAdInputRef.current?.click()} 
            files={files.jobAdFiles} 
            onRemove={(idx) => removeFile('jobAdFiles', idx)}
            color="bg-pink-100" 
          />
          <ResourceBox 
            icon="📄" title="Old Resume" desc="Source for your professional history." 
            onClick={() => resumeInputRef.current?.click()} 
            files={files.resumeFiles} 
            onRemove={(idx) => removeFile('resumeFiles', idx)}
            color="bg-sky-100" 
          />
          <ResourceBox 
            icon="🏆" title="Proof of Wins" desc="Source for awards & activities." 
            onClick={() => proofInputRef.current?.click()} 
            files={files.proofFiles} 
            onRemove={(idx) => removeFile('proofFiles', idx)}
            color="bg-orange-100" 
          />
        </div>
        
        <input type="file" ref={jobAdInputRef} className="hidden" accept=".pdf,.jpg,.jpeg,.png" multiple onChange={(e) => handleFileChange('jobAdFiles', e)} />
        <input type="file" ref={resumeInputRef} className="hidden" accept=".pdf,.jpg,.jpeg,.png" multiple onChange={(e) => handleFileChange('resumeFiles', e)} />
        <input type="file" ref={proofInputRef} className="hidden" accept="image/*,.pdf" multiple onChange={(e) => handleFileChange('proofFiles', e)} />
        
        <div className="bg-comic-paper border-4 border-black p-8 rounded-2xl flex flex-col md:flex-row items-center gap-10">
           <div className="flex-grow text-xs font-black uppercase space-y-2 text-left">
              <p className={`flex items-center gap-2 ${files.jobAdFiles.length > 0 ? 'text-green-600' : 'text-comic-red'}`}>
                {files.jobAdFiles.length > 0 ? '✅' : '❌'} 1 Target Job Advertisement
              </p>
              <p className={`flex items-center gap-2 ${files.resumeFiles.length > 0 ? 'text-green-600' : 'text-comic-red'}`}>
                {files.resumeFiles.length > 0 ? '✅' : '❌'} 1 Existing Resume/CV
              </p>
              <p className="text-gray-400 opacity-50 italic mt-4">System will automatically sync missions to cloud after extraction.</p>
           </div>
           <div className="flex flex-col items-center gap-4">
              <button 
                onClick={handleExtractAndSync} 
                disabled={status !== 'IDLE' || isApproved} 
                className={`comic-btn px-8 py-3 rounded-xl text-2xl shadow-comic transition-all ${status !== 'IDLE' ? 'bg-gray-300 opacity-50 cursor-wait' : 'bg-comic-red text-white animate-pulse'}`}
              >
                {status === 'IDLE' ? 'EXTRACT & SYNC ⚡' : status + '...'}
              </button>
              {/* Notification of successful extraction below the button */}
              {status === 'DONE' && (
                <div className="animate-bounce bg-green-500 text-white px-4 py-2 rounded-lg font-head text-xl border-4 border-black shadow-comic-hover">
                   DATA EXTRACTION SUCCESSFUL! ✅
                </div>
              )}
           </div>
        </div>
      </div>

      {/* HQ Summary / Status Hub - Moved to the end as per screenshot request */}
      <div className="comic-box p-8 bg-white border-4 border-black rounded-2xl flex flex-col shadow-comic max-w-sm mx-auto md:mx-0">
        <h3 className="text-3xl font-head border-b-4 border-comic-yellow pb-2 mb-6 uppercase">HQ SUMMARY</h3>
        <div className="space-y-4 mb-10">
           <div className="flex flex-col border-b pb-2"><span className="text-[10px] font-black text-gray-400">MISSION STATUS</span><span className="font-head text-2xl text-comic-blue">{user.status.toUpperCase()}</span></div>
           <div className="flex flex-col border-b pb-2"><span className="text-[10px] font-black text-gray-400">REGISTRATION</span><span className="font-head text-2xl text-comic-blue">{user.regNo}</span></div>
        </div>
        <div className="space-y-4 mt-auto">
           <button onClick={() => onNavigate(AppView.BOOTCAMP)} className="comic-btn w-full py-4 bg-comic-teal text-white rounded-2xl text-xl shadow-comic">WORKSHOP AREA →</button>
           <button onClick={clearVault} className="text-[10px] font-black uppercase text-comic-red underline">Clear Resource Vault</button>
        </div>
      </div>
    </section>
  );
};

const ResourceBox = ({ icon, title, desc, onClick, files, onRemove, color }: any) => (
  <div className={`border-4 border-black p-6 rounded-2xl flex flex-col transition-all shadow-comic h-full ${color}`}>
    <div className="flex items-center gap-4 mb-4">
      <div className="bg-white p-3 border-2 border-black rounded-xl shadow-comic-hover"><span className="text-3xl">{icon}</span></div>
      <h4 className="font-head text-2xl uppercase leading-none">{title}</h4>
    </div>
    <p className="text-[10px] font-black text-comic-ink/60 mb-6 flex-grow italic leading-snug">{desc}</p>
    
    <div className="mb-4 space-y-1">
      {files.map((f: File, idx: number) => (
        <div key={idx} className="flex justify-between items-center bg-white/50 px-2 py-1 rounded border border-black/10 text-[9px] font-bold">
          <span className="truncate max-w-[150px]">{f.name}</span>
          <button onClick={() => onRemove(idx)} className="text-comic-red hover:scale-125 transition-transform">✖</button>
        </div>
      ))}
    </div>

    <button onClick={onClick} className="comic-btn bg-white text-comic-ink py-3 text-xl rounded-xl shadow-comic-active hover:shadow-comic-hover">ATTACH FILES</button>
  </div>
);

export default Dashboard;
