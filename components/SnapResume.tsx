import React,{useCallback,useRef,useState} from 'react';
import {AppView} from '../types';
import {replay} from '../utils/motion';

// Practice activity. Tap a piece and it flies to its place on a sample resume. Nothing is saved or sent.
interface Props {onNavigate:(view:AppView,from?:HTMLElement)=>void;signedIn:boolean}
type Id='contact'|'photo'|'summary'|'education'|'work'|'activities'|'skills'|'awards'|'referees';
// A block is one entry. "more" lines show only in the full version.
type Block={head?:string;sub?:string;points?:string[];more?:string[];text?:string};
type Piece={name:string;tip:string;title?:string;blocks?:Block[]};
// Adapted from Resume Sample 1, DUE50132 Communicative English 3. Syaza and all her details are made up.
const PIECES:Record<Id,Piece>={
  contact:{name:'Contact',tip:'Type your contact details as plain text. An ATS may skip words inside a picture or a header.',title:'Syaza binti Mohamad Razali',blocks:[{text:'Contact no: 016-308XXXXX'},{text:'Email: syazaraz@gmail.com'},{text:'LinkedIn: www.linkedin.com/syaza'},{text:'Address: No 23, Kg Tanjung Jati, 72000 Kuala Pilah'}]},
  photo:{name:'Photo',tip:'Use a professional photo with no words on it. An ATS cannot read a photo.'},
  summary:{name:'Summary',tip:'Say what you studied, what you are good at and what you can offer.',title:'Professional Summary',blocks:[{text:'Secretarial Science graduate (CGPA 3.91) with experience in graphic design, sales and client relations. First place winner in the Proton X70 Marketing Competition. Skilled in Adobe Photoshop and Microsoft Office. Communicates in English and Bahasa Malaysia.'}]},
  education:{name:'Education',tip:'Put your latest qualification first, with dates.',title:'Education',blocks:[{head:'Diploma in Secretarial Science, CGPA 3.91',sub:'Politeknik Port Dickson | December 2019 – December 2021'},{head:'Sijil Pelajaran Malaysia (SPM)',sub:'Sekolah Menengah Tinggi Port Dickson | January 2014 – December 2018'}]},
  work:{name:'Work experience',tip:'Start each point with an action word, such as Consulted, Produced or Managed.',title:'Work Experience',blocks:[
    {head:'Trainee Sales Assistant',sub:'Ridzma Advertising Sdn Bhd | July 2022 – December 2022',points:['Consulted with more than 20 clients weekly to design banners, business cards and stickers.'],more:['Produced digital artwork using Adobe Photoshop to match each client’s brand.','Managed production and operated large-scale printing machines to meet daily deadlines.']},
    {head:'Sales Assistant',sub:'Wah Lee Florist | October 2019 – December 2019',points:['Explained floral arrangements and gift options to customers.'],more:['Designed floral arrangements for busy seasonal events.','Answered customer questions and handled transactions accurately.']}]},
  activities:{name:'Activities',tip:'Name your role first, then the activity and the level.',title:'Extracurricular Activities',blocks:[
    {sub:'December 2019 – December 2021',points:['Athlete Representative, Politeknik Port Dickson (inter-polytechnic level): achieved second place.'],more:['Participant, English Drama Boot Camp, Negeri Sembilan: improved communication and confidence.','First Place Winner, Proton X70 Marketing Competition: presented a marketing strategy.']},
    {sub:'January 2014 – December 2018',points:['School Prefect: maintained discipline and linked teachers with students.'],more:['Captain, Netball Club: led training and coordinated matches.','Participant, National Camping Programme (state level): developed teamwork and resilience.']}]},
  skills:{name:'Skills',tip:'Match these words to the job ad, but only if they are true about you.',title:'Skills',blocks:[{points:['Graphic Design: Adobe Photoshop, basic printing operations','Digital Productivity: Microsoft Word, PowerPoint and Excel','Languages: fluent in Bahasa Malaysia, proficient in English'],more:['Marketing and Branding: basic marketing and branding knowledge','Customer Service: interpersonal and communication skills','Leadership: team leadership and problem-solving']}]},
  awards:{name:'Awards',tip:'Give the award, the event and the year.',title:'Honours and Awards',blocks:[{points:['First Place, Proton X70 Marketing Competition, 2020','Head of Department Award, Politeknik Port Dickson, 2021'],more:['Best Speaker, English Parliamentary Debate Competition, 2020','Gold Medal, National Technical Conference, 2019']}]},
  referees:{name:'Two referees',tip:'You need two. Ask for permission before you list anyone.',title:'References',blocks:[{head:'Puan Noraini Bt Kamarudin',sub:'Academic Advisor, Politeknik Port Dickson | 013-3462523'},{head:'Work Supervisor',sub:'Ridzma Advertising Sdn Bhd | 03-XXXX XXXX'}]}
};
const PAPER=Object.keys(PIECES) as Id[];
const TRAY:Id[]=['skills','photo','education','referees','work','contact','awards','summary','activities'];
const START='Nine pieces to place.';
const Face=()=><img src="examples/sample-photo.webp" width={200} height={200} alt="Professional photo of the sample student"/>;

