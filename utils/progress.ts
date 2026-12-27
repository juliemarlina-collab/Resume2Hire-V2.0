import {ResumeData} from '../types';
import {hasContent,optionalMissions,readiness,validReferees} from './readiness';
import {MISSION_KEYS,MISSION_LABELS} from './smartImport';

export const KEYWORDS_USED_TARGET=5;
export type Badge={id:string;label:string;earned:boolean;optional:boolean};

export function badges(data:ResumeData):Badge[]{
  const check=readiness(data).items;
  const passed=(label:string)=>!!check.find(c=>c.label===label)?.pass;
  return [
    {id:'ad',label:'Job ad',earned:passed('Job advertisement'),optional:false},
    ...MISSION_KEYS.map(k=>({id:k,label:MISSION_LABELS[k],optional:optionalMissions.includes(k),
      earned:k==='contact'?passed('Contact information'):k==='references'?validReferees(data.references):hasContent(data[k])})),
    {id:'keywords',label:'Keywords',earned:passed('At least seven job-ad keywords'),optional:false},
    {id:'photo',label:'Photo',earned:!!data.photo,optional:false}
  ];
}

export function keywordMatches(data:ResumeData){
  const text=[data.objective,data.education,data.skills,data.projects,data.work,data.activities].join('\n').toLowerCase();
  const terms=new Map(data.keywords.map(k=>[k.text.trim().toLowerCase(),k.text.trim()]));
  terms.delete('');
  return [...terms].map(([low,term])=>({term,used:new RegExp('(^|[^a-z0-9])'+low.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z0-9])').test(text)}));
}
export function usedKeywords(data:ResumeData){
  const list=keywordMatches(data);
  return {total:list.length,used:list.filter(k=>k.used).length};
}

export type Stage={title:string;state:'passed'|'stopped'|'waiting';response:string};

// A practice screening for learning. It is not a real employer ATS.
export function funnel(data:ResumeData,status:string):Stage[]{
  const has=Object.fromEntries(badges(data).map(b=>[b.id,b.earned]));
  const kw=usedKeywords(data);
  const missing=(ids:string[],names:string[])=>names.filter((_,i)=>!has[ids[i]]).join(', ');
  const basics=missing(['contact','objective','education','skills'],['contact details','career objective','education','skills']);
  const extras=missing(['ad','photo','references'],['job ad','photo','two referees']);
  const rules=[
    {title:'Can it be read?',ok:!basics,yes:'Your name, objective, education and skills are all there.',no:'Add your '+basics+'.'},
    {title:'Does it match the job?',ok:kw.total>=7&&kw.used>=KEYWORDS_USED_TARGET,yes:`${kw.used} of your ${kw.total} job-ad words appear in your resume.`,no:kw.total<7?`List at least 7 words from the job ad (you have ${kw.total}).`:`Only ${kw.used} job-ad words appear. Aim for ${KEYWORDS_USED_TARGET}, using only skills you really have.`},
    {title:'Is there proof?',ok:!!(has.projects||has.work||has.activities),yes:'You show something you actually did.',no:'Add one real example. A class project or club activity counts.'},
    {title:'Is it complete?',ok:!extras,yes:'Job ad, photo and referees are ready.',no:'Still needed: '+extras+'.'}
  ];
  let stopped=false;
  const stages:Stage[]=rules.map(r=>{
    if(stopped)return {title:r.title,state:'waiting',response:'Fix the step above first.'};
    stopped=!r.ok;
    return {title:r.title,state:r.ok?'passed':'stopped',response:r.ok?r.yes:r.no};
  });
  stages.push({title:'Lecturer review',
    state:status==='approved'?'passed':status==='rejected'?'stopped':'waiting',
    response:status==='approved'?'Approved by your lecturer.':status==='rejected'?'Sent back. Read the comments, fix and submit again.':status==='pending'?'Submitted. Waiting for your lecturer.':'Submit your resume to reach this step.'});
  return stages;
}

export function nextStep(data:ResumeData){
  const b=badges(data).find(x=>!x.earned&&!x.optional);
  if(!b)return 'Everything required is filled in. Preview your resume and submit it.';
  const how:Record<string,string>={ad:'Save your job ad in Prepare.',contact:'Add your name and email or phone.',objective:'Say which job you want and what you can offer.',education:'Add your diploma and polytechnic.',skills:'List the skills you really have.',references:'Add two referees who agreed.',keywords:'Add at least seven words from the job ad (Skills step).',photo:'Add your photo on the Preview page.'};
  return how[b.id];
}
