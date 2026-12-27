import {GraduationCap,ClipboardCheck} from 'lucide-react';
import React from 'react';
import { AppView } from '../types';
import Hero,{Polaroids} from './Hero';

interface LandingProps {
  onNavigate: (view: AppView) => void;
}

const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  return (
    <section className="landing">
      <Hero word="RESUME"/>

      <div className="band band-cream statement">
        <div>
          <span className="edition">Learn · Build · Get hired</span>
          <h2 className="font-head">BUILD YOUR <mark>FIRST RESUME</mark></h2>
          <p>No experience? No problem. Turn what you have learned into a professional resume for your first job.</p>
          <ol className="path"><li>Prepare</li><li>Build</li><li>Preview</li><li>Submit</li></ol>
          <button onClick={() => onNavigate(AppView.AUTH)} className="comic-btn bg-comic-red text-white px-8 py-3 text-xl">Get started</button>
        </div>
      </div>

      <div className="band band-ink">
        <div className="band-word font-head">Choose your role</div>
        <div className="service service-student">
          <div>
            <h3 className="font-head"><GraduationCap size={40} aria-hidden="true"/>STUDENT</h3>
            <p>Answer simple questions, tailor your resume to a job ad and submit for review.</p>
            <button onClick={() => onNavigate(AppView.AUTH)} className="comic-btn bg-white px-6 py-2 text-lg">STUDENT LOGIN →</button>
          </div>
          <Polaroids onPick={() => onNavigate(AppView.AUTH)}/>
        </div>
        <div className="service service-lecturer">
          <div>
            <h3 className="font-head"><ClipboardCheck size={40} aria-hidden="true"/>LECTURER</h3>
            <p>Review student missions and manage approvals.</p>
            <button onClick={() => onNavigate(AppView.LECTURER_LOGIN)} className="comic-btn bg-white px-6 py-2 text-lg">LECTURER LOGIN →</button>
          </div>
          <div className="review-sheet" aria-hidden="true"><i/><i/><i/><b>APPROVED</b></div>
        </div>
        <p className="built">Built for Politeknik Excellence</p>
      </div>
    </section>
  );
};

export default Landing;