export default function SnapResume({onNavigate,signedIn}:Props){
  const [taken,setTaken]=useState<Id[]>([]),[landed,setLanded]=useState<Id[]>([]),[tip,setTip]=useState(START),[full,setFull]=useState(false);
  const slots=useRef<Partial<Record<Id,HTMLButtonElement|null>>>({}),taking=useRef(new Set<Id>());
  const done=landed.length===PAPER.length;

  const place=async(id:Id,piece:HTMLButtonElement)=>{
    if(taking.current.has(id))return;
    taking.current.add(id);
    const slot=slots.current[id],from=piece.getBoundingClientRect(),to=slot?.getBoundingClientRect();
    const ghost=piece.cloneNode(true) as HTMLElement;
    setTaken(old=>[...old,id]);setTip(PIECES[id].tip);
    if(to&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&typeof ghost.animate==='function'){
      ghost.classList.add('pl-fly');ghost.setAttribute('aria-hidden','true');
      Object.assign(ghost.style,{left:from.x+'px',top:from.y+'px',width:from.width+'px',height:from.height+'px'});
      piece.closest('[data-view]')?.append(ghost);
      const x=to.x+to.width/2-from.x-from.width/2,y=to.y+to.height/2-from.y-from.height/2;
      await ghost.animate([{transform:'none'},{transform:`translate(${x*.5}px,${y*.5-60}px) rotate(${x>0?14:-14}deg) scale(1.15)`,offset:.5},{transform:`translate(${x}px,${y}px)`}],{duration:380,easing:'cubic-bezier(.4,0,.4,1)'}).finished.catch(()=>{});
      ghost.remove();
    }
    // Taken out again, or the page was closed, while the piece was flying.
    if(!taking.current.has(id)||!slots.current[id])return;
    setLanded(old=>[...old,id]);
    replay(slots.current[id],'pl-land');
  };
  const lift=(id:Id)=>{
    taking.current.delete(id);
    setTaken(old=>old.filter(x=>x!==id));setLanded(old=>old.filter(x=>x!==id));setTip(PIECES[id].name+' is back in the tray.');
  };
  const reset=()=>{taking.current.clear();setTaken([]);setLanded([]);setTip(START);setFull(false);};
  const showStamp=useCallback((el:HTMLElement|null)=>{if(el&&el.getBoundingClientRect().bottom>innerHeight-80)el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});},[]);

  return <section className="pl-bench pl-wrap">
    <div className="pl-side">
      <h2>Snap a resume together</h2>
      <p className="pl-lead">Tap each piece to build an ATS-friendly resume.</p>
      <div className="pl-tray">{TRAY.map(id=><button type="button" key={id} className={'pl-piece pl-'+id} disabled={taken.includes(id)} onClick={e=>void place(id,e.currentTarget)}>{PIECES[id].name}</button>)}</div>
      <div className="pl-meter" role="progressbar" aria-label="Pieces placed" aria-valuemin={0} aria-valuemax={PAPER.length} aria-valuenow={landed.length}><i style={{transform:`translateX(${landed.length/PAPER.length*100-100}%)`}}/></div>
      <p className="pl-note" role="status">{tip}</p>
      {done&&<div className="pl-row">
        <button type="button" className="pl-btn pl-big" onClick={e=>onNavigate(signedIn?AppView.INTRO:AppView.AUTH,e.currentTarget)}>Start my real resume</button>
        <button type="button" className="pl-btn pl-light" onClick={reset}>Take it apart</button>
      </div>}
    </div>
    <div className="pl-paper-side">
      <div className={'pl-paper'+(done?' pl-done':'')}>
        {PAPER.map(id=>{const on=landed.includes(id),p=PIECES[id];return <button type="button" key={id} ref={el=>{slots.current[id]=el;}} disabled={!on} className={'pl-slot pl-'+id+(on?' pl-on':'')} aria-label={on?p.name+' placed. Tap to take it out.':undefined} onClick={()=>lift(id)}>
          {!on?p.name:id==='photo'?<Face/>:<><b className="pl-title">{p.title}</b>{p.blocks!.map((b,k)=><span className="pl-block" key={k}>
            {b.head&&<strong>{b.head}</strong>}{b.sub&&<span>{b.sub}</span>}{b.text&&<span>{b.text}</span>}
            {[...(b.points||[]),...(full?b.more||[]:[])].map(x=><span className="pl-point" key={x}>{x}</span>)}
          </span>)}</>}
        </button>;})}
        {done&&<span className="pl-stamp" ref={showStamp}>READY TO SUBMIT</span>}
      </div>
      {done&&<div className="pl-ats">
        <button type="button" className="pl-btn pl-light" aria-pressed={full} onClick={()=>setFull(v=>!v)}>{full?'Show the short version':'Show the full sample'}</button>
        <p><strong>Why an ATS can read this:</strong> one column, standard headings, plain text and clear dates. No tables, text boxes or words inside pictures.</p>
      </div>}
      <p className="pl-small">Adapted from Resume Sample 1, DUE50132 Communicative English 3. Syaza is a made-up student. Nothing here is saved.</p>
    </div>
  </section>;
}
