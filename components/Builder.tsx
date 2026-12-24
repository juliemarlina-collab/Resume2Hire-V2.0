
import React, { useState } from 'react';
import { ResumeData } from '../types';
import { GeminiService } from '../services/geminiService';

interface BuilderProps {
  data: ResumeData;
  onUpdate: (data: ResumeData) => void;
}

const Builder: React.FC<BuilderProps> = ({ data, onUpdate }) => {
  // Fix: activeTab state type restricted to string-based properties of ResumeData
  const [activeTab, setActiveTab] = useState<Exclude<keyof ResumeData, 'keywords' | 'photo' | 'atsScore' | 'templateId'>>('contact');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiTip, setAiTip] = useState<string | null>(null);

  // Fix: Aligning the keys in the tabs array with the actual properties in ResumeData
  const tabs: { key: Exclude<keyof ResumeData, 'keywords' | 'photo' | 'atsScore' | 'templateId'>; label: string }[] = [
    { key: 'contact', label: 'Contact' },
    { key: 'objective', label: 'Profile' },
    { key: 'education', label: 'Education' },
    { key: 'work', label: 'Work' },
    { key: 'activities', label: 'Activities' },
    { key: 'skills', label: 'Skills' },
    { key: 'projects', label: 'Projects' },
    { key: 'references', label: 'Refs' },
  ];

  const handleChange = (val: string) => {
    // onUpdate expects ResumeData; with activeTab restricted to string keys, this assignment is valid
    onUpdate({ ...data, [activeTab]: val });
  };

  const getAIOptimization = async () => {
    // Narrowing content to string to avoid potential type issues within the async closure
    const content = data[activeTab] as string;
    if (!content) return;
    
    setIsAnalyzing(true);
    setAiTip(null);
    
    try {
      const tip = await GeminiService.getCoachFeedback(activeTab, content);
      setAiTip(tip);
    } catch (error) {
      console.error(error);
      setAiTip("Oops, my AI circuits got tangled! Just remember to use action verbs!");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto animate-[fadeIn_0.5s_ease-out]">
      <div className="grid md:grid-cols-12 gap-8">
        
        {/* Navigation Sidebar */}
        <div className="md:col-span-3 space-y-2">
          <h3 className="font-head text-2xl mb-4 text-comic-blue">Resume Parts</h3>
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setAiTip(null);
              }}
              className={`w-full text-left p-3 border-2 border-black font-bold rounded transition-all flex justify-between items-center ${
                activeTab === tab.key ? 'bg-comic-yellow translate-x-2' : 'bg-white hover:bg-gray-100'
              }`}
            >
              <span>{tab.label}</span>
              {data[tab.key] ? '✅' : '⏳'}
            </button>
          ))}
          
          <div className="mt-8 p-4 bg-comic-ink text-white rounded comic-box">
             <h4 className="font-head text-xl text-comic-teal mb-2">Export Options</h4>
             <button 
                onClick={() => alert('PDF Export requires lecturer approval!')}
                className="w-full bg-comic-red py-2 rounded font-head text-lg hover:opacity-80 transition-all"
             >
               Download PDF
             </button>
          </div>
        </div>

        {/* Input Area */}
        <div className="md:col-span-6">
          <div className="comic-box p-6 bg-white min-h-[500px] flex flex-col">
            <h2 className="text-3xl font-head mb-4 text-comic-ink uppercase border-b-4 border-comic-yellow inline-block">
              Edit: {activeTab}
            </h2>
            
            {/* data[activeTab] is now guaranteed to be a string based on activeTab type restriction */}
            <textarea
              value={data[activeTab] as string}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={`Write your ${activeTab} details here... Use the tips from the bootcamp!`}
              className="flex-grow w-full p-4 comic-input rounded-lg resize-none text-lg leading-relaxed focus:bg-comic-paper"
            />
            
            <div className="mt-4 flex justify-between items-center">
              <span className="text-xs font-bold text-gray-400">Word Count: {(data[activeTab] as string).split(/\s+/).filter(Boolean).length}</span>
              <button 
                onClick={getAIOptimization}
                disabled={isAnalyzing || !data[activeTab]}
                className="comic-btn bg-comic-teal text-white px-6 py-2 rounded text-lg flex items-center gap-2 disabled:opacity-50"
              >
                {isAnalyzing ? 'Thinking...' : '✨ Optimize with AI'}
              </button>
            </div>
          </div>
        </div>

        {/* AI Feedback / Preview Area */}
        <div className="md:col-span-3">
          <div className="comic-box p-6 bg-comic-paper min-h-[300px]">
            <h3 className="font-head text-2xl text-comic-red mb-4">Coach's Live Feedback</h3>
            
            {aiTip ? (
              <div className="animate-[slideIn_0.3s_ease-out]">
                 <div className="bg-white p-4 border-2 border-black rounded shadow-comic relative">
                    <div className="absolute -top-3 -right-2 text-2xl">✨</div>
                    <p className="text-sm font-bold text-gray-800 whitespace-pre-wrap">{aiTip}</p>
                 </div>
                 <button 
                  onClick={() => setAiTip(null)}
                  className="mt-4 text-xs font-bold underline text-comic-blue"
                 >
                   Got it!
                 </button>
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="text-5xl mb-4 grayscale opacity-30">🕵️‍♀️</div>
                <p className="font-bold text-sm text-gray-500 italic">
                  Write something and click "Optimize" to get my expert secret sauce!
                </p>
              </div>
            )}
            
            <div className="mt-10 border-t-2 border-dashed border-gray-400 pt-6">
              <h4 className="font-head text-lg mb-2">Live Checklist</h4>
              {/* Using type assertion to string because keywords is excluded from activeTab */}
              <ChecklistItem label="No typos" checked={(data[activeTab] as string).length > 10} />
              <ChecklistItem label="Action verbs used" checked={(data[activeTab] as string).toLowerCase().includes('managed') || (data[activeTab] as string).toLowerCase().includes('produced')} />
              <ChecklistItem label="Professional tone" checked={(data[activeTab] as string).length > 0 && !(data[activeTab] as string).includes('!')} />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

const ChecklistItem: React.FC<{ label: string; checked: boolean }> = ({ label, checked }) => (
  <div className="flex items-center gap-2 mb-1">
    <div className={`w-4 h-4 border-2 border-black rounded flex items-center justify-center text-[10px] ${checked ? 'bg-green-400' : 'bg-white'}`}>
      {checked ? '✓' : ''}
    </div>
    <span className={`text-[10px] font-bold ${checked ? 'line-through opacity-50' : ''}`}>{label}</span>
  </div>
);

export default Builder;
