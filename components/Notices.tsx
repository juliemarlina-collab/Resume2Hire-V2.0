import React,{useEffect,useState} from 'react';
import {Bell,X} from 'lucide-react';

// Small pop-up messages that tell the student what to do next.
export type Notice={title:string;text:string;action?:{label:string;run:()=>void}};
type Item=Notice&{id:number};
let push:(n:Notice|null)=>void=()=>{};
export const notify=(n:Notice)=>push(n);
export const clearNotices=()=>push(null);

export default function Notices(){
  const [items,setItems]=useState<Item[]>([]);
  useEffect(()=>{
    let next=0;
    push=n=>{
      if(!n)return setItems([]);
      const id=++next;
      // Newest first, no repeats, two at most.
      setItems(old=>[{...n,id},...old.filter(o=>o.title!==n.title)].slice(0,2));
      setTimeout(()=>setItems(old=>old.filter(o=>o.id!==id)),12000);
    };
    return ()=>{push=()=>{};};
  },[]);
  const close=(id:number)=>setItems(old=>old.filter(o=>o.id!==id));
  return <div className="notices" role="status" aria-live="polite">
    {items.map(n=><div key={n.id} className="notice">
      <span className="notice-bell"><Bell size={20} aria-hidden="true"/><i/></span>
      <div><strong>{n.title}</strong><p>{n.text}</p>
        {n.action&&<button type="button" className="notice-action" onClick={()=>{close(n.id);n.action!.run();}}>{n.action.label}</button>}
      </div>
      <button type="button" className="notice-close" aria-label="Close message" onClick={()=>close(n.id)}><X size={18} aria-hidden="true"/></button>
    </div>)}
  </div>;
}
