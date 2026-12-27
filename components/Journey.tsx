import {Flag,FolderOpen,PenLine,Eye,Send} from 'lucide-react';
import React from 'react';
import {AppView,ResumeData,User} from '../types';
import {badges,nextStep} from '../utils/progress';

const STEPS=[['Start',AppView.INTRO],['Prepare',AppView.DASHBOARD],['Build',AppView.BOOTCAMP],['Preview',AppView.FINALIZATION],['Submit',AppView.COMPLETION]] as const;

const Journey=({view,data,user,onNavigate}:{view:AppView;data:ResumeData;user:User;onNavigate:(v:AppView)=>void})=>{
  const current=STEPS.findIndex(s=>s[1]===view);
  if(current<0)return null;
  const need=badges(data).filter(b=>!b.optional),done=need.filter(b=>b.earned).length,percent=Math.round(done/need.length*100);
  const locked=user.status==='pending'||user.status==='approved';
  const next=user.status==='pending'?'Wait for your lecturer. Use Refresh status to check.':user.status==='approved'?'Approved. Open Preview and export your PDF.':user.status==='rejected'?'Read your lecturer comments, fix them and submit again.':nextStep(data);
  return <nav className="journey" aria-label="Your progress">
    <ol>{STEPS.map(([label,target],i)=><li key={label}><button type="button" aria-current={i===current?'step':undefined} onClick={()=>onNavigate(target)}><b>{React.createElement([Flag,FolderOpen,PenLine,Eye,Send][i],{size:16,'aria-hidden':true})}</b>{label}</button></li>)}</ol>
    <div className="journey-bar"><i style={{width:percent+'%'}}/></div>
    <p><strong>{done} of {need.length} done ({percent}%)</strong><span>Next: {next}</span></p>
    {!locked&&view!==AppView.BOOTCAMP&&view!==AppView.FINALIZATION&&<button type="button" className="journey-go" onClick={()=>onNavigate(data.objective||data.education||data.skills?AppView.BOOTCAMP:AppView.DASHBOARD)}>CONTINUE MY RESUME →</button>}
  </nav>;
};
export default Journey;
