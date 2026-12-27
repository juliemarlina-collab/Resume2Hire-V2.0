import {notify} from './Notices';
import {Download} from 'lucide-react';
import ModuleImport from './ModuleImport';
import {ModuleId,modulePatch} from '../utils/moduleImport';
import React,{useState} from 'react';
import {AppView,User,ResumeData,Evidence} from '../types';
import StepGuide from './StepGuide';
import {STUDENT_STEPS} from '../utils/guideSteps';
import {EMPTY_EVIDENCE,EVIDENCE_LIMITS,MISSION_KEYS,MISSION_LABELS,MissionKey,SmartImport,buildPrompt,parseSmartImport,buildReviewItems,ReviewItem,mergeReviewedItems,FIX_JSON_PROMPT,validateEvidence,hasJobEvidence,jobPromptContext,hasPromptJobContext,shareableJobAdUrl,MODULE_B_MESSAGE,MODULE_C_MESSAGE,FINAL_IMPORT_MESSAGE} from '../utils/smartImport';
interface Props {user:User;data:ResumeData;onNavigate:(view:AppView)=>void;onUpdateResume:(data:Partial<ResumeData>)=>Promise<void>;}
const links={ChatGPT:'https://chatgpt.com/',Gemini:'https://gemini.google.com/',Copilot:'https://copilot.microsoft.com/'} as const;
const inputClass='comic-input block w-full p-3 rounded-lg bg-white font-body text-base mt-1';
const panel='comic-box bg-white p-5 md:p-8 rounded-2xl border-4 border-black';
const btn='comic-btn px-5 py-3 rounded-lg font-head text-xl disabled:opacity-50';
const Dashboard:React.FC<Props>=({user,data,onNavigate,onUpdateResume})=>{
  const [evidence,setEvidence]=useState<Evidence>({...EMPTY_EVIDENCE,...data.evidence});
  const [platform,setPlatform]=useState<keyof typeof links>('ChatGPT');
  const [oldResume,setOldResume]=useState(!!data.evidence?.oldResumeUrl),[cert,setCert]=useState(!!data.evidence?.certificatesUrl);
  const [raw,setRaw]=useState(''),[preview,setPreview]=useState<SmartImport|null>(null);
  const [selected,setSelected]=useState<string[]>([]),[confirmed,setConfirmed]=useState(false);
  const [privacy,setPrivacy]=useState([false,false,false]);
  const [includeJobLink,setIncludeJobLink]=useState(true);
  const [jobShareConfirmed,setJobShareConfirmed]=useState(false);
  const privacyReady=privacy.every(Boolean);
  const [showFix,setShowFix]=useState(false);
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  const [copied,setCopied]=useState('');
  const [copyStatus,setCopyStatus]=useState<Record<string,string>>({});
  const locked=['pending','approved'].includes(user.status);
  const jobContext=jobPromptContext(evidence,includeJobLink);
  const contextReady=hasPromptJobContext(jobContext);
  const promptReady=privacyReady&&jobShareConfirmed&&contextReady;
  const prompt=buildPrompt(oldResume,cert,jobContext);
  const changeDocuments=(kind:'certificate'|'resume',available:boolean)=>{kind==='certificate'?setCert(available):setOldResume(available);setCopied('');setCopyStatus({});setConfirmed(false);};
  const changeEvidence=(key:keyof Evidence,value:string)=>{
    setEvidence(p=>({...p,[key]:value}));
    if(key==='certificatesUrl'&&value.trim())setCert(true);if(key==='oldResumeUrl'&&value.trim())setOldResume(true);
    if(['jobAdUrl','jobRequirements','jobTitle','company'].includes(key)){
      setJobShareConfirmed(false);setCopied('');setCopyStatus({});setPreview(null);setSelected([]);setConfirmed(false);
    }
  };
  const items=preview?buildReviewItems(preview):[];
  const [stage,setStage]=useState(-1),[imported,setImported]=useState<ModuleId[]>([]);
  const STEPS=['Get ready','Job ad','Certificates','Old resume','Build my resume'];
  const done=[privacyReady,hasJobEvidence(data.evidence),imported.includes('B'),imported.includes('C'),!!(data.objective?.trim()&&data.skills?.trim())];
  const REQUIRED=[0,1,4],doneCount=REQUIRED.filter(i=>done[i]).length;
  const HINTS=['Tick 3 privacy boxes','Add your job ad using AI','Only if you have certificates','Only if you have an old resume','Answer the AI interview, then import'];
  const goTo=(n:number)=>{setStage(n);requestAnimationFrame(()=>document.getElementById('sec-head-'+n)?.scrollIntoView({block:'start',behavior:'smooth'}));};
  const head=(n:number)=><button type="button" id={'sec-head-'+n} className={'r2h-acc'+(done[n]?' done':'')} aria-expanded={stage===n} disabled={busy} onClick={()=>stage===n?setStage(-1):goTo(n)}>
    <span className="r2h-acc-num">{done[n]?'✓':n+1}</span><span className="r2h-acc-title"><strong>{STEPS[n]}</strong><small>{HINTS[n]}</small></span>
    <span className="r2h-acc-status">{done[n]?'Done':REQUIRED.includes(n)?'To do':'Optional'}</span><span aria-hidden="true">{stage===n?'▲':'▼'}</span></button>;
  const howTo=(steps:React.ReactNode[])=><div className="r2h-howto"><h3>What to do</h3><ol>{steps.map((step,i)=><li key={i}>{step}</li>)}</ol></div>;
  const aiLinks=privacyReady&&<span className="r2h-ai-links">{Object.entries(links).map(([name,url])=><a key={name} href={url} target="_blank" rel="noopener noreferrer">{name} ↗</a>)}</span>;
  const nextButton=(n:number)=><button type="button" className="r2h-acc-next" disabled={busy} onClick={()=>goTo(n)}>Next: {STEPS[n]} →</button>;
  const saveModule=async(mode:ModuleId,found:ReviewItem[],picked:string[])=>{
    if(locked||busy||!privacyReady)throw Error('Draft locked or privacy checks incomplete.');
    setBusy(true);
    try{
      const patch=modulePatch(mode,data,validateEvidence(evidence),found,picked);
      await onUpdateResume(patch);
      if(patch.evidence)setEvidence(patch.evidence);
      setImported(old=>[...old.filter(x=>x!==mode),mode]);
      setPreview(null);setConfirmed(false);setError('');setMessage('');
      const next={A:2,B:3,C:4}[mode];
      notify({title:{A:'Job ad completed ✓',B:'Certificates completed ✓',C:'Old resume completed ✓'}[mode],text:picked.length+' verified items saved to your draft.',action:{label:'Next: '+STEPS[next],run:()=>goTo(next)}});
    }finally{setBusy(false);}
  };
  const lockNote=!privacyReady&&<div className="r2h-lock"><span>Finish the 3 privacy checks to unlock the prompt and import.</span><button type="button" className="comic-btn bg-white px-4 py-2 rounded-lg text-sm" onClick={()=>goTo(0)}>Go to privacy check</button></div>;
  const copyModule=async(id:string,text:string,ready:boolean)=>{
    if(!ready||busy)return;
    try{await navigator.clipboard.writeText(text);setCopyStatus(p=>({...p,[id]:'Prompt copied. Paste it into the SAME AI chat.'}));notify({title:'Prompt copied',text:'Now paste it into the same AI chat. Cover your IC number, address and phone before you upload anything.'});}
    catch{setCopyStatus(p=>({...p,[id]:'Clipboard unavailable. Select the visible prompt text and copy it manually.'}));}
  };
  const modulePrompt=(id:string,title:string,text:string,ready:boolean,help:string,buttonLabel:string)=>(
    <div id={'prompt-'+id} className="scroll-mt-28 bg-white border-2 border-black rounded-xl p-4 space-y-3">
      <h3 className="font-head text-2xl">{title}</h3><p className="text-sm">{help}</p>
      <textarea aria-label={title} readOnly disabled={!ready} value={text} rows={5} className={inputClass+' text-sm font-mono disabled:bg-gray-50 disabled:opacity-80'}/>
      <button className={btn+' bg-comic-blue text-white w-full sm:w-auto'} disabled={!ready||busy} onClick={()=>copyModule(id,text,ready)}>{buttonLabel}</button>
      {!ready&&<p className="text-sm font-bold text-comic-blue">{!privacyReady?'Complete the privacy checkpoint above to unlock copying.':!promptReady?'Tick the job-ad confirmation above first.':'Select this optional module above to enable its prompt.'}</p>}
      {copyStatus[id]&&<p role="status" className="text-sm font-bold text-comic-blue">{copyStatus[id]}</p>}
    </div>
  );
  const field=(key:keyof Evidence,label:string,placeholder:string,multi=false)=>(
    <label className="block font-bold text-sm">{label}
      {multi?<textarea rows={4} value={evidence[key]} maxLength={EVIDENCE_LIMITS[key]} onChange={e=>changeEvidence(key,e.target.value)} disabled={locked||busy} placeholder={placeholder} className={inputClass}/>:<input value={evidence[key]} maxLength={EVIDENCE_LIMITS[key]} onChange={e=>changeEvidence(key,e.target.value)} disabled={locked||busy} placeholder={placeholder} className={inputClass} type={key.endsWith('Url')?'url':'text'}/>}
    </label>);
  const save=async(advance=false,importing=false)=>{
    if(locked||busy)return;
    setError('');setMessage('');setBusy(true);
    try{
      const cleaned=validateEvidence(evidence);
      if(advance && !hasJobEvidence(cleaned))throw Error('Add a job advertisement URL or at least 20 characters of its requirements before continuing.');
      let update:Partial<ResumeData>={evidence:cleaned};
      if(importing){
        if(!preview||!confirmed||!privacyReady)throw Error('Complete the privacy checkpoint and verify each selected entry first.');
        update=mergeReviewedItems(data,cleaned,items,selected);
      }
      await onUpdateResume(update);
      setEvidence(update.evidence||cleaned);
      if(importing){setPreview(null);setRaw('');setConfirmed(false);setMessage('Verified information imported and saved. Open the workshop to review your missions.');notify({title:"You're all set!",text:"Let's check your first resume draft.",action:{label:'Check my draft',run:()=>onNavigate(AppView.BOOTCAMP)}});}
      else{setMessage('Resource Vault saved.');notify({title:'Saved ✓',text:'Your job details and links are saved to your draft.'});}
      if(advance)onNavigate(AppView.BOOTCAMP);
    }catch(e){setError(e instanceof Error?e.message:'Unable to save. Please try again.');}
    finally{setBusy(false);}
  };
  const validate=()=>{
    setError('');setMessage('');setPreview(null);setConfirmed(false);setSelected([]);setShowFix(false);
    try{
      const result=parseSmartImport(raw);
      setPreview(result);
    }catch(e){setError(e instanceof Error?e.message:'Invalid JSON.');}
  };
  const copy=async(fix=false)=>{if(!privacyReady||(!fix&&!promptReady))return;try{await navigator.clipboard.writeText(fix?FIX_JSON_PROMPT:prompt);notify({title:'Prompt copied',text:'Open your AI assistant and paste it in.'});setCopied(fix?'Fix prompt copied. Paste into the same AI chat.':'Prompt copied with your job advertisement details. Open your AI assistant and paste it into a new chat.');}catch{if(fix)setShowFix(true);setCopied('Select the prompt text and copy it manually.');}};
  return <section className="r2h-wizard max-w-6xl mx-auto space-y-6 px-1 md:px-4 pb-20">
    <div className="border-b-4 border-black pb-4">
      <h1 className="font-head text-5xl md:text-6xl mt-2">PREPARE YOUR RESUME</h1>
      <p className="font-bold mt-2">Welcome, {user.fullName}. Status: {user.status}.</p>
    </div>
    {locked?<div className={panel}><p>Your submission is locked for review. You can view the saved evidence but cannot change it.</p>
    <div className="grid gap-4 mt-4">{field('jobTitle','Job title','')}{field('company','Employer','')}{field('jobAdUrl','Job advertisement URL','')}{field('jobRequirements','Job requirements','',true)}{field('oldResumeUrl','Existing resume link','')}{field('certificatesUrl','Certificate folder link','')}</div>
    <button className={btn+' bg-comic-yellow mt-5'} onClick={()=>onNavigate(AppView.BOOTCAMP)}>VIEW MISSION STATUS</button></div>:
    <>
      <nav id="prepare-wizard-nav" aria-label="Your progress">
        <p className="r2h-wizard-step">YOUR PROGRESS · {doneCount} OF 3 REQUIRED STEPS DONE</p>
        <div className="r2h-bar" role="progressbar" aria-valuemin={0} aria-valuemax={3} aria-valuenow={doneCount}><span style={{width:doneCount/3*100+'%'}}/></div>
        <p className="r2h-acc-hint">Tap a step to open it. Tap again to close it.</p>
      </nav>
      {head(0)}
      <div id="r2h-setup" hidden={stage!==0} className={panel+' space-y-5'}>
        <h2 className="font-head text-3xl">Your preparation kit</h2>
        <p>The job ad tells us what the employer wants. Your certificates, previous resume and interview answers tell us what you can honestly offer.</p>
        <div className="grid sm:grid-cols-3 gap-3">{([
          ['A','Job ad','Required','Find what the employer wants.','#E0F2FE'],
          ['B','Certificates','If available','Identify genuine activities and achievements.','#DCFCE7'],
          ['C','Previous resume','If available','Improve the information you already have.','#F3E8FF']
        ] as const).map(([letter,title,status,desc,color])=><a key={letter} href={'#module-'+letter.toLowerCase()} onClick={e=>{e.preventDefault();goTo({A:1,B:2,C:3}[letter]);}} style={{background:color}} className="border-2 border-black rounded-xl p-4 block hover:shadow-comic-hover"><span className="font-head text-3xl text-comic-blue">{letter}</span><h3 className="text-lg font-bold mt-1">{title}</h3><p className="text-xs font-bold uppercase">{status}</p><p className="text-sm mt-2">{desc}</p></a>)}</div>
        <h2 className="font-head text-3xl">Is this your first resume?</h2>
        <div className="grid md:grid-cols-2 gap-3">{([['first','My first resume','Start with guided questions. No old resume or job experience needed.'],['upgrade','Improve my resume','Bring an existing resume if available. Check and update it.']] as const).map(([mode,title,desc])=><button key={mode} disabled={busy} aria-pressed={evidence.learningMode===mode} onClick={()=>setEvidence(p=>({...p,learningMode:mode}))} className={'rounded-xl p-4 text-left border-2 border-black '+(evidence.learningMode===mode?'bg-comic-yellow':'bg-white')}><strong className="block text-lg">{title}</strong><span className="text-sm">{desc}</span></button>)}</div>
      <div id="privacy-checkpoint" className="scroll-mt-24 bg-amber-50 border-2 border-black rounded-xl p-4 md:p-6 space-y-4">
        <h2 className="font-head text-3xl">Privacy checkpoint — before using AI</h2>
        <p>Make a separate copy of every document. Permanently cover or crop your IC number, address, phone, email, signature, private QR codes and referee contacts. Use the private original only for your lecturer if required.</p>
        <img src="./examples/redaction-example.webp" alt="Fictional sample certificate before and after opaque redaction of IC number, phone and address" className="w-full max-w-3xl mx-auto rounded-lg border-2 border-black"/>
        <p className="text-sm">Example only. Use an opaque cover and export a new flattened image or PDF. Open the saved copy to check that hidden text cannot be selected or recovered. If you cannot redact safely, type only necessary details instead. Do not send photos or referee details to AI.</p>
        {['I checked the documents and removed IC numbers, addresses and private contact details (or I am entering safe text only).','I will not send my photo, private referee details, signatures or unredacted document links to an external AI.','I will share only relevant, redacted facts and check the AI’s suggestions against my own evidence.'].map((label,i)=><label key={i} className="flex items-start gap-3 p-3 rounded-lg bg-comic-paper font-bold text-sm"><input className="mt-1" type="checkbox" checked={privacy[i]} disabled={busy} onChange={e=>{setPrivacy(prev=>prev.map((x,j)=>i===j?e.target.checked:x));setConfirmed(false);}}/>{label}</label>)}
        {!privacyReady&&<p className="font-bold text-comic-red text-sm">Confirm all three checks to unlock the AI prompt and import. Manual resume building remains available.</p>}
      </div>
      {privacyReady&&nextButton(1)}
      </div>
        {head(1)}
        <section id="module-a" hidden={stage!==1} className="scroll-mt-24 space-y-4 bg-sky-50 border-2 border-black rounded-xl p-4 md:p-6">
        {lockNote}
        {howTo([<>Tap <b>Copy request</b> below.</>,<>Open your AI and paste it, <b>together with your job ad</b> (screenshot or text). Send. {aiLinks}</>,<>Copy the AI’s reply, paste it in the box below, then tap <b>Check response</b>.</>,<>Tick <b>This matches my job ad</b>, then tap <b>Import &amp; save</b>.</>])}
        <ModuleImport mode="A" onPrivacy={privacyReady?undefined:()=>goTo(0)} enabled={privacyReady} busy={busy} onSave={saveModule}/>
        <details className="r2h-more"><summary>More options: type the job details yourself</summary>
        <div className="grid md:grid-cols-2 gap-4">{field('jobTitle','Target job title','e.g. Junior Accounts Assistant')}{field('company','Employer','e.g. ABC Sdn Bhd')}</div>
        {field('jobAdUrl','Job advertisement link (HTTPS)','https://...')}
        {field('jobRequirements','Job requirements (paste from the ad)','Paste essential qualifications, skills and responsibilities...',true)}
        <button type="button" className={btn+' bg-white'} disabled={busy} onClick={()=>save()}>SAVE JOB DETAILS</button>
        </details>
        {done[1]&&nextButton(2)}
        </section>
        {head(2)}
        <section id="module-b" hidden={stage!==2} className="scroll-mt-24 bg-green-50 space-y-4 border-2 border-black p-4 md:p-6 rounded-xl">
          {lockNote}
          <div className="flex flex-wrap gap-2"><button disabled={busy} aria-pressed={cert} onClick={()=>changeDocuments('certificate',true)} className={'border-2 border-black rounded-lg p-3 font-bold '+(cert?'bg-comic-yellow':'bg-white')}>I have certificates</button><button disabled={busy} aria-pressed={!cert} onClick={()=>changeDocuments('certificate',false)} className={'border-2 border-black rounded-lg p-3 font-bold '+(!cert?'bg-comic-yellow':'bg-white')}>None / skip for now</button></div>
          {cert?howTo([<>Tap <b>Copy request</b> below.</>,<>Paste it in the <b>same AI chat</b> and attach your certificates (IC number covered). Send. {aiLinks}</>,<>Copy the AI’s reply, paste it in the box below, then tap <b>Check response</b>.</>,<>Tick the correct items and “I checked”, then tap <b>Import &amp; save</b>.</>]):<p className="bg-white p-3 rounded text-sm">No certificates? That’s fine. Skip this step.</p>}
          <ModuleImport mode="B" onPrivacy={privacyReady?undefined:()=>goTo(0)} enabled={privacyReady&&cert} busy={busy} onSave={saveModule}/>
          <details className="r2h-more"><summary>More options and examples</summary>
          {cert?<><div className="grid md:grid-cols-2 gap-3 text-sm"><div className="bg-white border rounded p-3"><strong>What to provide</strong><ul className="list-disc pl-5 mt-1"><li>Redacted certificate PDF, photo or typed details.</li><li>Programme title, organiser, year, actual participation or award.</li><li>What you did or learned during the programme.</li></ul><p className="mt-2">Attach to the same external AI conversation when Module B is requested. Use one or more certificates.</p></div><div className="bg-white border rounded p-3"><strong>What AI extracts</strong><p>Translated programme titles, dates, roles and supported achievements. Assign to education, curricular activities, projects or real skills.</p><p className="mt-2"><strong>Example:</strong> Sijil Penyertaan Bengkel Excel → Excel Workshop — Participant. Add a bullet about formulas only if you genuinely practised them.</p></div></div></>:<p className="bg-white p-3 rounded text-sm">No certificates? You can still include truthful activities and coursework from your interview answers. Module B will be skipped.</p>}
          {field('certificatesUrl','Certificate folder link (optional, lecturer review only)','https://drive.google.com/...')}
          <p className="text-xs">Keep your original certificate folder private. Resume2Hire never forwards this link to the AI.</p>
          {modulePrompt('b','Module B — Ready-to-copy certificate prompt',MODULE_B_MESSAGE,promptReady&&cert,'Select “I have certificates”, then paste this message into the SAME AI chat and attach your redacted certificate copies (or safe extracts). Skip if none.','COPY MODULE B PROMPT')}
          </details>
          {nextButton(3)}
        </section>
        {head(3)}
        <section id="module-c" hidden={stage!==3} className="scroll-mt-24 bg-purple-50 space-y-4 border-2 border-black p-4 md:p-6 rounded-xl">
          {lockNote}
          <div className="flex flex-wrap gap-2"><button disabled={busy} aria-pressed={oldResume} onClick={()=>changeDocuments('resume',true)} className={'border-2 border-black rounded-lg p-3 font-bold '+(oldResume?'bg-comic-yellow':'bg-white')}>I have a previous resume</button><button disabled={busy} aria-pressed={!oldResume} onClick={()=>changeDocuments('resume',false)} className={'border-2 border-black rounded-lg p-3 font-bold '+(!oldResume?'bg-comic-yellow':'bg-white')}>First resume / skip for now</button></div>
          {oldResume?howTo([<>Tap <b>Copy request</b> below.</>,<>Paste it in the <b>same AI chat</b> and attach your old resume (private details removed). Send. {aiLinks}</>,<>Copy the AI’s reply, paste it in the box below, then tap <b>Check response</b>.</>,<>Tick the correct items and “I checked”, then tap <b>Import &amp; save</b>.</>]):<p className="bg-white p-3 rounded text-sm">No old resume? That’s fine. Skip this step.</p>}
          <ModuleImport mode="C" onPrivacy={privacyReady?undefined:()=>goTo(0)} enabled={privacyReady&&oldResume} busy={busy} onSave={saveModule}/>
          <details className="r2h-more"><summary>More options and examples</summary>
          {oldResume?<div className="grid md:grid-cols-2 gap-3 text-sm"><div className="bg-white border rounded p-3"><strong>What to provide</strong><p>Redacted old resume as PDF, screenshot or copied text. A Malay resume is fine. Remove phone, address, IC, email and referee contacts before uploading it to the same AI chat.</p></div><div className="bg-white border rounded p-3"><strong>What AI enhances</strong><p>Translate into professional English; improve education, skills, projects, activities, work experience and objective. Ask about conflicts and remove duplicate claims.</p></div></div>:<p className="bg-white p-3 rounded text-sm">No previous resume? The AI will build your first resume using genuine details from your interview.</p>}
          {field('oldResumeUrl','Previous resume link (optional, lecturer review only)','https://drive.google.com/...')}
          <p className="text-xs">Keep the original resume private. Its Drive link is never included in your AI prompt.</p>
          {modulePrompt('c','Module C — Ready-to-copy previous resume prompt',MODULE_C_MESSAGE,promptReady&&oldResume,'Select “I have a previous resume”, then paste this message into the SAME AI chat and attach your redacted old resume (or paste safe text). Skip if none.','COPY MODULE C PROMPT')}
          </details>
          {nextButton(4)}
        </section>
      {head(4)}
      <div hidden={stage!==4} className="space-y-6">
        {lockNote}
        {howTo([<>Copy the <b>interview prompt</b>, paste it in your AI chat and answer its questions.</>,<>When the interview is finished, copy the <b>final JSON request</b> and paste it in the same chat.</>,<>Copy the AI’s reply, paste it under <b>AI response</b>, then tap <b>CHECK MY RESPONSE</b>.</>,<>Tick the correct entries, import them, then tap <b>START BUILDING</b>.</>])}
        <div id="prompt-a" className="scroll-mt-28 bg-white border-2 border-black rounded-xl p-4 space-y-3">
          <h3 className="font-head text-2xl">Ready-to-copy AI master prompt</h3>
          <label className="block font-bold text-sm">AI assistant<select className={inputClass} value={platform} onChange={e=>setPlatform(e.target.value as keyof typeof links)}>{Object.keys(links).map(k=><option key={k}>{k}</option>)}</select></label>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold"><div className="bg-sky-100 rounded p-2">A · Job ad</div><div className={cert?'bg-green-100 rounded p-2':'bg-gray-100 rounded p-2'}>B · {cert?'Include':'Skip'}</div><div className={oldResume?'bg-purple-100 rounded p-2':'bg-gray-100 rounded p-2'}>C · {oldResume?'Include':'Skip'}</div></div>
          <p className="text-sm">Copy this prompt and paste it into your AI chat (the SAME chat you used before). The AI interviews you. Attach documents only when requested. If the AI cannot read the advertisement, paste its text or attach a redacted screenshot.</p>
          <div className="bg-comic-paper border-2 border-black rounded-xl p-3 space-y-3">
            <h3 className="font-bold">What will be included in your AI prompt?</h3>
            {evidence.jobAdUrl.trim()&&<label className="flex gap-2 items-start text-sm"><input type="checkbox" checked={includeJobLink} disabled={busy} onChange={e=>{setIncludeJobLink(e.target.checked);setJobShareConfirmed(false);setCopied('');}}/> Include my public job advertisement link</label>}
            {includeJobLink&&evidence.jobAdUrl.trim()&&!shareableJobAdUrl(evidence.jobAdUrl)&&<p className="text-sm font-bold text-comic-red">This URL isn’t suitable for automatic sharing. Use a public HTTPS vacancy link or paste the redacted advertisement text above.</p>}
            {jobContext.jobAdUrl&&<p className="break-all text-sm"><strong>Public job ad:</strong> {jobContext.jobAdUrl}</p>}
            {jobContext.jobTitle&&<p className="text-sm"><strong>Target role:</strong> {jobContext.jobTitle}</p>}
            {jobContext.company&&<p className="text-sm"><strong>Employer:</strong> {jobContext.company}</p>}
            {jobContext.jobRequirements&&<details className="text-sm"><summary className="font-bold cursor-pointer">Pasted advertisement text ({jobContext.jobRequirements.length} characters)</summary><p className="whitespace-pre-wrap break-words max-h-48 overflow-auto mt-2">{jobContext.jobRequirements}</p></details>}
            {!contextReady&&<p className="text-comic-red text-sm font-bold">Add a public job advertisement URL or paste at least 20 characters from the ad before copying.</p>}
            <p className="text-xs font-bold">Your photo, private Drive links, login details and references are not included.</p>
            <label className="flex gap-2 items-start text-sm font-bold"><input type="checkbox" checked={jobShareConfirmed} disabled={busy||!privacyReady||!contextReady} onChange={e=>{setJobShareConfirmed(e.target.checked);setCopied('');}}/> I checked that the job-ad details above are safe to share with my chosen AI assistant. Any included link is public.</label>
          </div>
          <div className="flex flex-wrap gap-3"><button disabled={!promptReady||busy} onClick={()=>copy()} className={btn+' bg-comic-blue text-white'}>COPY INTERVIEW PROMPT</button>{promptReady&&<a className={btn+' bg-comic-yellow'} href={links[platform]} target="_blank" rel="noopener noreferrer">OPEN {platform} ↗</a>}</div>
          {!promptReady&&<p className="font-bold text-sm text-comic-blue">Preview only: complete the privacy checkpoint, supply an advertisement and confirm its details to include the actual job ad and unlock copying.</p>}
          {copied&&<p role="status" className="text-sm font-bold text-comic-blue">{copied}</p>}<label className="block font-bold text-sm">Ready-to-copy master AI prompt<textarea aria-label="Copyable prompt" value={promptReady?prompt:buildPrompt(oldResume,cert)} readOnly disabled={!promptReady} rows={8} className={inputClass+' font-mono text-xs disabled:bg-gray-50'}/></label>
        </div>
        <div className="bg-comic-paper p-3 rounded-lg"><strong>Prepare separately for Resume2Hire:</strong> your professional photograph, two referees with permission and your personal contact details. Never send these to external AI.</div>
        <div id="smart-import" className={panel+' scroll-mt-24 space-y-4'}>
          <div className="flex gap-3"><Download size={32} aria-hidden="true"/><div><h2 className="font-head text-3xl">Final step — Consolidated Smart Import</h2><p>After Modules A–C and the interview, paste only the final combined JSON response from the same AI conversation. Do not import separate module analyses.</p></div></div>
          {modulePrompt('final','Ready-to-copy final JSON request',FINAL_IMPORT_MESSAGE,promptReady,'After finishing all selected modules and the interview, paste this request in the same AI chat. Then copy its SINGLE final JSON response into the box below.','COPY FINAL JSON REQUEST')}
          <label className="font-bold block text-sm">AI response<textarea aria-label="AI response" className={inputClass+' font-mono text-xs'} rows={11} value={raw} disabled={busy||!privacyReady} maxLength={100000} placeholder={'{ "jobTitle": "...", "objective": "...", "keywords": [] }'} onChange={e=>{setRaw(e.target.value);setPreview(null);setConfirmed(false);setSelected([]);setShowFix(false);}}/></label>
          <button disabled={!privacyReady||!raw.trim()||busy} onClick={validate} className={btn+' bg-comic-teal text-white w-full'}>CHECK MY RESPONSE</button>
          {error&&!preview&&<div role="alert" className="bg-red-50 p-3 rounded space-y-2"><p className="text-comic-red font-bold text-sm">{error}</p><button disabled={!privacyReady} onClick={()=>copy(true)} className={btn+' bg-white'}>Copy fix prompt</button><button disabled={!privacyReady} onClick={()=>setShowFix(v=>!v)} className="underline font-bold text-sm">View fix prompt</button>{copied&&copied.startsWith('Fix prompt')&&<p role="status" className="text-sm font-bold">{copied}</p>}{showFix&&privacyReady&&<textarea readOnly value={FIX_JSON_PROMPT} rows={9} className={inputClass+' text-xs font-mono'}/>}</div>}<p className="text-sm">Nothing imports automatically. Verify each item using its stated source. A source label is an AI claim, not proof.</p>
        </div>
      {preview&&<div className={panel+' space-y-4'}>
        <h2 className="font-head text-3xl">REVIEW IMPORT</h2>
        {preview.omitted.length>0&&<p className="bg-comic-paper p-3 rounded">Incomplete or private information skipped: {preview.omitted.join(', ')}. Enter these manually as appropriate.</p>}
        <p>Tick only the entries you personally verified. Existing resume text is retained; selected new entries are appended, so edit your combined sections afterwards. Existing job details stay unchanged.</p>
        <div className="bg-comic-paper border-2 border-black rounded-xl p-3 font-bold">{selected.length} of {items.length} entries verified for import</div>
        <div className="flex flex-wrap gap-3"><button type="button" disabled={busy||!privacyReady} className="underline font-bold" onClick={()=>{setSelected(items.map(i=>i.id));setConfirmed(false);}}>Tick all</button><button type="button" disabled={busy||!selected.length} className="underline font-bold" onClick={()=>{setSelected([]);setConfirmed(false);}}>Untick all</button></div>
        <div className="grid md:grid-cols-2 gap-3">{items.map(item=><label key={item.id} className={'block border-2 border-black rounded-xl p-4 '+(selected.includes(item.id)?'bg-green-50':'bg-white')}>
          <span className="flex items-start gap-2 font-bold"><input className="mt-1" type="checkbox" checked={selected.includes(item.id)} disabled={busy||!privacyReady} onChange={e=>{setSelected(old=>e.target.checked?[...old,item.id]:old.filter(x=>x!==item.id));setConfirmed(false);}}/>{item.label}</span>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm">{item.text}</p>
          {item.sources.map((source,i)=><div key={i} className="mt-2 text-xs bg-comic-paper p-2 rounded break-words"><strong>Source: {source.type}</strong>{source.detail&&<span className="block mt-1">{source.detail}</span>}</div>)}
          {item.kind==='keyword'&&<p className="mt-2 text-xs">Check this wording appears in your advertisement. It is not a claim of proficiency.</p>}
        </label>)}</div>
        <label className="flex gap-2 p-3 bg-comic-paper rounded font-bold"><input type="checkbox" checked={confirmed} disabled={busy||!privacyReady||!selected.length} onChange={e=>setConfirmed(e.target.checked)}/> I individually verified the selected entries and their sources. All claims are accurate.</label>
        <button disabled={!confirmed||!privacyReady||busy||!selected.length} onClick={()=>save(false,true)} className={btn+' bg-comic-red text-white'}>{busy?'SAVING...':'IMPORT VERIFIED ENTRIES & SAVE'}</button>
        <button className="ml-4 underline font-bold" disabled={busy} onClick={()=>{setPreview(null);setConfirmed(false);}}>Cancel import</button>
      </div>}
      {(error||message)&&<div role="status" aria-live="polite" className={'border-2 rounded-lg p-4 font-bold '+(error?'bg-red-50 border-comic-red':'bg-green-50 border-comic-teal')}>{error||message}</div>}
      <div id="go-workshop" className="scroll-mt-24 flex flex-wrap items-center justify-between gap-3 bg-comic-yellow border-4 border-black rounded-2xl p-4">
        <p className="font-bold text-sm">Prefer manual entry? Save your evidence and continue to the 8 missions.</p>
        <div className="flex flex-wrap gap-3"><button disabled={busy} className={btn+' bg-white'} onClick={()=>save()}>SAVE VAULT</button><button disabled={busy} className={btn+' bg-comic-red text-white'} onClick={()=>save(true)}>{busy?'SAVING...':'START BUILDING →'}</button></div>
      </div>
      </div>
    </>}
  </section>;
};
export default Dashboard;
