
import React from 'react';
import { AppView, User } from '../types';

interface IntroProps {
  onNavigate: (view: AppView) => void;
  user: User;
}

const Introduction: React.FC<IntroProps> = ({ onNavigate, user }) => {
  return (
    <section className="max-w-4xl mx-auto mt-8 animate-[fadeIn_0.5s_ease-out] px-4 text-center">
      <div className="comic-box p-10 bg-white border-8 border-black rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-comic-yellow"></div>
        <div className="text-7xl mb-6">🎯</div>
        <h2 className="text-5xl font-head text-comic-ink uppercase mb-2 leading-none">WELCOME RECRUIT, {user.heroName}!</h2>
        <p className="text-xl font-bold text-gray-500 uppercase italic mb-10 tracking-tighter">Your mission to professional excellence starts here.</p>

        <div className="text-left space-y-8 mb-12">
          <div className="comic-box bg-comic-paper p-6 border-dashed border-comic-ink rotate-1">
            <h3 className="font-head text-3xl text-comic-blue mb-2 uppercase">HOW THIS WORKS</h3>
            <p className="text-sm font-bold text-gray-700 leading-relaxed">
              Resume2Hire uses an advanced ATS (Applicant Tracking System) Coach to scan your details and optimize them for industrial success. You are currently in <strong>Phase 1: The Synthesis.</strong>
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <IntroStep num="1" title="VAULT UPLOAD" desc="Attach your Job Ads, old Resumes, and Certificates in the HQ Vault." color="bg-pink-100" />
            <IntroStep num="2" title="AI EXTRACTION" desc="Our AI scans your files to auto-populate your 8 core resume missions." color="bg-sky-100" />
            <IntroStep num="3" title="POLISH & SCAN" desc="Refine each section with the ATS Coach and submit for approval." color="bg-orange-100" />
          </div>
        </div>

        <div className="pt-8 border-t-4 border-gray-100">
           <button 
             onClick={() => onNavigate(AppView.DASHBOARD)}
             className="comic-btn bg-comic-red text-white px-16 py-6 rounded-2xl text-4xl shadow-comic animate-pulse"
           >
             GO TO RESOURCE VAULT →
           </button>
           <p className="text-[10px] font-black uppercase text-gray-400 mt-4 tracking-widest italic">
             *Note: Have your Job Advertisement and Old Resume ready for upload.
           </p>
        </div>
      </div>
    </section>
  );
};

const IntroStep = ({ num, title, desc, color }: any) => (
  <div className={`comic-box p-5 ${color} flex flex-col items-center text-center rounded-2xl`}>
    <span className="bg-comic-ink text-white w-10 h-10 rounded-full flex items-center justify-center font-head text-2xl mb-3 shadow-comic-hover">{num}</span>
    <h4 className="font-head text-xl uppercase leading-none mb-2">{title}</h4>
    <p className="text-[10px] font-bold text-gray-600 uppercase leading-snug">{desc}</p>
  </div>
);

export default Introduction;
