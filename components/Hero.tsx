import React from 'react';

// Drawn sample documents for the polaroid cards. All details are fictional.
const Art=({kind}:{kind:'ad'|'cert'|'resume'})=>(
  <span className={'art art-'+kind}>
    {kind==='ad'&&<><b>WE ARE HIRING</b><em>Accounts Assistant</em></>}
    {kind==='cert'&&<><b>SIJIL</b><em>Bengkel Excel</em><u/></>}
    {kind==='resume'&&<><s/><b>ALEX STUDENT</b></>}
    <i/><i/><i/>
  </span>
);
const CARDS=[['ad','The job ad'],['cert','Your proof'],['resume','Your resume']] as const;

export const Polaroids=({onPick}:{onPick?:()=>void})=>(
  <div className="polaroids">
    {CARDS.map(([kind,label])=>
      <div key={kind} className="polaroid" onClick={onPick}><Art kind={kind}/><span>{label}</span></div>)}
  </div>
);

const Hero=({word}:{word:string})=>(
  <div className="page-hero" data-hero={word.toLowerCase().replace(' ','-')} aria-hidden="true">
    <img key={word+'-photo'} className="page-hero-photo" src={'headers/'+word.toLowerCase().replace(' ','-')+'.webp'} alt=""/>
    <div key={word} className="page-hero-word" style={{'--n':Math.max(word.length,6)} as React.CSSProperties}>{word}</div>
  </div>
);
export default Hero;
