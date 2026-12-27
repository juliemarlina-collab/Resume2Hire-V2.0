// Per-module imports for the Prepare wizard (carried over from the Phase 1.3.5 build).
import {Evidence,ResumeData} from '../types';
import {buildReviewItems,mergeReviewedItems,parseSmartImport,validateEvidence,ReviewItem} from './smartImport';

export type ModuleId='A'|'B'|'C';

export function modulePrompt(mode:ModuleId):string{
  const schema=mode==='A'
    ?{jobTitle:'',company:'',jobRequirements:['Salary: ...','Qualifications: ...','Responsibilities: ...','Requirements: ...','Application email: ...','Telephone: ...'],keywords:[{text:'',category:'Skills/Tools'}],entries:[]}
    :{entries:[{section:'activities',text:'',sources:[{type:mode==='B'?'Certificate':'Previous resume',detail:'Brief public/non-private evidence description'}]}],keywords:[]};
  return 'Return ONLY one valid JSON object for Module '+mode+' using this schema. Omit unknown fields or leave them empty. Do not invent information. '
    +(mode==='A'
      ?'Extract ALL distinct job-ad terms, qualifications, duties, skills and public employer application details. Do not add student claims. Use keyword categories Skills/Tools, Responsibilities, Soft Skills, Industry Terms. Preserve original ad wording where possible.'
      :'Use only redacted documents and verified answers; no personal contacts, photos or referees. Ask for missing facts before producing the JSON. Allowed sections: objective, education, projects, work, activities, skills; every entry needs its actual source.')
    +'\n'+JSON.stringify(schema,null,2);
}

const LABELS:Record<string,string>={'target position':'title','target job':'title','target job title':'title','job title':'title',position:'title',employer:'company',organisation:'company',organization:'company',company:'company','company name':'company',salary:'Salary','salary range':'Salary',qualifications:'Qualifications','academic qualifications':'Qualifications','minimum qualification':'Qualifications',responsibilities:'Responsibilities','job responsibilities':'Responsibilities',requirements:'Requirements','job requirements':'Requirements','technical skills':'Technical skills','soft skills':'Soft skills',experience:'Experience',location:'Location','working location':'Location','employment type':'Employment type','closing date':'Closing date','application method':'Application method','application email':'Application email',email:'Application email',telephone:'Telephone','contact number':'Telephone','ats keywords':'keywords',keywords:'keywords'};

const category=(t:string)=>/analytical|problem.solving|teamwork|communication|leadership|attention to detail/i.test(t)?'Soft Skills'
  :/excel|software|proficien|technical|tools/i.test(t)?'Skills/Tools'
  :/process|manag|prepar|audit|budget|report|transaction|records|statement|compliance/i.test(t)?'Responsibilities':'Industry Terms';

// Module A accepts either JSON or a labelled plain-text job analysis.
function parseJobReply(raw:string){
  const text=raw.trim();
  if(text.length>100000)throw Error('Response is too long. Shorten the formatting without omitting facts.');
  if(text.startsWith('{')||text.startsWith('```')||text.includes('"jobTitle"'))return parseSmartImport(text);
  const found:Record<string,string>={};let current='';
  for(const line of text.split(/\r?\n/)){
    const clean=line.trim().replace(/\*\*/g,'').replace(/^#{1,6}\s*/,'');
    if(!clean)continue;
    const match=clean.match(/^([A-Za-z ]{2,45}):\s*(.*)$/),key=match&&LABELS[match[1].trim().toLowerCase()];
    if(match&&key){current=key;found[key]=(found[key]?found[key]+'\n':'')+match[2];}
    else if(current)found[current]+='\n'+clean;
  }
  if(!found.title&&!found.company&&!found.Qualifications&&!found.Requirements&&!found.Responsibilities&&!found.keywords)
    throw Error('Could not recognise labelled job details. Use the Module A JSON request, or paste text with labels such as Target position:, Employer:, Responsibilities: and ATS keywords:.');
  const keywords=(found.keywords||'').split(/[,;\n]/).map(t=>t.trim().replace(/^(?:[-•]\s*|\d+[.)]\s*)/,'')).filter(Boolean);
  const requirements=Object.entries(found).filter(([k,v])=>!['title','company','keywords'].includes(k)&&v.trim()).map(([k,v])=>k+': '+v.trim());
  return parseSmartImport(JSON.stringify({jobTitle:(found.title||'').trim(),company:(found.company||'').trim(),jobRequirements:requirements,keywords:keywords.map(t=>({text:t,category:category(t)})),entries:[]}));
}

// A student sometimes pastes the request itself, or the request followed by the reply.
const BLANK_FORM='This is the request (the blank form), not your AI’s answer. Paste the request into your AI chat together with your job ad or documents, send it, then copy the reply the AI writes back and paste that here.';
const isBlank=(text:string)=>/:\s*(\.{3}|…)\s*$/.test(text);
function jsonBlocks(text:string){
  const found:string[]=[];let depth=0,start=-1,quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='\\')i++;else if(c==='"')quoted=false;continue;}
    if(c==='"'&&depth)quoted=true;
    else if(c==='{'){if(!depth++)start=i;}
    else if(c==='}'&&depth&&!--depth)found.push(text.slice(start,i+1));
  }
  return found;
}

export function moduleItems(mode:ModuleId,raw:string):ReviewItem[]{
  if(raw.includes('Return ONLY one valid JSON object for Module')){
    const blocks=jsonBlocks(raw);
    if(blocks.length<2)throw Error(BLANK_FORM);
    raw=blocks[blocks.length-1];
  }
  const parsed=mode==='A'?parseJobReply(raw):parseSmartImport(raw);
  const all=buildReviewItems(parsed);
  const items=all.filter(i=>!isBlank(i.text)).filter(i=>mode==='A'?i.kind!=='entry':i.kind==='entry'&&i.sources.some(s=>s.type===(mode==='B'?'Certificate':'Previous resume')));
  if(!items.length&&all.some(i=>isBlank(i.text)))throw Error(BLANK_FORM);
  if(!items.length)throw Error(mode==='A'?'No job-ad information found.':'No entries with the required source found. Use this module’s JSON request.');
  return items;
}

export function modulePatch(mode:ModuleId,data:ResumeData,evidence:Evidence,items:ReviewItem[],selected:string[]):Partial<ResumeData>{
  const picked=items.filter(i=>selected.includes(i.id));
  if(!picked.length)throw Error('Select at least one verified entry.');
  const patch=mergeReviewedItems(data,evidence,items,selected);
  if(mode==='A'){
    const next={...(patch.evidence||evidence)};
    const title=picked.find(i=>i.kind==='jobTitle'),company=picked.find(i=>i.kind==='company');
    if(title)next.jobTitle=title.text;
    if(company)next.company=company.text;
    const requirements=picked.filter(i=>i.kind==='requirement').map(i=>i.text);
    if(requirements.length)next.jobRequirements=[...new Set([...evidence.jobRequirements.split('\n'),...requirements].map(t=>t.trim()).filter(Boolean))].join('\n');
    patch.evidence=validateEvidence(next);
  }
  return patch;
}
