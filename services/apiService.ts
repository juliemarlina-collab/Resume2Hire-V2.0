import { ResumeData } from '../types';
import { STAGING_GAS_URL } from '../config';
import { EMPTY_EVIDENCE } from '../utils/smartImport';
const API_BASE = (import.meta.env.VITE_R2H_GAS_URL as string | undefined)?.trim() || STAGING_GAS_URL;
let studentToken = '';
export const getStudentToken = () => studentToken;
export const setStudentToken = (token: string) => { studentToken = token; };
function draftPayload(data: ResumeData) {
  const {contact,objective,education,projects,work,activities,skills,references}=data;
  return {evidenceJson:JSON.stringify(data.evidence||EMPTY_EVIDENCE),photoUrl:data.photo||'',templateId:data.templateId||'classic',keywordsJson:JSON.stringify(data.keywords),missionsJson:JSON.stringify({contact,objective,education,projects,work,activities,skills,references})};
}
export const ApiService = {
  async request(path:string, body:object = {}) {
    if (!API_BASE) throw new Error('Configure VITE_R2H_GAS_URL before using Resume2Hire.');
    const response=await fetch(API_BASE+'?path='+encodeURIComponent(path),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(45000)});
    if(!response.ok) throw new Error('Service unavailable. Try again.');
    const result=await response.json();
    if(!result.ok) throw new Error(result.error||'Request failed.');
    return result;
  },
  quizSubmit(token:string,answers:{id:number;choice:number}[]) { return this.request('quizSubmit',{token,answers}); },
  quizBoard(token:string) { return this.request('quizBoard',{token}); },
  requestCode(regNo:string,email:string){return this.request('requestCode',{regNo,email});},
  login(regNo:string,email:string,code:string){return this.request('verifyCode',{regNo,email,code});},
  lecturerLogin(password:string){return this.request('lecturerLogin',{password});},
  logout(token:string){return this.request('logout',{token});},
  async ensureEvidenceBackend(){
    try {const result=await this.request('capabilities');if(result.version!=='1.3'||!result.evidenceReady)throw Error('Upgrade not ready.');}
    catch {throw Error('Phase 1.3 backend is not ready. Ask your lecturer to deploy the updated Apps Script and run migratePhase12Evidence. Your changes have not been saved.');}
  },
  async saveDraft(_regNo:string,token:string,data:ResumeData,_status:string){await this.ensureEvidenceBackend();return this.request('saveDraft',{token,draft:draftPayload(data)});},
  loadDraft(_regNo:string,token:string){return this.request('loadDraft',{token});},
  async submit(_regNo:string,token:string,data:ResumeData){await this.ensureEvidenceBackend();return this.request('submit',{token,draft:draftPayload(data)});},
  listSubmissions(token:string,status?:string){return this.request('listSubmissions',{token,status});},
  review(token:string,data:{regNo:string;submissionId:string;decision:'approved'|'rejected';lecturerFeedbackJson:string;reviewer?:string}){return this.request('review',{...data,token});},
  getLeaderboard(){return this.request('leaderboard',{scoreVersion:'1.3'});}
};
