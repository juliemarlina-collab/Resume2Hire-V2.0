import {notify} from './Notices';
import React,{useState} from 'react';
import {AppView,User} from '../types';
import {ApiService} from '../services/apiService';
import {pickRound,Question,ROUND} from '../utils/quiz';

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
  const right=answers.filter(a=>a.id%4===a.choice).length;
  if(at>=round.length)return <section className="quiz quiz-start">
    <h2 className="font-head">You scored {right*10}</h2>
    <p>{right} of {round.length} correct.</p>
    <p role="status" className="quiz-saved">{state}</p>
    {state.startsWith('Score not saved')&&<button type="button" className="pill" onClick={()=>save(answers)}>Try saving again</button>}
    <button type="button" className="pill" onClick={start}>Play again</button>
    <button type="button" className="pill pill-light" onClick={()=>onNavigate(AppView.LEADERBOARD)}>See the ranking</button>
  </section>;
  const q=round[at];
  const choose=(i:number)=>{if(picked!==null)return;setPicked(i);setAnswers([...answers,{id:q.id,choice:i}]);};
  const next=()=>{setPicked(null);setAt(at+1);if(at+1===round.length)void save(answers);};
  return <section className="quiz">
    <div className="quiz-bar"><i style={{width:(at+(picked===null?0:1))/round.length*100+'%'}}/></div>
    <p>Question {at+1} of {round.length}</p>
    <h2 className="font-head quiz-q">{q.q}</h2>
    <div className="quiz-options">{q.options.map((o,i)=><button type="button" key={o} onClick={()=>choose(i)} aria-disabled={picked!==null}
      className={picked===null?'':i===q.answer?'right':i===picked?'wrong':'dim'}>{o}</button>)}</div>
    {picked!==null&&<div className="quiz-why" role="status"><strong>{picked===q.answer?'Correct!':'Not quite.'}</strong> {q.why}
      <button type="button" className="pill" onClick={next}>{at+1===round.length?'See my score':'Next question'}</button></div>}
  </section>;
}
