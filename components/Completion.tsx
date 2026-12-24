import React from 'react';
import { User } from '../types';

interface CompletionProps {
  user: User;
  score: number;
  onRevise: () => void;
}

const Completion: React.FC<CompletionProps> = ({ user, score, onRevise }) => {
  return (
    <div className="max-w-4xl mx-auto py-16 text-center animate-[fadeIn_0.5s_ease-out] px-4">
      <div className="comic-box bg-white p-12 relative overflow-hidden rounded-3xl border-8 border-black shadow-comic">
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none select-none text-[250px] font-head rotate-12">SUCCESS</div>
        
        <div className="relative z-10">
          <div className="text-9xl mb-8 animate-bounce drop-shadow-comic">🎯</div>
          <h2 className="text-7xl font-head text-comic-ink uppercase mb-2 leading-none">MISSION STATUS</h2>
          <div className="inline-block bg-comic-ink text-white px-8 py-2 rounded-lg font-head text-3xl uppercase rotate-1 mb-10">
            {user.status}
          </div>
          
          <div className="flex flex-col md:flex-row gap-8 items-stretch justify-center mb-12">
             <div className="flex-grow bg-comic-paper border-4 border-black p-8 rounded-2xl shadow-comic transform -rotate-1">
                <div className="text-6xl font-head text-comic-red mb-1">{score}%</div>
                <p className="font-head text-xl uppercase tracking-tighter">AI Scannability Rank</p>
             </div>
             <div className="flex-grow bg-comic-teal/10 border-4 border-black p-8 rounded-2xl shadow-comic transform rotate-1">
                <div className="text-6xl font-head text-comic-teal mb-1">{user.status}</div>
                <p className="font-head text-xl uppercase tracking-tighter">Lecturer Evaluation</p>
             </div>
          </div>

          {user.status === 'rejected' && (
            <div className="mb-12 p-8 bg-red-50 border-4 border-comic-red rounded-3xl text-left">
               <h4 className="font-head text-3xl text-comic-red uppercase mb-4">Required Revision Intel:</h4>
               <div className="space-y-4">
                  {user.lecturerFeedback?.split('\n').map((line, i) => (
                    <div key={i} className="flex gap-3 text-lg font-bold text-gray-700 italic">
                       <span className="shrink-0">⚠️</span>
                       <span>{line}</span>
                    </div>
                  ))}
               </div>
               <button onClick={onRevise} className="comic-btn bg-comic-red text-white w-full py-5 rounded-2xl text-3xl mt-10 uppercase shadow-comic transition-all active:scale-95">REVISE & RESUBMIT →</button>
            </div>
          )}

          <div className="flex flex-col md:flex-row items-center gap-8 justify-center bg-gray-50 p-10 rounded-3xl border-4 border-dashed border-gray-300">
             <div className="speech-bubble bg-white max-w-sm shadow-xl text-left border-4 border-black">
               <h4 className="font-head text-comic-blue text-2xl uppercase mb-3">ATS COACH DEBRIEF:</h4>
               <p className="font-bold text-lg leading-snug">"Excellent trajectory, Recruit! Your data is currently undergoing human-recruiter verification. Stay tactical!"</p>
             </div>
             <div className="bg-white border-4 border-black rounded-full p-6 shadow-comic coach-float">
                <svg viewBox="0 0 24 24" className="w-24 h-24 text-comic-blue fill-current">
                  <path d="M12 2a2 2 0 0 1 2 2v2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V4a2 2 0 0 1 2-2zM9 9v2h2V9H9zm4 0v2h2V9h-2zm-5 5v2h8v-2H8z" />
                </svg>
             </div>
          </div>

          <div className="mt-12">
             <button onClick={() => window.location.hash = 'dashboard'} className="font-head text-2xl uppercase underline text-gray-400 hover:text-comic-ink">Return to Mission Control</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Completion;