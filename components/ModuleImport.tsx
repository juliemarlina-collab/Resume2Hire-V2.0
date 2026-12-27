import React,{useState} from 'react';
import {ModuleId,moduleItems,modulePrompt} from '../utils/moduleImport';
import {ReviewItem} from '../utils/smartImport';

interface Props{mode:ModuleId;enabled:boolean;busy:boolean;onSave:(mode:ModuleId,items:ReviewItem[],selected:string[])=>Promise<void>;onPrivacy?:()=>void}

export default function ModuleImport({mode,enabled,busy,onSave,onPrivacy}:Props){
  const [raw,setRaw]=useState(''),[items,setItems]=useState<ReviewItem[]>([]),[selected,setSelected]=useState<string[]>([]);
  const [confirmed,setConfirmed]=useState(false),[status,setStatus]=useState(''),[failed,setFailed]=useState(false);
  const [saving,setSaving]=useState(false),[show,setShow]=useState(false);
  const off=!enabled||busy||saving,request=modulePrompt(mode);
  const reset=()=>{setItems([]);setSelected([]);setConfirmed(false);setStatus('');setFailed(false);};
  const check=()=>{reset();try{const found=moduleItems(mode,raw);setItems(found);if(mode==='A')setSelected(found.map(i=>i.id));}catch(e){setFailed(true);setStatus(e instanceof Error?e.message:'Could not read response.');}};
  const copy=async()=>{try{await navigator.clipboard.writeText(request);setFailed(false);setStatus('Request copied. Paste it in the same AI chat.');}catch{setShow(true);}};
  const copyFix=async()=>{try{await navigator.clipboard.writeText('Fix the formatting of your last reply only. Do not add or change any facts. Give the complete JSON, with no backslash before any bracket.\n\n'+request);setFailed(false);setStatus('Fix prompt copied. Paste it in the same AI chat, then paste the new reply here.');}catch{setShow(true);}};
  const save=async()=>{
    if(off||!confirmed||!selected.length)return;
    setSaving(true);setFailed(false);setStatus('');
    try{await onSave(mode,items,selected);setStatus(selected.length+' verified items saved to your draft. Continue to the next step.');setItems([]);setSelected([]);setRaw('');setConfirmed(false);}
    catch(e){setFailed(true);setStatus(e instanceof Error?e.message:'Save failed. Your response is still here; try again.');}
    finally{setSaving(false);}
  };
  return <div className="r2h-module-import">
    <h3>Copy, then paste your AI reply</h3>
    <div className="r2h-module-actions"><button type="button" disabled={off} onClick={copy}>Copy request</button><button type="button" onClick={()=>setShow(v=>!v)}>{show?'Hide request':'View request'}</button></div>
    {show&&<textarea readOnly value={request} rows={6} aria-label={'Module '+mode+' JSON request'}/>}
    {!enabled&&<p>Complete the privacy checks{mode==='A'?'':' and select this optional module'} to unlock import.{onPrivacy&&<> <button type="button" onClick={onPrivacy}>Go to privacy check</button></>}</p>}
    <label>Paste the AI reply</label>
    <textarea value={raw} disabled={off} rows={5} maxLength={100000} aria-label={'Module '+mode+' AI response'} placeholder={mode==='A'?'Target position: ...\nEmployer: ...\nResponsibilities: ...\nATS keywords: ...':'Paste the JSON response here'} onChange={e=>{setRaw(e.target.value);reset();}}/>
    <button type="button" disabled={off||!raw.trim()} onClick={check}>Check response</button>
    {items.length>0&&<div className="r2h-module-review">
      {mode==='A'?<>
        <p className="r2h-summary"><strong>{items.find(i=>i.kind==='jobTitle')?.text||'Job ad read'}</strong>{items.find(i=>i.kind==='company')&&<span>{items.find(i=>i.kind==='company')!.text}</span>}<span>✓ {items.filter(i=>i.kind==='requirement').length} job details · {items.filter(i=>i.kind==='keyword').length} keywords</span></p>
        <details className="r2h-more"><summary>See or change the list ({selected.length} of {items.length} ticked)</summary>
          <p>Untick anything that is not in your job ad.</p>
          <div className="r2h-module-actions"><button type="button" disabled={off} onClick={()=>{setSelected(items.map(i=>i.id));setConfirmed(false);}}>Tick all</button><button type="button" disabled={off||!selected.length} onClick={()=>{setSelected([]);setConfirmed(false);}}>Untick all</button></div>
          {items.map(item=><label key={item.id} className="r2h-module-item">
        <input type="checkbox" disabled={off} checked={selected.includes(item.id)} onChange={e=>{setSelected(old=>e.target.checked?[...old,item.id]:old.filter(x=>x!==item.id));setConfirmed(false);}}/>
        <span><strong>{item.label}</strong><span>{item.text}</span><small>{item.sources.map(s=>s.type+(s.detail?': '+s.detail:'')).join(' · ')}</small></span>
      </label>)}
        </details>
      </>:<>
        <p>{selected.length} / {items.length} selected. Tick each item after checking the original source.</p>
        <div className="r2h-module-actions"><button type="button" disabled={off} onClick={()=>{setSelected(items.map(i=>i.id));setConfirmed(false);}}>Tick all</button><button type="button" disabled={off||!selected.length} onClick={()=>{setSelected([]);setConfirmed(false);}}>Untick all</button></div>
        {items.map(item=><label key={item.id} className="r2h-module-item">
        <input type="checkbox" disabled={off} checked={selected.includes(item.id)} onChange={e=>{setSelected(old=>e.target.checked?[...old,item.id]:old.filter(x=>x!==item.id));setConfirmed(false);}}/>
        <span><strong>{item.label}</strong><span>{item.text}</span><small>{item.sources.map(s=>s.type+(s.detail?': '+s.detail:'')).join(' · ')}</small></span>
      </label>)}
      </>}
      <label className="r2h-module-item r2h-confirm"><input type="checkbox" disabled={off||!selected.length} checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/><span>{mode==='A'?'This matches my job ad.':'I checked each ticked item. All of it is accurate.'}</span></label>
      {(!confirmed||!selected.length)&&<p>{mode==='A'?'Tick the box above, then Import.':'Tick the correct items and the box above, then Import.'}</p>}
      <button type="button" disabled={off||!confirmed||!selected.length} onClick={save}>{saving?'Saving…':'Import & save'}</button>
    </div>}
    {status&&<p role={failed?'alert':'status'} className={failed?'r2h-module-error':'r2h-module-success'}>{status}</p>}
    {failed&&/Copy fix prompt/.test(status)&&<button type="button" onClick={copyFix}>Copy fix prompt</button>}
  </div>;
}
