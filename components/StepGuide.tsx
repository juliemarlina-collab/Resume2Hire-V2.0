import React,{useEffect,useState} from 'react';

export type Scene='gather'|'redact'|'prompt'|'chat'|'import'|'build'|'submit'|'open'|'evidence'|'claims'|'decide';
export interface GuideStep{title:string;actions:string[];tip:string;avoid:string;scene:Scene;target?:string;targetLabel?:string;prompt?:{label:string;text:string}}

const CSS=`
.sg-stage{position:relative;height:250px;overflow:hidden;border:3px solid #0B0B0F;border-radius:14px;background:#E9DFC4;font-family:system-ui,sans-serif;font-size:12px;line-height:1.4;color:#1f2937}
.sg-paper{position:absolute;background:#fff;border:1px solid #cbd5e1;border-radius:4px;box-shadow:0 8px 18px rgba(0,0,0,.18);padding:10px 12px}
.sg-paper b{display:block;font-size:12px}
.sg-line{height:6px;background:#e5e7eb;border-radius:3px;margin-top:7px}
.sg-bar{display:inline-block;position:relative}
.sg-bar:after{content:'';position:absolute;inset:-1px -2px;background:#111;transform:scaleX(0);transform-origin:left;animation:sg-grow .5s forwards}
.sg-mark{background:linear-gradient(#FDE68A,#FDE68A) no-repeat left/0% 100%;animation:sg-mark .7s forwards}
.sg-in{opacity:0;animation:sg-in .55s forwards}
.sg-btn{display:inline-block;margin-top:8px;background:#1D4ED8;color:#fff;border:2px solid #0B0B0F;border-radius:6px;padding:5px 10px;font-weight:700}
.sg-press{animation:sg-press .5s 1.9s}
.sg-tap{position:absolute;width:26px;height:26px;border-radius:50%;background:rgba(230,57,70,.45);border:2px solid #E63946;opacity:0;animation:sg-tap 1s 1.7s}
.sg-bubble{max-width:78%;padding:7px 10px;border-radius:12px;margin:6px 10px;background:#fff;border:1px solid #cbd5e1}
.sg-me{margin-left:auto;background:#DBEAFE}
.sg-box{display:inline-block;width:13px;height:13px;border:2px solid #0B0B0F;border-radius:3px;margin-right:7px;vertical-align:-2px;text-align:center;line-height:9px;font-weight:900;font-size:11px;color:transparent;animation:sg-tick .2s forwards}
.sg-stamp{position:absolute;right:18px;bottom:20px;border:3px solid #15803d;color:#15803d;background:#fff;border-radius:8px;padding:6px 14px;font-weight:900;font-size:18px;transform:rotate(-9deg);opacity:0;animation:sg-stamp .4s 2s forwards}
.sg-paused *,.sg-paused *:after{animation-play-state:paused!important}
@keyframes sg-grow{to{transform:scaleX(1)}}
@keyframes sg-mark{to{background-size:100% 100%}}
@keyframes sg-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes sg-press{50%{transform:scale(.9)}}
@keyframes sg-tap{0%{opacity:0;transform:scale(1.8)}40%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.6)}}
@keyframes sg-tick{to{background:#22c55e;color:#fff}}
@keyframes sg-stamp{from{opacity:0;transform:rotate(-9deg) scale(2)}to{opacity:1;transform:rotate(-9deg) scale(1)}}
@media (prefers-reduced-motion:reduce){.sg-stage *,.sg-stage *:after{animation-duration:.01s!important;animation-delay:0s!important}}
`;
const at=(s:number):React.CSSProperties=>({animationDelay:s+'s'});
const pos=(left:string,top:number,width:string,delay:number):React.CSSProperties=>({left,top,width,animationDelay:delay+'s'});
const Lines=({n}:{n:number})=><>{Array.from({length:n},(_,i)=><div key={i} className="sg-line" style={{width:(92-i*13)+'%'}}/>)}</>;
const Tick=({text,delay}:{text:string;delay:number})=><div style={{marginTop:8}}><span className="sg-box" style={at(delay)}>✓</span>{text}</div>;

