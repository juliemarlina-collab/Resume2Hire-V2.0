import {X,Check} from 'lucide-react';
import React, { useState, useEffect, useMemo } from 'react';
import { Submission, FeedbackItem } from '../types';
import { ApiService } from '../services/apiService';
import { REASONS, ReasonCode, buildFeedbackItems } from '../utils/reasons';
import LecturerLogin from './LecturerLogin';
import StepGuide from './StepGuide';
import {LECTURER_STEPS,VERIFY_CHECKS} from '../utils/guideSteps';
import {rubricCriteria,readRubric} from '../utils/readiness';
import {parseEvidence} from '../utils/smartImport';

interface LecturerDashboardProps {
  onBack: () => void;
}

const MOTIVATION = {
  reject: "Good effort recruit! Fix these missions and you’ll level up fast for industry deployment.",
  approve: "Well done! Your workshop resume has been approved by your lecturer."
};

const missionKeys = ['contact', 'objective', 'education', 'projects', 'work', 'activities', 'skills', 'references'];

const LecturerDashboard: React.FC<LecturerDashboardProps> = ({ onBack }) => {
  const [lecturerKey, setLecturerKey] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selected, setSelected] = useState<Submission | null>(null);
  const [activeTab, setActiveTab] = useState('contact');
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [search, setSearch] = useState('');
  const [selectedReasonCodes, setSelectedReasonCodes] = useState<ReasonCode[]>([]);
  const [manualFeedback, setManualFeedback] = useState('');
  const [rubric,setRubric]=useState<Record<string,string>>({});
  const [useRubric,setUseRubric]=useState(false);
  const [checked,setChecked]=useState<string[]>([]);
  const verified=checked.length===VERIFY_CHECKS.length;
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { if (lecturerKey) fetchSubmissions(); }, [lecturerKey, filter]);

  const fetchSubmissions = async () => {
    if (!lecturerKey) return;
    try {
      const res = await ApiService.listSubmissions(lecturerKey, filter === 'all' ? undefined : filter);
      setSubmissions(res.submissions || []);
    } catch (e) { setLecturerKey(null); }
  };

  const currentMissions = useMemo(() => {
    if (!selected?.missionsJson) return {};
    try { return JSON.parse(selected.missionsJson); } catch { return {}; }
  }, [selected]);

  const evidence=useMemo(()=>parseEvidence(selected?.evidenceJson),[selected]);

  const keywords=useMemo<string[]>(()=>{try{return JSON.parse(selected?.keywordsJson||'[]').map((k:{text:string})=>k.text);}catch{return [];}},[selected]);

  const handleAction = async (decision: 'approved' | 'rejected') => {
    if (!selected || !lecturerKey) return;
    if (decision === 'approved' && !verified) return;
    if (decision === 'rejected' && selectedReasonCodes.length === 0 && !manualFeedback.trim()) {
       alert("Provide at least one actionable revision reason.");
       return;
    }
    setIsSubmitting(true);
    try {
      const feedbackItems = buildFeedbackItems(selectedReasonCodes);
      if(manualFeedback.trim())feedbackItems.push({missionId:'general',code:'MANUAL',severity:'should',message:manualFeedback.trim()});
      if(useRubric){
        if(!rubricCriteria.every(([k,,max])=>rubric[k]!==undefined&&rubric[k]!==''&&Number.isInteger(Number(rubric[k]))&&Number(rubric[k])>=0&&Number(rubric[k])<=max))throw new Error('Complete all five rubric scores within their ranges.');
        feedbackItems.push({missionId:'general',code:'RUBRIC_V13',severity:'should',message:JSON.stringify(Object.fromEntries(rubricCriteria.map(([k])=>[k,Number(rubric[k])])))});
      }
      const motivationalLine = decision === 'approved' ? MOTIVATION.approve : MOTIVATION.reject;
      const finalMsg = motivationalLine;
      
      feedbackItems.push({ missionId: 'general', code: 'SUMMARY', severity: 'should', message: finalMsg });

      await ApiService.review(lecturerKey, {
        regNo: selected.regNo,
        submissionId: selected.submissionId!,
        decision: decision,
        lecturerFeedbackJson: JSON.stringify(feedbackItems)
      });
      setSelected(null);
      setSelectedReasonCodes([]);
      setManualFeedback('');
      fetchSubmissions();
    } catch (e) { alert(e instanceof Error?e.message:'Unable to save review.'); } finally { setIsSubmitting(false); }
  };

  if (!lecturerKey) return <LecturerLogin onSuccess={setLecturerKey} onBack={onBack} />;

  const filteredList = submissions.filter(s => s.regNo.toLowerCase().includes(search.toLowerCase()) || s.fullName?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="animate-[fadeIn_0.5s_ease-out] space-y-8 pb-32">
      <div className="comic-box bg-comic-ink text-white p-6 flex justify-between items-center">
        <div><h2 className="text-4xl font-head text-comic-yellow uppercase leading-none">Lecturer Hub</h2><p className="text-[10px] font-bold opacity-50 uppercase mt-1">Status: Mission Controller</p></div>
        <div className="flex gap-4"><button onClick={fetchSubmissions} className="comic-btn bg-comic-teal px-6 py-2 rounded text-sm uppercase">Sync Queue</button><button onClick={() => { void ApiService.logout(lecturerKey).catch(()=>{}); setLecturerKey(null); setSelected(null); setSubmissions([]); }} className="comic-btn bg-comic-red px-6 py-2 rounded text-sm uppercase">Logout</button></div>
      </div>

      <StepGuide heading="HOW TO REVIEW — 4 STEPS" steps={LECTURER_STEPS}/>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3 comic-box bg-white p-4 h-fit sticky top-24">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search Hero..." className="comic-input w-full p-2 text-xs mb-4" />
          <select aria-label="Submission status" value={filter} onChange={e=>{setFilter(e.target.value as typeof filter);setSelected(null);}} className="comic-input w-full p-2 mb-4">{['pending','approved','rejected','all'].map(v=><option key={v} value={v}>{v}</option>)}</select>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredList.map((s, i) => (
              <button key={i} onClick={() => { setSelected(s); setSelectedReasonCodes([]); setManualFeedback(''); setRubric({});setUseRubric(false);setChecked([]);setActiveTab('contact'); }} className={`w-full p-3 border-2 border-black rounded text-left transition-all ${selected?.submissionId === s.submissionId ? 'bg-comic-yellow translate-x-1 shadow-comic' : 'bg-white hover:bg-gray-50'}`}>
                <div className="flex justify-between text-[8px] font-black uppercase text-gray-400"><span>#{s.attemptNo}</span><span>{s.status}</span></div>
                <div className="font-head text-lg uppercase leading-none truncate">{s.fullName || s.regNo}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-9 space-y-6">
          {selected ? (
            <div className="space-y-6">
               <div className="comic-box bg-white p-6 flex justify-between items-center">
                  <div><h3 className="text-4xl font-head text-comic-blue uppercase leading-none">{selected.fullName}</h3><p className="text-xs font-bold text-gray-400 mt-1 uppercase">{selected.regNo} | {selected.atsLiveJson?.includes('"scoreVersion":"1.3"')?'Completeness':'Legacy checklist'}: {selected.atsScore || 0}%</p></div>
               </div>

               <div className="comic-box bg-white p-5 rounded-xl space-y-3">
                 <h4 className="font-head text-2xl">SUPPORTING EVIDENCE</h4>
                 <p className="font-bold break-words">{[evidence.jobTitle,evidence.company].filter(Boolean).join(' · ')||'No job details recorded'}</p>
                 {evidence.jobRequirements&&<div className="bg-comic-paper p-3 rounded-lg max-h-64 overflow-auto whitespace-pre-wrap break-words text-sm">{evidence.jobRequirements}</div>}
                 {keywords.length>0&&<div className="flex flex-wrap gap-2"><strong className="text-sm">Keywords ({keywords.length}):</strong>{keywords.map((k,n)=><span key={n} className="border-2 border-black rounded px-2 text-xs font-bold bg-white">{k}</span>)}</div>}
                 <div className="flex flex-wrap gap-3">
                   {([['Job Advertisement',evidence.jobAdUrl],['Original Resume',evidence.oldResumeUrl],['Certificates / Evidence',evidence.certificatesUrl]] as const).map(([label,url])=>url?<a key={label} href={url} target="_blank" rel="noopener noreferrer" className="border-2 border-black rounded-lg bg-comic-yellow p-3 font-bold">{label} ↗</a>:<span key={label} className="border-2 border-gray-200 rounded-lg p-3 text-sm text-gray-500">{label}: not provided</span>)}
                 </div>
                 <p className="text-xs">Links were provided by the student and were captured with this submission. Check access and verify the documents; Resume2Hire does not fetch them.</p>
               </div>
               <div className="grid md:grid-cols-12 gap-8">
                  <div className="md:col-span-4 space-y-6">
                     <div className="comic-box p-4 bg-white"><h4 className="font-head text-xl mb-4 border-b-2 border-black uppercase">Quick Reasons</h4>
                        <div className="flex flex-wrap gap-1">
                           {REASONS.filter(r=>!['CONTACT_MISSING_LINKEDIN','WORDCOUNT_OUT_OF_RANGE','AWARDS_MISSING','WORK_NOT_MEASURABLE','CONTACT_MISSING_PHONE','CONTACT_MISSING_EMAIL'].includes(r.code)).map(r => (
                             <button key={r.code} onClick={() => setSelectedReasonCodes(prev => prev.includes(r.code) ? prev.filter(c => c !== r.code) : [...prev, r.code])} className={`px-2 py-1 border-2 border-black rounded text-[8px] font-bold uppercase transition-all ${selectedReasonCodes.includes(r.code) ? 'bg-comic-red text-white' : 'bg-white text-gray-400 hover:border-comic-teal shadow-comic-active'}`}>{r.label}</button>
                           ))}
                        </div>
                     </div>
                  </div>

                  <div className="md:col-span-8 space-y-6">
                     <div className="comic-box bg-white p-2 flex overflow-x-auto gap-2">
                        {missionKeys.map(k => (
                          <button key={k} onClick={() => setActiveTab(k)} className={`px-4 py-2 border-2 border-black rounded font-head text-sm uppercase transition-all whitespace-nowrap ${activeTab === k ? 'bg-comic-yellow shadow-comic-active' : 'bg-white'}`}>{k}</button>
                        ))}
                     </div>
                     <div className="comic-box p-6 bg-white min-h-[300px]">
                        <p className="text-[10px] font-black text-gray-400 uppercase mb-4 border-b pb-2">{activeTab} Mission Data</p>
                        <p className="text-xs font-bold leading-relaxed whitespace-pre-wrap">{currentMissions[activeTab] || '---'}</p>
                     </div>
                     <div className="bg-white border-2 border-black rounded-xl p-4 space-y-3"><h4 className="font-head text-xl">Practice rubric (optional)</h4><p className="text-sm">Lecturer judgment, not automated ATS or official course marks.</p>{selected.status==='pending'?<><label className="flex gap-2"><input type="checkbox" checked={useRubric} onChange={e=>setUseRubric(e.target.checked)}/> Record practice scores</label>{useRubric&&rubricCriteria.map(([k,label,max])=><label key={k} className="flex gap-2 items-center justify-between text-sm font-bold"><span>{label} / {max}</span><input aria-label={label} type="number" min={0} max={max} step={1} value={rubric[k]??''} onChange={e=>setRubric(p=>({...p,[k]:e.target.value}))} className="comic-input w-20 p-2"/></label>)}</>:<>{rubricCriteria.map(([k,label,max])=><p key={k}>{label}: {readRubric(selected.lecturerFeedbackJson)?.[k]??'—'}/{max}</p>)}</>}</div>
                     {selected.status==='pending'&&<div className="bg-comic-paper border-2 border-black rounded-xl p-4 space-y-2"><h4 className="font-head text-xl">Verify before approval ({checked.length}/{VERIFY_CHECKS.length})</h4>{VERIFY_CHECKS.map(c=><label key={c} className="flex gap-2 items-start text-sm font-bold"><input type="checkbox" className="mt-1" checked={checked.includes(c)} onChange={e=>setChecked(p=>e.target.checked?[...p,c]:p.filter(x=>x!==c))}/>{c}</label>)}</div>}
                     <label className="block font-bold text-sm">Lecturer feedback<textarea value={manualFeedback} onChange={e=>setManualFeedback(e.target.value)} className="comic-input w-full p-3 mt-2" /></label><div className="flex gap-4 pt-4">
                        <button onClick={() => handleAction('rejected')} disabled={isSubmitting || selected.status !== 'pending'} className="comic-btn bg-comic-red text-white px-8 py-4 rounded text-xl flex-grow shadow-comic"><X size={20} aria-hidden="true"/> REJECT</button>
                        <button onClick={() => handleAction('approved')} disabled={isSubmitting || selected.status !== 'pending' || !verified} className="comic-btn disabled:opacity-40 bg-green-500 text-white px-8 py-4 rounded text-xl flex-grow shadow-comic"><Check size={20} aria-hidden="true"/> APPROVE</button>
                     </div>
                  </div>
               </div>
            </div>
          ) : <div className="comic-box p-32 bg-white text-center opacity-40"><h3 className="text-4xl font-head uppercase text-gray-400">Select Review Target</h3></div>}
        </div>
      </div>
    </div>
  );
};

export default LecturerDashboard;
