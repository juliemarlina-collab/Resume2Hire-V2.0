import {Target} from 'lucide-react';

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
        <div className="icon-hero"><Target aria-hidden="true"/></div>
        <h2 className="text-5xl font-head text-comic-ink uppercase mb-2 leading-none">YOUR FIRST RESUME STARTS HERE</h2>
        <p className="text-xl font-bold text-gray-500 uppercase italic mb-10 tracking-tighter">No previous resume or work experience? That is okay.</p>

        <div className="text-left space-y-8 mb-12">
          <div className="comic-box bg-white p-6 primer">
            <h3 className="font-head text-3xl mb-3 uppercase">Never written a resume?</h3>
            <dl>
              <dt>What is a resume?</dt><dd>One or two pages that tell an employer who you are, what you studied and what you can do.</dd>
              <dt>What is a job ad?</dt><dd>The notice for a job you want. It lists what the employer is looking for. Choose one first.</dd>
              <dt>What are keywords?</dt><dd>Important words in the job ad, such as a skill, a software or a duty.</dd>
              <dt>What is an ATS?</dt><dd>Software some employers use to sort resumes before a person reads them.</dd>
              <dt>No work experience?</dt><dd>That is normal. Class projects, clubs, sports and part-time jobs all count.</dd>
            </dl>
          </div>
          <div className="comic-box bg-comic-paper p-6 border-dashed border-comic-ink rotate-1">
            <h3 className="font-head text-3xl text-comic-blue mb-2 uppercase">HOW THIS WORKS</h3>
            <p className="text-sm font-bold text-gray-700 leading-relaxed">
              Find a suitable entry-level job ad. Answer simple questions about your education, skills and real experiences. Your answers become editable resume text. AI is optional; no API key is needed.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <IntroStep num="1" title="PREPARE" desc="Save job ad details and private supporting document links." color="bg-pink-100" />
            <IntroStep num="2" title="BUILD" desc="Answer guided questions or import checked AI suggestions." color="bg-sky-100" />
            <IntroStep num="3" title="REVIEW & SUBMIT" desc="Check your resume against the workshop checklist and submit for lecturer review." color="bg-orange-100" />
          </div>
        </div>

        <div className="pt-8 border-t-4 border-gray-100">
           <button 
             onClick={() => onNavigate(AppView.DASHBOARD)}
             className="comic-btn bg-comic-red text-white px-6 md:px-16 py-5 rounded-2xl text-4xl shadow-comic animate-pulse"
           >
             LET’S START →
           </button>
           <p className="text-[10px] font-black uppercase text-gray-400 mt-4 tracking-widest italic">
             *Note: Have your job advertisement and optional resume and certificates ready.
           </p>
           <button type="button" onClick={() => onNavigate(AppView.PRACTICE)} className="underline font-bold mt-4 min-h-[44px]">Not sure what goes in a resume? Try a practice one first</button>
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
