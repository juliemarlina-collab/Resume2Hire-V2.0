import React,{useState,useEffect} from 'react';
import {User} from '../types';
import {ApiService} from '../services/apiService';

type Row={name:string;best:number;me:boolean};
const initials=(n:string)=>n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();

export default function Leaderboard({user,onBack,onQuiz}:{user:User|null;onBack:()=>void;onQuiz:()=>void}){
  const [rows,setRows]=useState<Row[]>([]),[mine,setMine]=useState<{rank:number;best:number}|null>(null),[note,setNote]=useState('');
  useEffect(()=>{
    if(!user?.studentKey){setNote('Sign in to see the class ranking.');return;}
    let live=true;setNote('Loading ranking…');
    ApiService.quizBoard(user.studentKey).then(r=>{if(!live)return;setRows(r.board||[]);setMine(r.me||null);setNote((r.board||[]).length?'':'No scores yet. Be the first.');})
      .catch(e=>{if(live)setNote(/Unsupported request/.test(e.message)?'The ranking is not switched on yet. Ask your lecturer to update the Apps Script.':e.message);});
    return ()=>{live=false;};
  },[user?.studentKey]);
  const podium=[1,0,2].filter(i=>rows[i]);
  return <section className="quiz ranking">
    <h2 className="font-head">Leaderboard</h2>
    {note&&<p role="status">{note}</p>}
    {podium.length>0&&<ol className="podium">{podium.map(i=><li key={i} className={'place-'+(i+1)}><b aria-hidden="true">{initials(rows[i].name)}</b><i>{i+1}</i><strong>{rows[i].name}</strong><small>{rows[i].best} points</small></li>)}</ol>}
    {rows.length>3&&<ol className="rank-list">{rows.slice(3).map((r,i)=><li key={i} className={r.me?'me':''}><span>{i+4}</span><b aria-hidden="true">{initials(r.name)}</b><strong>{r.name}{r.me?' (you)':''}</strong><em>{r.best}</em></li>)}</ol>}
    {mine&&<p className="my-rank">Your rank: <strong>#{mine.rank}</strong> with {mine.best} points</p>}
    <button type="button" className="pill" onClick={onQuiz}>{user?'Play the quiz':'Sign in to play'}</button>
    <button type="button" className="pill pill-light" onClick={onBack}>Back home</button>
  </section>;
}
