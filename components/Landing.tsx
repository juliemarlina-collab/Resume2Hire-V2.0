
import React from 'react';
import { AppView } from '../types';

interface LandingProps {
  onNavigate: (view: AppView) => void;
}

const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  return (
    <section className="max-w-4xl mx-auto text-center mt-12 animate-[fadeIn_0.5s_ease-out] space-y-12 px-4">
      <div className="comic-box p-12 bg-white relative">
        <div className="absolute -top-6 -right-6 bg-comic-teal text-white border-4 border-black p-3 font-head text-2xl rotate-12 shadow-[4px_4px_0_0_#000]">
          2026 EDITION
        </div>
        
        <h2 className="text-6xl md:text-8xl font-head mb-6 leading-none">
          CHOOSE YOUR <span className="text-comic-blue">PATH</span>
        </h2>
        <p className="text-2xl font-bold text-gray-700 uppercase mb-12">
          Are you here to build or review?
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          <button 
            onClick={() => onNavigate(AppView.AUTH)} 
            className="comic-box p-10 bg-comic-yellow hover:scale-105 active:scale-95 transition-all group text-left"
          >
            <div className="text-6xl mb-4 group-hover:rotate-12 transition-transform">🎓</div>
            <h3 className="text-4xl font-head text-comic-ink uppercase mb-2">STUDENT</h3>
            <p className="font-bold text-comic-ink/60 uppercase text-xs leading-tight">Build your tactical ATS-ready resume and get approved.</p>
            <div className="mt-8 comic-btn bg-white px-6 py-2 rounded inline-block text-xl">ENTER HQ →</div>
          </button>

          <button 
            onClick={() => onNavigate(AppView.LECTURER_LOGIN)}
            className="comic-box p-10 bg-comic-ink text-white hover:scale-105 active:scale-95 transition-all group text-left border-comic-yellow"
          >
            <div className="text-6xl mb-4 group-hover:rotate-12 transition-transform">🛡️</div>
            <h3 className="text-4xl font-head text-comic-yellow uppercase mb-2">LECTURER</h3>
            <p className="font-bold text-white/60 uppercase text-xs leading-tight">Review student missions and manage approvals.</p>
            <div className="mt-8 comic-btn bg-comic-yellow text-comic-ink px-6 py-2 rounded inline-block text-xl">CONTROLLER LOGIN →</div>
          </button>
        </div>

        <div className="mt-16 text-center opacity-30">
           <p className="text-xs font-bold uppercase tracking-widest">Built for Politeknik Excellence 🚀</p>
        </div>
      </div>
    </section>
  );
};

export default Landing;
