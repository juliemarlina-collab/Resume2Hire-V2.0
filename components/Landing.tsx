import {GraduationCap,ClipboardCheck} from 'lucide-react';
import React,{useEffect,useRef,useState} from 'react';
import {AppView} from '../types';
import {Polaroids} from './Hero';
import {replay} from '../utils/motion';

interface LandingProps {
  onNavigate: (view: AppView, from?: HTMLElement) => void;
}
const STEPS=[
  ['Prepare','Choose one job ad. Collect your certificates and old resume, if you have them.'],
  ['Build','Fill in each section with true facts about you.'],
  ['Preview','Add your photo, then check the whole page.'],
  ['Submit','Send it to your lecturer. Fix each comment if it comes back.']
] as const;

const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  const [step,setStep]=useState(0),[open,setOpen]=useState(false);
  const sheet=useRef<HTMLButtonElement>(null);
  // Stamp the lecturer's sheet once, when it is first seen.
  useEffect(()=>{
    if(!sheet.current||!('IntersectionObserver' in window))return;
    const seen=new IntersectionObserver(all=>{if(all.some(e=>e.isIntersecting)){replay(sheet.current,'pl-hit');seen.disconnect();}},{threshold:.7});
    seen.observe(sheet.current);
    return ()=>seen.disconnect();
  },[]);
  return (
    <section className="landing">
      <div className="pl-hero">
        <img src="headers/resume.webp" width={1498} height={1050} alt="Three smiling students holding a folder and a resume"/>
        <div className="pl-word" aria-hidden="true" onClick={e=>{if((e.target as HTMLElement).tagName==='SPAN')replay(e.target as HTMLElement,'pl-jump');}}>
          {[...'RESUME'].map((c,i)=><span key={i} style={{'--i':i} as React.CSSProperties}>{c}</span>)}
        </div>
      </div>

      <div className="pl-statement"><div className="pl-wrap pl-two">
        <div>
          <p className="pl-sticker">Learn · Build · Get hired</p>
          <h2>Build your first resume</h2>
          <p className="pl-lead">No experience? No problem. Turn what you have learned into a professional resume for your first job.</p>
          <div className="pl-row">
            <button type="button" onClick={e=>onNavigate(AppView.AUTH,e.currentTarget)} className="pl-btn pl-big">Get started</button>
            <button type="button" onClick={e=>onNavigate(AppView.PRACTICE,e.currentTarget)} className="pl-btn pl-big pl-light">Try a practice resume</button>
          </div>
        </div>
        <div>
          <ol className="pl-steps">{STEPS.map(([name],i)=><li key={name}><button type="button" aria-pressed={step===i} onClick={()=>setStep(i)}><b>{i+1}</b>{name}</button></li>)}</ol>
          <p className="pl-note" role="status">{STEPS[step][1]}</p>
        </div>
      </div></div>

      <div className="pl-role pl-student"><div className="pl-wrap pl-two">
        <div>
          <p className="pl-ask">Choose your role</p>
          <h3><GraduationCap aria-hidden="true"/>STUDENT</h3>
          <p className="pl-lead">Answer simple questions, tailor your resume to a job ad and submit for review.</p>
          <button type="button" onClick={e=>onNavigate(AppView.AUTH,e.currentTarget)} className="pl-btn">STUDENT LOGIN →</button>
        </div>
        <div className={'pl-fan'+(open?' pl-open':'')}><Polaroids onPick={()=>setOpen(v=>!v)}/></div>
      </div></div>

      <div className="pl-role pl-lecturer"><div className="pl-wrap pl-two">
        <div>
          <h3><ClipboardCheck aria-hidden="true"/>LECTURER</h3>
          <p className="pl-lead">Review student missions and manage approvals.</p>
          <button type="button" onClick={e=>onNavigate(AppView.LECTURER_LOGIN,e.currentTarget)} className="pl-btn">LECTURER LOGIN →</button>
        </div>
        <button type="button" ref={sheet} className="pl-sheet" aria-label="Stamp the sample resume again" onClick={()=>replay(sheet.current,'pl-hit')}><i/><i/><i/><b>APPROVED</b></button>
      </div>
      <p className="pl-built">Built for Politeknik Excellence</p></div>
    </section>
  );
};

export default Landing;