// Drawn examples only. Every name and number shown is fictional.
const SceneView=({scene}:{scene:Scene})=>{
  switch(scene){
    case 'gather':return <>
      <div className="sg-paper sg-in" style={pos('4%',18,'44%',.1)}><b>Job advertisement</b>Accounts Assistant<Lines n={3}/></div>
      <div className="sg-paper sg-in" style={pos('52%',30,'44%',.5)}><b>SIJIL PENYERTAAN</b>Bengkel Excel<Lines n={2}/></div>
      <div className="sg-paper sg-in" style={pos('8%',132,'40%',.9)}><b>Old resume</b><Lines n={3}/></div>
      <div className="sg-paper sg-in" style={pos('54%',138,'40%',1.3)}><b>Keep for later</b>Your photo<br/>Two referees</div></>;
    case 'redact':return <div className="sg-paper" style={pos('12%',20,'76%',0)}><b>SIJIL PENYERTAAN (example)</b>
      <p style={{marginTop:10}}>Name: Alex Student</p>
      <p>IC: <span className="sg-bar">000000-00-0000</span></p>
      <p>Phone: <span className="sg-bar">012-000 0000</span></p>
      <p>Address: <span className="sg-bar">No. 1, Jalan Contoh</span></p>
      <p style={{marginTop:10}}>Bengkel Excel, 2026</p></div>;
    case 'prompt':return <><div className="sg-paper" style={pos('5%',16,'52%',0)}><b>Accounts Assistant</b>
      <p style={{marginTop:8}}><span className="sg-mark" style={at(.2)}>Diploma in Accountancy</span></p>
      <p><span className="sg-mark" style={at(.7)}>Data entry and filing</span></p>
      <p><span className="sg-mark" style={at(1.2)}>Microsoft Excel</span></p><Lines n={3}/></div>
      <div className="sg-paper sg-in" style={pos('61%',62,'34%',1.3)}><b>Module A prompt</b><Lines n={3}/><span className="sg-btn sg-press">COPY</span></div>
      <span className="sg-tap" style={{left:'68%',top:148}}/></>;
    case 'chat':return <div style={{paddingTop:6}}>
      <div className="sg-bubble sg-in" style={at(.1)}>What did you do at the Excel workshop?</div>
      <div className="sg-bubble sg-me sg-in" style={at(.9)}>Saya buat formula SUM dan jadual.</div>
      <div className="sg-bubble sg-in" style={at(1.7)}>Thank you. In English: “Practised SUM formulas and tables.” Correct?</div>
      <div className="sg-bubble sg-me sg-in" style={at(2.5)}>Yes, correct.</div></div>;
    case 'import':return <><div className="sg-paper sg-in" style={pos('5%',20,'42%',.1)}><b>AI response</b><code style={{display:'block',marginTop:8}}>{'{ "entries": ['}<br/>&nbsp;&nbsp;{'{ "section": … }'}<br/>{'] }'}</code><span className="sg-btn">CHECK</span></div>
      <div className="sg-paper sg-in" style={pos('51%',20,'44%',.8)}><b>Tick what is true</b><Tick text="Excel Workshop" delay={1.5}/><Tick text="Data entry" delay={2.1}/><div style={{marginTop:8}}><span className="sg-box" style={{animation:'none'}}/>Team leader (not true)</div></div></>;
    case 'build':return <div className="sg-paper" style={pos('18%',14,'64%',0)}>
      <div className="sg-in" style={{float:'right',width:44,height:54,background:'#cbd5e1',borderRadius:4,animationDelay:'.4s'}}/>
      <b>ALEX STUDENT</b>Port Dickson
      <div className="sg-in" style={at(.9)}><b style={{marginTop:14}}>EDUCATION</b><Lines n={2}/></div>
      <div className="sg-in" style={at(1.5)}><b style={{marginTop:12}}>SKILLS</b><Lines n={2}/></div>
      <div className="sg-in" style={at(2.1)}><b style={{marginTop:12}}>REFEREES (2)</b><Lines n={2}/></div></div>;
    case 'submit':return <><div className="sg-paper" style={pos('20%',20,'60%',0)}><b>Submitted to lecturer</b><Lines n={3}/><Lines n={3}/><p style={{marginTop:10}} className="sg-in">Status: pending review</p></div><div className="sg-stamp">APPROVED</div></>;
    case 'open':return <>{['Alex Student · pending','Siti Example · pending','Ravi Example · pending'].map((t,i)=><div key={t} className="sg-paper sg-in" style={pos('14%',22+i*70,'72%',.2+i*.4)}><b>{t}</b><Lines n={1}/></div>)}<span className="sg-tap" style={{left:'74%',top:44}}/></>;
    case 'evidence':return <><div className="sg-paper sg-in" style={pos('5%',34,'42%',.1)}><b>Certificate</b>Bengkel Excel<br/><span className="sg-mark" style={at(1)}>Participant</span><Lines n={3}/></div>
      <div className="sg-paper sg-in" style={pos('53%',34,'42%',.5)}><b>Resume entry</b>Excel Workshop<br/><span className="sg-mark" style={at(1.6)}>Participant</span><Lines n={3}/></div></>;
    case 'claims':return <div className="sg-paper" style={pos('12%',24,'76%',0)}><b>Check each claim</b><Tick text="Qualification and dates match" delay={.6}/><Tick text="Skills have evidence" delay={1.2}/><Tick text="No invented role or award" delay={1.8}/><Tick text="Two different referees" delay={2.4}/></div>;
    case 'decide':return <><div className="sg-paper" style={pos('10%',22,'80%',0)}><b>Feedback to student</b><p style={{marginTop:10}} className="sg-in">“Add what you did at the Excel workshop. Your certificate shows participation only.”</p><Lines n={3}/></div><div className="sg-stamp">REVIEWED</div></>;
  }
};

