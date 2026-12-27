import React from 'react';
import {SECTION_ICONS} from './icons';
import {ResumeData,User} from '../types';
import {badges,funnel,keywordMatches} from '../utils/progress';
import {readRubric,rubricCriteria} from '../utils/readiness';
import {MISSION_LABELS,MissionKey} from '../utils/smartImport';

const Progress=({data,user}:{data:ResumeData;user:User})=>{
  const list=badges(data),stages=funnel(data,user.status),rubric=readRubric(user.feedbackItems);
  const comments=(user.feedbackItems||[]).filter(f=>!['SUMMARY','RUBRIC_V13'].includes(f.code));
  return (
    <div className="progress text-left">
      <section className="comic-box progress-card">
        <h3>My badges <small>{list.filter(b=>b.earned).length} of {list.length}</small></h3>
        <ul className="badges">{list.map(b=><li key={b.id} className={b.earned?'earned':''}><i aria-hidden="true">{React.createElement(SECTION_ICONS[b.id]||SECTION_ICONS.skills,{size:26})}</i><span>{b.label}</span><small>{b.earned?'Earned':b.optional?'Optional':'Not yet'}</small></li>)}</ul>
      </section>
      <section className="comic-box progress-card">
        <h3>Screening funnel</h3>
        <p>A practice run of how a resume gets filtered. It is not a real company ATS and does not promise a job.</p>
        <ol className="funnel">{stages.map((s,i)=><li key={s.title} className={s.state} style={{width:(100-i*7)+'%'}}><b>{i+1}. {s.title}</b><em>{s.state==='passed'?'PASSED':s.state==='stopped'?'STOPPED HERE':'WAITING'}</em><span>{s.response}</span></li>)}</ol>
      </section>
      {data.keywords.length>0&&<section className="comic-box progress-card">
        <h3>Job-ad words</h3>
        <p>Add a missing word only if you really have that skill. Otherwise it is a skill to learn next.</p>
        <ul className="words">{keywordMatches(data).map(k=><li key={k.term} className={k.used?'used':''}>{k.term}<small>{k.used?'In your resume':'Not in your resume'}</small></li>)}</ul>
      </section>}
      <section className="comic-box progress-card">
        <h3>Lecturer rubric {rubric&&<small>{Object.values(rubric).reduce((a,b)=>a+b,0)} / 100</small>}</h3>
        {!rubric&&<p>Your lecturer may score these after you submit.</p>}
        {rubricCriteria.map(([k,label,max])=><div key={k} className="rubric-row"><span>{label}</span><b>{rubric?rubric[k]:'–'} / {max}</b><div><i style={{width:rubric?(rubric[k]/max*100)+'%':0}}/></div></div>)}
      </section>
      <section className="comic-box progress-card">
        <h3>Lecturer comments</h3>
        {comments.length?<ul className="comments">{comments.map((c,i)=><li key={i}><b>{MISSION_LABELS[c.missionId as MissionKey]||'Whole resume'}</b>{c.message}</li>)}</ul>:<p>No comments yet.</p>}
      </section>
    </div>
  );
};
export default Progress;
