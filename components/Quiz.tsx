import {notify} from './Notices';
import React,{useState} from 'react';
import {AppView,User} from '../types';
import {ApiService} from '../services/apiService';
import {pickRound,Question,ROUND} from '../utils/quiz';
import {burst} from '../utils/motion';

export default function Quiz({user,onNavigate}:{user:User;onNavigate:(v:AppView)=>void}){
  const [round,setRound]=useState<Question[]|null>(null),[at,setAt]=useState(0),[picked,setPicked]=useState<number|null>(null);
  const [answers,setAnswers]=useState<{id:number;choice:number}[]>([]),[state,setState]=useState('');
  const start=()=>{setRound(pickRound());setAt(0);setPicked(null);setAnswers([]);setState('');};
  const save=async(all:{id:number;choice:number}[])=>{
    setState('Saving your score…');
    try{const r=await ApiService.quizSubmit(user.studentKey!,all);setState('Saved. Your best score is '+r.best+'.');notify({title:'Score saved',text:'Your best score is '+r.best+'. See where you rank.',action:{label:'See the ranking',run:()=>onNavigate(AppView.LEADERBOARD)}});}
    catch(e){setState('Score not saved: '+(e instanceof Error?e.message:'try again.'));}
  };
  if(!round)return <section className="quiz quiz-start">
    <p>Hi, {user.fullName.split(' ')[0]}</p>
    <h2 className="font-head">Ready for a quiz?</h2>
    <div className="challenge"><h3 className="font-head">Resume challenge</h3><p>{ROUND} questions about writing a resume. 10 points each. Your best score counts in the class ranking.</p>
      <button type="button" className="pill" onClick={start}>Play now</button></div>
    <button type="button" className="pill pill-light" onClick={()=>onNavigate(AppView.LEADERBOARD)}>See the ranking</button>
  </section>;
  const pips=<div className="pl-pips" aria-hidden="true">{round.map((q,i)=><i key={q.id} className={answers[i]?(answers[i].choice===q.answer?'ok':'no'):i===at?'now':''}/>)}</div>;
  const right=answers.filter(a=>a.id%4===a.choice).length;
  if(at>=round.length)return <section className="quiz quiz-start">
    {pips}
    <h2 className="font-head">You scored <strong className="pl-score">{right*10}</strong></h2>
    <p>{right} of {round.length} correct.</p>
    <p role="status" className="quiz-saved">{state}</p>
    {state.startsWith('Score not saved')&&<button type="button" className="pill" onClick={()=>save(answers)}>Try saving again</button>}
    <button type="button" className="pill" onClick={start}>Play again</button>
    <button type="button" className="pill pill-light" onClick={()=>onNavigate(AppView.LEADERBOARD)}>See the ranking</button>
  </section>;
  const q=round[at];
  const choose=(i:number,el:HTMLElement)=>{if(picked!==null)return;if(i===q.answer)burst(el);setPicked(i);setAnswers([...answers,{id:q.id,choice:i}]);};
  const next=()=>{setPicked(null);setAt(at+1);if(at+1===round.length)void save(answers);};
  return <section className="quiz">
    {pips}
    <p>Question {at+1} of {round.length}</p>
    <h2 className="font-head quiz-q" key={'q'+q.id}>{q.q}</h2>
    <div className="quiz-options" key={q.id}>{q.options.map((o,i)=><button type="button" key={o} onClick={e=>choose(i,e.currentTarget)} aria-disabled={picked!==null}
      className={picked===null?'':i===q.answer?'right':i===picked?'wrong':'dim'}>{o}{picked!==null&&(i===q.answer?<em>✓ Correct</em>:i===picked?<em>✗ Your answer</em>:null)}</button>)}</div>
    {picked!==null&&<div className="quiz-why" role="status"><strong>{picked===q.answer?'Correct!':'Not quite.'}</strong> {q.why}
      <button type="button" className="pill" onClick={next}>{at+1===round.length?'See my score':'Next question'}</button></div>}
  </section>;
}
