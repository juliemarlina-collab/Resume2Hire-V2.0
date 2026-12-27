import React,{useState} from 'react';
import {ModuleId,moduleItems,modulePrompt} from '../utils/moduleImport';
import {ReviewItem} from '../utils/smartImport';

interface Props{mode:ModuleId;enabled:boolean;busy:boolean;onSave:(mode:ModuleId,items:ReviewItem[],selected:string[])=>Promise<void>}

export default function ModuleImport({mode,enabled,busy,onSave}:Props){
  const [raw,setRaw]=useState(''),[items,setItems]=useState<ReviewItem[]>([]),[selected,setSelected]=useState<string[]>([]);
  const [confirmed,setConfirmed]=useState(false),[status,setStatus]=useState(''),[failed,setFailed]=useState(false);
  const [saving,setSaving]=useState(false),[show,setShow]=useState(false);
  const off=!enabled||busy||saving,request=modulePrompt(mode);
  const reset=()=>{setItems([]);setSelected([]);setConfirmed(false);setStatus('');setFailed(false);};
  const check=()=>{reset();try{setItems(moduleItems(mode,raw));}catch(e){setFailed(true);setStatus(e instanceof Error?e.message:'Could not read response.');}};
  const copy=async()=>{try{await navigator.clipboard.writeText(request);setFailed(false);setStatus('Request copied. Paste it in the same AI chat.');}catch{setShow(true);}};
  const save=async()=>{
    if(off||!confirmed||!selected.length)return;
    setSaving(true);setFailed(false);setStatus('');
    try{await onSave(mode,items,selected);setStatus(selected.length+' verified items saved to your draft. Continue to the next step.');setItems([]);setSelected([]);setRaw('');setConfirmed(false);}
    catch(e){setFailed(true);setStatus(e instanceof Error?e.message:'Save failed. Your response is still here; try again.');}
    finally{setSaving(false);}
  };
  return <div className="r2h-module-import">
    <h3>Paste AI response · Module {mode}</h3>
    <p>{mode==='A'?'Paste the job-ad analysis here. Labelled text or Resume2Hire JSON is accepted. Review each requirement and keyword before saving. This does not add employer requirements to your personal skills.':'After your AI has checked the redacted evidence, copy the module JSON request below, paste it in the same chat, then return its JSON here.'}</p>
    <div className="r2h-module-actions"><button type="button" disabled={off} onClick={copy}>Copy module JSON request</button><button type="button" onClick={()=>setShow(v=>!v)}>{show?'Hide request':'View request'}</button></div>
    {show&&<textarea readOnly value={request} rows={6} aria-label={'Module '+mode+' JSON request'}/>}
    {!enabled&&<p>Complete the privacy checks{mode==='A'?'':' and select this optional module'} to unlock import.</p>}
    <label>Paste the AI reply</label>
    <textarea value={raw} disabled={off} rows={5} maxLength={100000} aria-label={'Module '+mode+' AI response'} placeholder={mode==='A'?'Target position: ...\nEmployer: ...\nResponsibilities: ...\nATS keywords: ...':'Paste the JSON response here'} onChange={e=>{setRaw(e.target.value);reset();}}/>
    <button type="button" disabled={off||!raw.trim()} onClick={check}>Check response</button>
    {items.length>0&&<div className="r2h-module-review">
      <p>{selected.length} / {items.length} verified. Tick each item after checking the original source.</p>
      {items.map(item=><label key={item.id} className="r2h-module-item">
        <input type="checkbox" disabled={off} checked={selected.includes(item.id)} onChange={e=>{setSelected(old=>e.target.checked?[...old,item.id]:old.filter(x=>x!==item.id));setConfirmed(false);}}/>
        <span><strong>{item.label}</strong><span>{item.text}</span><small>{item.sources.map(s=>s.type+(s.detail?': '+s.detail:'')).join(' · ')}</small></span>
      </label>)}
      {mode==='A'&&<p>Verified title and employer will replace earlier values; new requirements and keywords are merged with saved ones.</p>}
      <label className="r2h-module-item"><input type="checkbox" disabled={off||!selected.length} checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/><span>I checked each selected item against its source. All selected information is accurate.</span></label>
      <button type="button" disabled={off||!confirmed||!selected.length} onClick={save}>{saving?'Saving…':'Import verified items & save'}</button>
    </div>}
    {status&&<p role={failed?'alert':'status'} className={failed?'r2h-module-error':'r2h-module-success'}>{status}</p>}
  </div>;
}
