import { ResumeData } from '../types';
import { hasJobEvidence } from './smartImport';
export const optionalMissions = ['projects','work','activities'];
export function hasContent(value: string) {
  // A bullet holding only an action word (not yet finished) is not content.
  value = (value||'').replace(/^\s*• \w+( (in|at))?\s*$/gm,'');
  return Boolean(value?.trim()) && !/^no (formal |relevant )?(work experience|projects?|activities|references)( to include)?( yet)?\.?$/i.test(value.trim()) && !/^(?:tbd|n\/a|none|not applicable|\[.*\])$/i.test(value.trim());
}
export function validReferees(text:string) {
  const lines=(text||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>l.split('|').map(x=>x.trim()));
  return lines.length===2 && lines.every(p=>p.length>=4 && p.slice(0,3).every(hasContent) && /([\w.+-]+@[\w.-]+\.[a-z]{2,}|\d[\d ()-]{6,}\d)/i.test(p.slice(3).join(' '))) && lines[0][0].toLowerCase()!==lines[1][0].toLowerCase();
}
export function readiness(data: ResumeData) {
  const contact = data.contact || '';
  const name = contact.split('|')[0].trim();
  const hasContact = hasContent(name) && (/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(contact) || /(?:\+?\d[\d ()-]{6,}\d)/.test(contact));
  const checks = [
    {label:'Contact information',pass:hasContact,feedback:'Add your name and at least one reachable email or phone number.'},
    {label:'Career objective',pass:hasContent(data.objective),feedback:'Explain which role you want and what you can contribute.'},
    {label:'Education',pass:hasContent(data.education),feedback:'Add your current diploma and institution.'},
    {label:'Skills',pass:hasContent(data.skills),feedback:'Add skills you genuinely possess.'},
    {label:'Job advertisement',pass:hasJobEvidence(data.evidence),feedback:'Save a job advertisement link or its requirements in Prepare.'},
    {label:'Professional photo',pass:!!data.photo,feedback:'Upload your own professional portrait.'},
    {label:'Two referees',pass:validReferees(data.references),feedback:'Enter exactly two different referees, one per line: Name | Position | Organisation | Contact (with permission).'},
    {label:'At least seven job-ad keywords',pass:new Set(data.keywords.map(k=>k.text.trim().toLowerCase()).filter(Boolean)).size>=7,feedback:'Extract at least seven distinct terms from your chosen job ad. Only claim skills you genuinely have.'}
  ];
  return {items: checks.map(c=>({...c,feedback:c.pass?'Information recorded.':c.feedback})),score:Math.round(checks.filter(c=>c.pass).length/checks.length*100),ready:checks.every(c=>c.pass)};
}
export const rubricCriteria = [
  ['content','Content completeness & relevance',25],['alignment','Job-ad alignment',25],['language','English & clarity',20],['evidence','Skills & evidence',20],['structure','Structure & readability',10]
] as const;
export function readRubric(feedback:unknown):Record<string,number>|null {
  try {
    const list=typeof feedback==='string'?JSON.parse(feedback):feedback;
    const value=JSON.parse(list.find((f:any)=>f.code==='RUBRIC_V13').message);
    return rubricCriteria.every(([k,,max])=>Number.isInteger(value[k])&&value[k]>=0&&value[k]<=max)?value:null;
  } catch {return null;}
}