const StepGuide=({heading,steps}:{heading:string;steps:GuideStep[]})=>{
  const [i,setI]=useState(0),[run,setRun]=useState(0),[playing,setPlaying]=useState(true),[copied,setCopied]=useState('');
  const step=steps[i];
  const go=(n:number)=>{setI((n+steps.length)%steps.length);setRun(r=>r+1);setCopied('');};
  // The animation repeats on the same step; the student decides when to move on.
  useEffect(()=>{if(!playing)return;const t=window.setTimeout(()=>setRun(r=>r+1),6500);return()=>window.clearTimeout(t);},[run,playing]);
  const copy=async()=>{try{await navigator.clipboard.writeText(step.prompt!.text);setCopied('Copied. Paste it into the same AI chat.');}catch{setCopied('Press and hold the text to copy it.');}};
  const small='border-2 border-black rounded-lg px-4 py-2 font-bold bg-white disabled:opacity-40';
  return <div className="comic-box bg-white rounded-2xl p-4 md:p-6 space-y-4">
    <style>{CSS}</style>
    <h2 className="font-head text-3xl">{heading}</h2>
    <div className="flex gap-2 overflow-x-auto pb-1">{steps.map((s,n)=><button key={s.title} type="button" aria-current={n===i?'step':undefined} aria-label={'Step '+(n+1)+': '+s.title} onClick={()=>go(n)} className={'shrink-0 w-11 h-11 rounded-full border-2 border-black font-head text-xl '+(n===i?'bg-comic-yellow':n<i?'bg-green-100':'bg-white')}>{n+1}</button>)}</div>
    <div className="grid md:grid-cols-2 gap-4 items-start">
      <div>
        <div key={i+'-'+run} className={'sg-stage'+(playing?'':' sg-paused')} aria-hidden="true"><SceneView scene={step.scene}/></div>
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="button" className={small} disabled={i===0} onClick={()=>go(i-1)}>Back</button>
          <button type="button" className={small} onClick={()=>setPlaying(p=>!p)}>{playing?'Pause':'Play'}</button>
          <button type="button" className={small} onClick={()=>setRun(r=>r+1)}>Replay</button>
          <button type="button" className={small+' !bg-comic-yellow ml-auto'} onClick={()=>go(i+1)}>{i===steps.length-1?'Start again':'Next step'}</button>
        </div>
      </div>
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase text-comic-blue">Step {i+1} of {steps.length}</p>
        <h3 className="font-head text-3xl">{step.title}</h3>
        <ol className="list-decimal pl-5 space-y-1 font-bold">{step.actions.map(a=><li key={a}>{a}</li>)}</ol>
        <p className="text-sm bg-green-50 border-l-4 border-green-600 p-3"><strong>Tip:</strong> {step.tip}</p>
        <p className="text-sm bg-red-50 border-l-4 border-comic-red p-3"><strong>Avoid:</strong> {step.avoid}</p>
        {step.prompt&&<div className="bg-comic-paper border-2 border-black rounded-lg p-3 space-y-2"><p className="font-bold text-sm">{step.prompt.label}</p><p className="text-sm font-mono break-words select-all">{step.prompt.text}</p><button type="button" className={small} onClick={copy}>Copy this</button>{copied&&<p role="status" className="text-sm font-bold text-comic-blue">{copied}</p>}</div>}
        {step.target&&<button type="button" className={small+' !bg-comic-blue text-white'} onClick={()=>document.getElementById(step.target!)?.scrollIntoView({behavior:'smooth',block:'start'})}>{step.targetLabel}</button>}
      </div>
    </div>
  </div>;
};
export default StepGuide;
