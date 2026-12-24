import { ResumeData } from '../types';
import { STAGING_GAS_URL } from '../config';
const API_BASE = (import.meta.env.VITE_R2H_GAS_URL as string | undefined)?.trim() || STAGING_GAS_URL;
let studentToken = '';
export const getStudentToken = () => studentToken;
export const setStudentToken = (token: string) => { studentToken = token; };
function draftPayload(data: ResumeData) {
  const {contact,objective,education,projects,work,activities,skills,references}=data;
  return {photoUrl:data.photo||'',templateId:data.templateId||'classic',keywordsJson:JSON.stringify(data.keywords),missionsJson:JSON.stringify({contact,objective,education,projects,work,activities,skills,references})};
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
  requestCode(regNo:string,email:string){return this.request('requestCode',{regNo,email});},
  login(regNo:string,email:string,code:string){return this.request('verifyCode',{regNo,email,code});},
  lecturerLogin(password:string){return this.request('lecturerLogin',{password});},
  logout(token:string){return this.request('logout',{token});},
  saveDraft(_regNo:string,token:string,data:ResumeData,_status:string){return this.request('saveDraft',{token,draft:draftPayload(data)});},
  loadDraft(_regNo:string,token:string){return this.request('loadDraft',{token});},
  submit(_regNo:string,token:string,data:ResumeData){return this.request('submit',{token,draft:draftPayload(data)});},
  listSubmissions(token:string,status?:string){return this.request('listSubmissions',{token,status});},
  review(token:string,data:{regNo:string;submissionId:string;decision:'approved'|'rejected';lecturerFeedbackJson:string;reviewer?:string}){return this.request('review',{...data,token});},
  getLeaderboard(){return this.request('leaderboard');}
};
