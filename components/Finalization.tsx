import {Download,Camera,Check,CircleCheck,CircleAlert} from 'lucide-react';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ResumeData, User } from '../types';
import { hasJobEvidence } from '../utils/smartImport';
import { readiness,hasContent } from '../utils/readiness';
import Progress from './Progress';

interface FinalizationProps {
  data: ResumeData;
  user: User;
  onUpdate: (data: ResumeData) => void;
  onSubmit: (score: number) => void;
  onBack: () => void;
  submitting: boolean;
}

const Finalization: React.FC<FinalizationProps> = ({ data, user, onUpdate, onSubmit, onBack, submitting }) => {
  const photoInputRef = useRef<HTMLInputElement>(null);

  const atsAnalysis = useMemo(()=>readiness(data),[data]);
  const [confirmed,setConfirmed]=useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10*1024*1024 || !/^image\/(jpeg|png|webp)$/.test(file.type)) {alert('Choose a JPEG, PNG or WebP image under 10 MB.');return;}
    const url=URL.createObjectURL(file);
    try {
      const img=new Image(); img.src=url; await img.decode();
      const canvas=document.createElement('canvas'), ratio=Math.min(1,320/Math.max(img.width,img.height));
      canvas.width=Math.max(1,Math.round(img.width*ratio)); canvas.height=Math.max(1,Math.round(img.height*ratio));
      const ctx=canvas.getContext('2d'); if(!ctx) throw new Error('Image processing unavailable.');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      let quality=0.8, photo=canvas.toDataURL('image/jpeg',quality);
      while(photo.length>45000&&quality>0.2){quality-=0.1;photo=canvas.toDataURL('image/jpeg',quality);}
      if(photo.length>45000) throw new Error('Portrait is too large. Choose a smaller photo.');
      onUpdate({...data,photo});
    }catch(err){alert(err instanceof Error?err.message:'Image processing failed.');}
    finally{URL.revokeObjectURL(url);}
  };

  const isApproved = user.status === 'approved';
  const locked = isApproved || user.status === 'pending' || submitting;
  const canSubmit = !locked && atsAnalysis.ready && confirmed;

  // Render text with proper bullet formatting
  const FormattedContent = ({ text }: { text: string }) => {
    if (!text) return <span className="text-gray-300 italic">No content available</span>;
    
    const lines = text.split('\n');
    return (
      <div className="space-y-1">
        {lines.map((line, i) => {
          if (line.trim().startsWith('•') || line.trim().startsWith('*') || line.trim().startsWith('-')) {
            return (
              <div key={i} className="flex gap-2 text-justify pl-2">
                <span className="shrink-0">•</span>
                <span>{line.replace(/^[•*-]\s*/, '')}</span>
              </div>
            );
          }
          return <p key={i} className="text-justify">{line}</p>;
        })}
      </div>
    );
  };

  const ResumeView = ({ template }: { template: string }) => {
    const sections = [
      { id: 'contact', title: 'Contact Information', content: data.contact },
      { id: 'objective', title: 'Career Objective', content: data.objective },
      { id: 'education', title: 'Education Background', content: data.education },
      { id: 'projects', title: 'Technical Projects', content: data.projects },
      { id: 'work', title: 'Work Experience', content: data.work },
      { id: 'activities', title: 'Curricular Activities', content: data.activities },
      { id: 'skills', title: 'Skills & Strengths', content: data.skills },
      { id: 'references', title: 'References', content: data.references },
    ];

    if (template === 'modern') {
      return (
        <div className="flex flex-col gap-10">
           <div className="flex justify-between items-start border-b-4 border-black pb-6">
              <div className="flex-grow">
                 <h1 className="text-3xl md:text-5xl font-black break-words uppercase leading-none">{data.contact.split('|')[0] || user.fullName}</h1>
                 <p className="text-sm font-bold text-gray-500 uppercase mt-2 tracking-widest">{data.contact.split('|').slice(1).join(' | ')}</p>
              </div>
              {data.photo && <img src={data.photo} className="w-24 h-32 object-cover border-4 border-black shadow-comic" />}
           </div>
           <div className="grid grid-cols-12 gap-10">
              <div className="col-span-8 space-y-8">
                 {sections.slice(1, 6).filter(s=>hasContent(s.content)).map((s) => (
                   <section key={s.id}>
                      <h3 className="text-sm font-black text-comic-blue border-b-2 border-comic-blue mb-4 uppercase tracking-widest">{s.title}</h3>
                      <div className="text-xs leading-relaxed"><FormattedContent text={s.content} /></div>
                   </section>
                 ))}
              </div>
              <div className="col-span-4 space-y-8 border-l-2 border-gray-100 pl-8">
                 <section>
                    <h3 className="text-sm font-black text-comic-blue border-b-2 border-comic-blue mb-4 uppercase tracking-widest">Skills</h3>
                    <div className="text-[10px] leading-relaxed"><FormattedContent text={data.skills} /></div>
                 </section>
                 {hasContent(data.references)&&<section>
                    <h3 className="text-sm font-black text-comic-blue border-b-2 border-comic-blue mb-4 uppercase tracking-widest">References</h3>
                    <div className="text-[10px] leading-relaxed"><FormattedContent text={data.references} /></div>
                 </section>}
              </div>
           </div>
        </div>
      );
    }

    if (template === 'compact') {
      return (
        <div className="space-y-6">
           <div className="text-center border-b-2 border-gray-200 pb-4">
              {data.photo && <img src={data.photo} alt="Profile portrait" className="mx-auto w-16 h-20 object-cover mb-2"/>}
              <h1 className="text-3xl font-black uppercase tracking-tight">{data.contact.split('|')[0] || user.fullName}</h1>
              <p className="text-[10px] font-bold text-gray-500 mt-1 uppercase">{data.contact.split('|').slice(1).join(' • ')}</p>
           </div>
           <div className="grid grid-cols-2 gap-x-10 gap-y-6">
              {sections.slice(1).filter(s=>hasContent(s.content)).map((s) => (
                <section key={s.id} className="border-l-2 border-gray-100 pl-4">
                   <h3 className="text-[10px] font-black bg-gray-100 px-2 py-1 inline-block mb-3 uppercase tracking-tight">{s.title}</h3>
                   <div className="text-[10px] leading-snug"><FormattedContent text={s.content} /></div>
                </section>
              ))}
           </div>
        </div>
      );
    }

    // Default Classic
    return (
      <div className="space-y-5">
        <div className="border-b-[12px] border-comic-ink pb-8 flex justify-between items-end">
           <div className="flex-grow">
              <h1 className="text-3xl md:text-5xl font-black break-words uppercase leading-none tracking-tighter">{data.contact.split('|')[0] || user.fullName}</h1>
              <p className="text-sm font-bold text-gray-600 uppercase mt-3 tracking-widest">{data.contact.split('|').slice(1).join(' | ')}</p>
           </div>
           {data.photo && <img src={data.photo} className="w-28 h-36 object-cover border-4 border-black" />}
        </div>
        <div className="space-y-5">
          {sections.slice(1).filter(s=>hasContent(s.content)).map((s) => (
            <section key={s.id}>
              <h3 className="text-base font-black text-white bg-comic-ink px-6 py-1.5 inline-block mb-4 uppercase tracking-widest">{s.title}</h3>
              <div className="text-sm leading-relaxed text-gray-800"><FormattedContent text={s.content} /></div>
            </section>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-[fadeIn_0.5s_ease-out] pb-32 px-4">
      {/* Top Banner */}
      <div className="comic-box bg-white p-8 flex flex-col md:flex-row justify-between items-center gap-8 border-4 border-black rounded-2xl">
        <div>
          <h2 className="text-3xl md:text-4xl font-head text-comic-blue uppercase leading-none">Preview & submit</h2>
          <div className="flex items-center gap-3 mt-2">
             <div className="h-2 w-32 bg-gray-200 rounded-full overflow-hidden border border-black">
                <div className="h-full bg-comic-teal" style={{ width: `${atsAnalysis.score}%` }}></div>
             </div>
             <p className="font-black text-comic-ink uppercase text-xs tracking-widest">{locked && data.scoreVersion!=='1.3' ? 'Legacy checklist: '+(data.atsScore||0)+'%' : 'Completeness: '+atsAnalysis.score+'%'}</p>
          </div>
        </div>
        <div className="flex gap-4">
           {isApproved ? (
             <button onClick={() => window.print()} className="comic-btn bg-green-500 text-white px-4 py-4 rounded-xl text-xl shadow-comic"><Download size={20} aria-hidden="true"/> EXPORT PDF</button>
           ) : (
             <button onClick={() => onSubmit(atsAnalysis.score)} disabled={!canSubmit} className={`comic-btn px-4 py-4 rounded-xl text-xl uppercase shadow-comic ${canSubmit ? 'bg-comic-red text-white animate-pulse' : 'bg-gray-300 opacity-50 cursor-not-allowed'}`}>
               {submitting ? "SUBMITTING..." : user.status==="pending" ? "PENDING REVIEW" : "SUBMIT FOR REVIEW"}
             </button>
           )}
        </div>
      </div>

      <p className="text-sm font-bold">This automated checklist checks whether information is present; it does not measure resume quality or predict ATS results. Your lecturer reviews the content.</p>
      {!locked&&<label className="flex gap-3 bg-white p-4 border-2 border-black rounded-lg font-bold"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I reviewed my resume, extracted at least seven terms from my chosen job ad, and confirm that all claims are accurate and both referees have given permission.</label>}
      <Progress data={data} user={user}/>
      {!locked&&!hasJobEvidence(data.evidence)&&<div className="bg-comic-paper border-2 border-black p-4 rounded-lg font-bold">Add the target job link or requirements in the Resource Vault before submission. Return to the workshop, then choose Return to Vault.</div>}
      <div className="grid md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-8">
          {/* Identity Vault */}
          <div className="comic-box p-6 bg-white border-4 border-black rounded-2xl">
            <h3 className="font-head text-2xl mb-4 uppercase border-b-2 border-black inline-block">Required professional photo</h3>
            <div 
              onClick={() => !locked && photoInputRef.current?.click()}
              className="w-full max-w-[180px] aspect-[3/4] bg-gray-50 border-4 border-black rounded-xl flex flex-col items-center justify-center overflow-hidden relative cursor-pointer group shadow-comic-hover"
            >
              {data.photo ? <img src={data.photo} alt="Profile" className="w-full h-full object-cover" /> : <div className="text-center p-8"><Camera size={48} className="mx-auto" aria-hidden="true"/><p className="text-[10px] font-black uppercase mt-3">Add your professional photo</p></div>}
              {!locked && <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white font-head uppercase text-2xl transition-opacity">Change Image</div>}
            </div>
            {!locked&&<div className="flex flex-wrap gap-2 mt-3"><button className="underline font-bold" onClick={()=>photoInputRef.current?.click()}>Choose photo</button>{data.photo&&<button className="underline font-bold" onClick={()=>onUpdate({...data,photo:""})}>Remove photo</button>}</div>}
            <input type="file" ref={photoInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
          </div>

          {/* Style Selector */}
          <div className="comic-box p-6 bg-comic-ink text-white border-4 border-black rounded-2xl shadow-comic">
            <h3 className="font-head text-2xl mb-5 text-comic-yellow uppercase">Resume layout</h3>
            <div className="grid grid-cols-1 gap-3">
              {['classic', 'modern', 'compact'].map(t => (
                <button 
                  key={t} disabled={locked}
                  onClick={() => onUpdate({ ...data, templateId: t })}
                  className={`w-full p-4 border-2 rounded-xl font-head text-xl uppercase transition-all flex justify-between items-center ${data.templateId === t ? 'bg-comic-yellow text-comic-ink border-white' : 'bg-transparent border-white/20 hover:bg-white/5'}`}
                >
                  {t} Blueprint {data.templateId === t && <Check size={16} aria-hidden="true"/>}
                </button>
              ))}
            </div>
          </div>

          {/* ATS Coach Panel */}
          <div className="comic-box p-6 bg-white border-comic-red border-4 rounded-2xl shadow-comic">
             <div className="flex items-center gap-3 mb-4">
                <div className="bg-comic-red p-2 rounded-lg"><svg viewBox="0 0 24 24" className="w-8 h-8 text-white fill-current"><path d="M12 2a2 2 0 0 1 2 2v2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V4a2 2 0 0 1 2-2zM9 9v2h2V9H9zm4 0v2h2V9h-2zm-5 5v2h8v-2H8z" /></svg></div>
                <h3 className="font-head text-2xl text-comic-red uppercase leading-none">Essential checklist</h3>
             </div>
             <div className="space-y-3">
                {atsAnalysis.items.map((item, i) => (
                   <div key={i} className={`p-4 border-2 rounded-xl flex gap-3 ${item.pass ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                      {item.pass ? <CircleCheck className="shrink-0 text-comic-teal" size={20} aria-label="Done"/> : <CircleAlert className="shrink-0 text-comic-red" size={20} aria-label="Missing"/>}
                      <div>
                        <p className="text-[10px] font-black uppercase text-gray-500 mb-0.5">{item.label}</p>
                        <p className="text-xs font-bold text-gray-700 leading-tight">{item.feedback}</p>
                      </div>
                   </div>
                ))}
             </div>
          </div>
        </div>

        {/* Preview Area */}
        <div className="md:col-span-8">
           <div id="resume-print" className="bg-white p-4 md:p-10 min-h-[650px] shadow-comic border-[8px] border-black relative font-sans print:shadow-none print:border-none print:p-0 rounded-xl">
              <ResumeView template={data.templateId || 'classic'} />
              {!isApproved && (
                <div className="absolute inset-0 bg-black/5 flex items-center justify-center pointer-events-none rounded-xl">
                  <div className="border-[12px] border-comic-red p-4 md:p-8 -rotate-12 opacity-20 text-comic-red font-head text-[52px] md:text-[100px] leading-none uppercase select-none">DRAFT</div>
                </div>
              )}
           </div>
           <div className="mt-8 text-center">
              <button onClick={onBack} className="font-head text-2xl uppercase underline text-comic-ink/60 hover:text-comic-ink">← Back to Mission Workshop</button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Finalization;