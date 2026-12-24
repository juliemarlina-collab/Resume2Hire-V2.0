/** Resume2Hire Phase 1. Configure Script Properties before deploying. */
const CONFIG = { TABS: { STUDENTS: 'Students', DRAFTS: 'Drafts', SUBMISSIONS: 'Submissions' } };
const MISSIONS = ['contact','objective','education','projects','work','activities','skills','references'];
const SESSION_TTL = 21600;
function prop(name) {
  const value = PropertiesService.getScriptProperties().getProperty(name);
  if (!value) throw new Error('Missing server configuration: ' + name);
  return value;
}
function getSS() {
  return SpreadsheetApp.openById(prop('SPREADSHEET_ID'));
}
function respond(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return respond({ok:false,error:'Use the updated app (POST only).'}); }
function doPost(e) {
  let lock;
  try {
    const path = String(e.parameter.path || '');
    const body = JSON.parse(e.postData.contents || '{}');
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid request.');
    if (path === 'leaderboard') return respond({ok:true, leaderboard: leaderboard(getSS())});
    lock = LockService.getScriptLock();
    lock.waitLock(15000);
    const ss = getSS();
    let result;
    switch (path) {
      case 'requestCode': result = requestCode(ss, body); break;
      case 'verifyCode': result = verifyCode(ss, body); break;
      case 'lecturerLogin': result = lecturerLogin(body); break;
      case 'logout': cache().remove(sessionKey(body.token)); result = {}; break;
      case 'verifySession': {
        const auth = authenticate(body.token, 'student');
        const draft = studentDraft(ss, auth.regNo);
        if (body.purpose === 'ai') {
          if (draft && ['pending','approved'].includes(draft.status)) throw new Error('Resume is locked.');
          limit('ai:'+auth.regNo, 30, 3600);
          limit('ai-global', 300, 3600);
        }
        result = {regNo:auth.regNo, role:auth.role}; break;
      }
      case 'loadDraft': { const auth = authenticate(body.token,'student'); result = studentProfile(ss,auth.regNo,body.token); break; }
      case 'saveDraft': { const auth = authenticate(body.token,'student'); result = saveDraft(ss,auth.regNo,body.draft); break; }
      case 'submit': { const auth = authenticate(body.token,'student'); result = submitDraft(ss,auth.regNo,body.draft); break; }
      case 'listSubmissions': authenticate(body.token,'lecturer'); result = {submissions:listSubmissions(ss,body.status)}; break;
      case 'review': authenticate(body.token,'lecturer'); result=reviewSubmission(ss,body); break;
      default: throw new Error('Unsupported request. Update the application.');
    }
    SpreadsheetApp.flush();
    return respond({ok:true,...result});
  } catch (err) {
    console.warn('Resume2Hire request rejected');
    return respond({ok:false,error:err.message || 'Request failed.'});
  } finally { if (lock && lock.hasLock()) lock.releaseLock(); }
}
function cache() { return CacheService.getScriptCache(); }
function hash(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(value),Utilities.Charset.UTF_8)
    .map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
}
function limit(key,max,ttl) {
  const k='limit:'+hash(key), now=Date.now();
  let entry=JSON.parse(cache().get(k)||'null');
  if (!entry || entry.until<=now) entry={count:0,until:now+ttl*1000};
  if (entry.count>=max) throw new Error('Too many requests. Please try again later.');
  entry.count++;
  cache().put(k,JSON.stringify(entry),Math.max(1,Math.ceil((entry.until-now)/1000)));
}
function sessionKey(token) {
  if(typeof token!=='string' || !/^[a-f0-9]{64}$/i.test(token)) throw new Error('Session expired. Sign in again.');
  return 'session:'+hash(token);
}
function createSession(role,regNo) {
  const token=(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'');
  cache().put(sessionKey(token),JSON.stringify({role,regNo,expires:Date.now()+SESSION_TTL*1000}),SESSION_TTL);
  return token;
}
function authenticate(token,role) {
  const session=JSON.parse(cache().get(sessionKey(token))||'null');
  if (!session || session.expires<=Date.now() || session.role!==role) throw new Error('Session expired or unauthorized. Sign in again.');
  return session;
}
function normalizeReg(value) { const reg=String(value||'').trim().toUpperCase(); if(!/^[A-Z0-9-]{8,30}$/.test(reg)) throw new Error('Invalid registration number.'); return reg; }
function normalizeEmail(value) { const email=String(value||'').trim().toLowerCase(); if(email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Invalid email.'); return email; }
function sheet(ss,key) { const s=ss.getSheetByName(CONFIG.TABS[key]); if(!s) throw new Error('Missing required sheet: '+CONFIG.TABS[key]); return s; }
function rows(s) { return s.getLastRow()>1 ? s.getRange(2,1,s.getLastRow()-1,s.getLastColumn()).getValues() : []; }
function find(s,col,value) {
  const r=rows(s); const i=r.findIndex(row=>String(row[col]).trim().toUpperCase()===String(value).trim().toUpperCase());
  return i<0 ? null : {row:i+2,data:r[i]};
}
function requestCode(ss,body) {
  const reg=normalizeReg(body.regNo), email=normalizeEmail(body.email);
  limit('otp-global',100,3600); limit('otp:'+reg,3,600);
  const record=find(sheet(ss,'STUDENTS'),0,reg);
  // No self-registration: the lecturer pre-authorizes the regNo/email pair in Students.
  if(record && String(record.data[2]).trim().toLowerCase()===email) {
    const code=Utilities.getUuid().replace(/-/g,'').slice(0,8).toUpperCase();
    cache().put('otp:'+hash(reg),JSON.stringify({digest:hash(reg+':'+email+':'+code),email,attempts:0,expires:Date.now()+600000}),600);
    try { MailApp.sendEmail(email,'Resume2Hire sign-in code','Your sign-in code is '+code+'. It expires in 10 minutes. Do not share this code.'); }
    catch(err){ cache().remove('otp:'+hash(reg)); throw new Error('Unable to send code. Contact your lecturer.'); }
  }
  return {message:'If the registration number and email are on the class list, a code has been sent.'};
}
function verifyCode(ss,body) {
  const reg=normalizeReg(body.regNo), email=normalizeEmail(body.email);
  limit('verify:'+reg,10,600);
  const key='otp:'+hash(reg), entry=JSON.parse(cache().get(key)||'null');
  const code=String(body.code||'').trim().toUpperCase();
  if(!entry || entry.expires<=Date.now() || entry.attempts>=5) throw new Error('Invalid or expired code. Request a new code.');
  entry.attempts++;
  if(entry.digest!==hash(reg+':'+email+':'+code)) {
    cache().put(key,JSON.stringify(entry),Math.max(1,Math.ceil((entry.expires-Date.now())/1000)));
    throw new Error('Invalid or expired code.');
  }
  const record=find(sheet(ss,'STUDENTS'),0,reg);
  if(!record || String(record.data[2]).trim().toLowerCase()!==email) throw new Error('Student not authorized.');
  cache().remove(key);
  return studentProfile(ss,reg,createSession('student',reg));
}
function lecturerLogin(body) {
  limit('lecturer-login',10,600);
  const password=prop('LECTURER_PASSWORD');
  if(password.length<16) throw new Error('Lecturer password requires at least 16 characters.');
  if(typeof body.password!=='string' || body.password.length>256 || hash(body.password)!==hash(password)) throw new Error('Invalid lecturer credential.');
  return {token:createSession('lecturer','lecturer')};
}
function parseJson(value,fallback) { try { return JSON.parse(String(value)); } catch(e) { return fallback; } }
function normalizeMissions(value) {
  const m=value && typeof value==='object' && !Array.isArray(value) ? value : {};
  const out={};
  MISSIONS.forEach(k=> {
    const v=m[k] || (k==='objective'?m.profile:k==='work'?m.experience:k==='activities'?m.awards:'') || '';
    out[k]=typeof v==='string'?v:'';
  });
  return out;
}
function draftMap(r) {
  return {regNo:r[0],templateId:r[1],photoUrl:r[2],jobAdText:r[3],keywordsJson:r[4],missionsJson:JSON.stringify(normalizeMissions(parseJson(r[5],{}))),referencesJson:r[6],usedKeywordsJson:r[7],atsLiveJson:r[8],status:String(r[9]||'draft').toLowerCase(),lecturerFeedbackJson:r[10],updatedAt:r[11]};
}
function studentDraft(ss,reg) { const found=find(sheet(ss,'DRAFTS'),0,reg); return found?draftMap(found.data):null; }
function latestSubmission(ss,reg) {
  return rows(sheet(ss,'SUBMISSIONS')).filter(r=>String(r[1]).trim().toUpperCase()===reg).sort((a,b)=>Number(b[2])-Number(a[2]))[0]||null;
}
function studentProfile(ss,reg,token) {
  const record=find(sheet(ss,'STUDENTS'),0,reg);
  if(!record) throw new Error('Student not found.');
  const r=record.data; let draft=studentDraft(ss,reg);
  if(draft && ['pending','approved'].includes(draft.status)) {
    const sub=latestSubmission(ss,reg);
    if(!sub || String(sub[10]).toLowerCase()!==draft.status) throw new Error('Submission status mismatch. Contact lecturer.');
    // Read the immutable reviewed snapshot, never a subsequently modified draft.
    draft={...draft,templateId:sub[4],photoUrl:sub[5],keywordsJson:sub[6],missionsJson:JSON.stringify(normalizeMissions(parseJson(sub[7],{}))),referencesJson:sub[8],atsLiveJson:sub[9],lecturerFeedbackJson:sub[13]};
  }
  return {student:{regNo:reg,fullName:r[1],email:r[2],program:r[3],heroName:'Hero',studentKey:token},draft};
}
function validateDraft(d) {
  if(!d || typeof d!=='object') throw new Error('Missing draft.');
  const raw=parseJson(d.missionsJson,null);
  if(!raw || typeof raw!=='object' || Array.isArray(raw)) throw new Error('Invalid missions.');
  const missions=normalizeMissions(raw);
  if(Object.values(missions).some(v=>v.length>6000) || JSON.stringify(missions).length>45000) throw new Error('Resume text too long.');
  const keywords=parseJson(d.keywordsJson,null);
  const categories=['Skills/Tools','Responsibilities','Soft Skills','Industry Terms'];
  if(!Array.isArray(keywords)||keywords.length>200||keywords.some(k=>!k||typeof k.text!=='string'||!k.text.trim()||k.text.length>100||!categories.includes(k.category))) throw new Error('Invalid keywords.');
  const photo=d.photoUrl||'';
  if(typeof photo!=='string'||photo.length>45000||(photo&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo))) throw new Error('Use a compressed JPEG/PNG portrait (under 33 KB).');
  if(!['classic','modern','compact'].includes(d.templateId)) throw new Error('Invalid template.');
  const used=new Set(keywords.map(k=>k.text.trim().toLowerCase()).filter(k=>Object.values(missions).join(' ').toLowerCase().includes(k)));
  const refs=missions.references.split('\n').filter(l=>l.includes('|')).length===2;
  const score=(refs?20:0)+(photo?10:0)+(used.size>=7?40:0)+(MISSIONS.every(k=>missions[k].trim().length>20)?30:0);
  return {missions,keywords,photo,template:d.templateId,score,refs};
}
function editable(status) { return ['draft','revising','rejected'].includes(status); }
function saveDraft(ss,reg,raw) {
  const s=sheet(ss,'DRAFTS'), found=find(s,0,reg), prev=found?found.data:null;
  const status=prev?String(prev[9]||'draft').toLowerCase():'draft';
  if(!editable(status)) throw new Error('Resume is locked while pending or approved.');
  const d=validateDraft(raw);
  const row=[reg,d.template,d.photo,prev?prev[3]:'',JSON.stringify(d.keywords),JSON.stringify(d.missions),prev?prev[6]:'[]',prev?prev[7]:'{}',JSON.stringify({score:d.score}),status==='rejected'?'revising':status,prev?prev[10]:'[]',new Date()];
  if(found) s.getRange(found.row,1,1,row.length).setValues([row]); else s.appendRow(row);
  return {status:row[9],score:d.score};
}
function submitDraft(ss,reg,raw) {
  const d=validateDraft(raw);
  if(!d.photo || !d.refs || d.score<60) throw new Error('Submission requires photo, exactly two references, and a readiness score of at least 60.');
  // One lock covers validation, save and submission; no stale client status accepted.
  const latest=latestSubmission(ss,reg);
  if(latest && String(latest[10]).toLowerCase()==='pending') throw new Error('Submission already pending. Contact lecturer if statuses differ.');
  saveDraft(ss,reg,raw);
  const drafts=sheet(ss,'DRAFTS'), row=find(drafts,0,reg), sub=sheet(ss,'SUBMISSIONS');
  const attempt=latest?Number(latest[2])+1:1, id='SUB-'+Utilities.getUuid(), now=new Date();
  sub.appendRow([id,reg,attempt,now,d.template,d.photo,JSON.stringify(d.keywords),JSON.stringify(d.missions),row.data[6],JSON.stringify({score:d.score}),'pending','','','[]']);
  drafts.getRange(row.row,10).setValue('pending');
  return {submissionId:id,score:d.score,status:'pending'};
}
function listSubmissions(ss,status) {
  const students=Object.fromEntries(rows(sheet(ss,'STUDENTS')).map(r=>[String(r[0]).trim().toUpperCase(),r]));
  return rows(sheet(ss,'SUBMISSIONS')).filter(r=>!status||String(r[10]).toLowerCase()===status).map(r=>({
    submissionId:r[0],regNo:r[1],fullName:students[String(r[1]).trim().toUpperCase()]?.[1]||'',attemptNo:r[2],timestamp:r[3],templateId:r[4],photoUrl:r[5],keywordsJson:r[6],missionsJson:JSON.stringify(normalizeMissions(parseJson(r[7],{}))),referencesJson:r[8],atsLiveJson:r[9],atsScore:Number(parseJson(r[9],{}).score)||0,status:String(r[10]).toLowerCase(),reviewedAt:r[11],reviewer:r[12],lecturerFeedbackJson:r[13]
  }));
}
function reviewSubmission(ss,body) {
  const reg=normalizeReg(body.regNo), decision=body.decision;
  if(!['approved','rejected'].includes(decision)) throw new Error('Invalid decision.');
  const subs=sheet(ss,'SUBMISSIONS'), sub=find(subs,0,body.submissionId), latest=latestSubmission(ss,reg);
  const drafts=sheet(ss,'DRAFTS'), draft=find(drafts,0,reg);
  if(!sub||!latest||String(sub.data[1]).trim().toUpperCase()!==reg||latest[0]!==sub.data[0]||String(sub.data[10]).toLowerCase()!=='pending'||!draft||String(draft.data[9]).toLowerCase()!=='pending') throw new Error('Only the latest pending submission can be reviewed.');
  const feedback=parseJson(body.lecturerFeedbackJson,null);
  if(!Array.isArray(feedback)||feedback.length>40||JSON.stringify(feedback).length>45000||feedback.some(f=>!f||typeof f.message!=='string'||!['must','should'].includes(f.severity)||![...MISSIONS,'general'].includes(f.missionId))) throw new Error('Invalid feedback.');
  if(decision==='rejected'&&!feedback.some(f=>f.code!=='SUMMARY'&&f.message.trim())) throw new Error('Provide a revision reason.');
  const json=JSON.stringify(feedback);
  subs.getRange(sub.row,11,1,4).setValues([[decision,new Date(),'Lecturer',json]]);
  drafts.getRange(draft.row,10,1,2).setValues([[decision,json]]);
  return {};
}
function leaderboard(ss) {
  const best={};
  rows(sheet(ss,'SUBMISSIONS')).filter(r=>String(r[10]).toLowerCase()==='approved').forEach(r=>{
    const reg=String(r[1]).trim().toUpperCase(), score=Number(parseJson(r[9],{}).score);
    if(Number.isFinite(score)&&score>=0&&score<=100) best[reg]=Math.max(best[reg]||0,score);
  });
  return Object.values(best).sort((a,b)=>b-a).slice(0,20).map((atsScore,i)=>({heroName:'Anonymous Hero '+(i+1),atsScore}));
}

/* ===== STAGING SETUP / READ-ONLY PREFLIGHT (run only from Apps Script editor) ===== */
const PHASE1_HEADERS = {
  Students: ['regNo','fullName','email','program','heroName','studentKey','createdAt','lastLogin','updatedAt'],
  Drafts: ['regNo','templateId','photoUrl','jobAdText','keywordsJson','missionsJson','referencesJson','usedKeywordsJson','atsLiveJson','status','lecturerFeedbackJson','updatedAt'],
  Submissions: ['submissionId','regNo','attemptNo','timestamp','templateId','photoUrl','keywordsJson','missionsJson','referencesJson','atsLiveJson','status','reviewedAt','reviewer','lecturerFeedbackJson']
};

/**
 * Run once in a NEW standalone Apps Script project after setting LECTURER_PASSWORD.
 * Creates a NEW private spreadsheet. Never opens, replaces or deletes old class data.
 */
function initializePhase1Staging() {
  const settings=PropertiesService.getScriptProperties();
  if(settings.getProperty('SPREADSHEET_ID')) throw new Error('A spreadsheet is already configured. No new data created. Run phase1Preflight instead.');
  if(prop('LECTURER_PASSWORD').length<16) throw new Error('Set a unique LECTURER_PASSWORD of at least 16 characters in Script Properties first.');
  const ss=SpreadsheetApp.create('Resume2Hire V2.0 — Phase 1 STAGING');
  const first=ss.getSheets()[0]; first.setName('Students');
  for(const name of Object.keys(PHASE1_HEADERS)) {
    const tab=name==='Students'?first:ss.insertSheet(name);
    const columns=PHASE1_HEADERS[name];
    tab.getRange(1,1,1,columns.length).setValues([columns]).setFontWeight('bold').setBackground('#131E4B').setFontColor('#FFFFFF');
    tab.setFrozenRows(1);
  }
  // Do not invent a deliverable email address or send messages. Instructor adds a dummy record.
  settings.setProperty('SPREADSHEET_ID',ss.getId());
  console.log('Staging spreadsheet created: '+ss.getUrl());
  return {spreadsheetUrl:ss.getUrl(),next:'Add one dummy test student using an email you control, then run phase1Preflight.'};
}

/**
 * Run from editor. Reads headers and aggregate counts only; no emails, row writes,
 * secrets, student details, or changes to existing records.
 */
function phase1Preflight() {
  const checks=[];
  const add=(check,ok,detail)=>checks.push({check,ok,detail});
  const settings=PropertiesService.getScriptProperties();
  add('Lecturer password configuration',String(settings.getProperty('LECTURER_PASSWORD')||'').length>=16,'Must be a unique password of at least 16 characters.');
  let ss;
  try{ss=getSS();add('Spreadsheet accessible',true,'Configured sheet opened.');}
  catch(e){add('Spreadsheet accessible',false,'Set SPREADSHEET_ID or run initializePhase1Staging in a new project.');console.log(JSON.stringify(checks));return {ok:false,checks};}
  for(const name of Object.keys(PHASE1_HEADERS)){
    const tab=ss.getSheetByName(name), expected=PHASE1_HEADERS[name];
    if(!tab){add(name+' headers',false,'Missing tab.');continue;}
    const actual=tab.getRange(1,1,1,expected.length).getValues()[0];
    const correct=expected.every((h,i)=>String(actual[i]||'').trim().toLowerCase()===h.toLowerCase());
    add(name+' headers',correct,correct?'Column order verified.':'Column order/name mismatch: compare against PHASE1_HEADERS before deployment.');
  }
  const students=ss.getSheetByName('Students');
  if(students){
    const roster=rows(students).filter(r=>r.some(v=>String(v||'').trim()!==''));
    const seen=new Set();let invalid=0,duplicates=0;
    for(const r of roster){
      try{const reg=normalizeReg(r[0]);normalizeEmail(r[2]);if(!String(r[1]||'').trim())throw new Error('Missing name');if(seen.has(reg))duplicates++;seen.add(reg);}
      catch(e){invalid++;}
    }
    add('Roster readiness',roster.length>0&&invalid===0&&duplicates===0,'Rows: '+roster.length+' | invalid: '+invalid+' | duplicate registration numbers: '+duplicates+'. Add one dummy record using your own email.');
  }
  try{const quota=MailApp.getRemainingDailyQuota();add('Available email quota',quota>0,'Remaining daily recipients: '+quota+'. Must cover class size and retries.');}
  catch(e){add('Available email quota',false,'MailApp authorization or quota check required.');}
  const result={ok:checks.every(x=>x.ok),checks};
  console.log(JSON.stringify(result,null,2));
  return result;
}
