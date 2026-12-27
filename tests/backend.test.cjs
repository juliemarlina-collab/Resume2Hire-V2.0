const test=require('node:test'), assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto');
function setup(){
 const database={Students:[['regNo','fullName','email','program','heroName','studentKey'],['STUDENT01','Sample Student','student@example.test','IT','Hero-STUDENT01','OLDKEY'],['STUDENT02','Another Student','second@example.test','IT','Hero-STUDENT02','OLDKEY2']],Drafts:[Array(12).fill('header')],Submissions:[Array(14).fill('header')]};
 const values=new Map(),mail=[];
 const ss={insertSheet:n=>{database[n]=[];return ss.getSheetByName(n)},getSheetByName:name=>{const a=database[name];return a&&{getLastRow:()=>a.length,getLastColumn:()=>a[0].length,getRange:(row,col,n=1,w=1)=>({getValues:()=>a.slice(row-1,row-1+n).map(r=>r.slice(col-1,col-1+w)),setValue:v=>a[row-1][col-1]=v,setValues:rr=>rr.forEach((r,i)=>r.forEach((v,j)=>a[row-1+i][col-1+j]=v))}),appendRow:r=>a.push([...r])}}};
 const ctx=vm.createContext({console:{warn(){},log(){}},SpreadsheetApp:{openById:()=>ss,flush(){}},PropertiesService:{getScriptProperties:()=>({getProperty:k=>({SPREADSHEET_ID:'test',LECTURER_PASSWORD:'fresh-test-password'})[k]})},CacheService:{getScriptCache:()=>({get:k=>values.get(k)||null,put:(k,v)=>values.set(k,v),remove:k=>values.delete(k)})},LockService:{getScriptLock:()=>({waitLock(){},hasLock:()=>true,releaseLock(){}})},ContentService:{MimeType:{JSON:'json'},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},Utilities:{getUuid:()=>crypto.randomUUID(),DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(_,v)=>Array.from(crypto.createHash('sha256').update(v).digest())},MailApp:{sendEmail:(...args)=>mail.push(args),getRemainingDailyQuota:()=>80}});
 vm.runInContext(fs.readFileSync('Code.gs','utf8'),ctx);
 const headers=vm.runInContext('PHASE1_HEADERS',ctx); for(const name of Object.keys(headers)) database[name][0]=Array.from(headers[name]);
 const request=(path,body={})=>ctx.doPost({parameter:{path},postData:{contents:JSON.stringify(body)}});
 function login(regNo='STUDENT01',email='student@example.test'){assert.equal(request('requestCode',{regNo,email}).ok,true);const code=mail.at(-1)[2].match(/code is ([A-F0-9]{8})/)[1];const res=request('verifyCode',{regNo,email,code});assert.equal(res.ok,true);return {token:res.student.studentKey,code};}
 const lecturer=()=>request('lecturerLogin',{password:'fresh-test-password'}).token;
 return {database,request,login,lecturer,mail,ctx};
}
const missions={contact:'Sample Student | student@example.test',objective:'Professional career objective text',education:'Diploma qualification details here',projects:'Technical project with demonstrated results',work:'Work history and relevant experience',activities:'Leadership roles and volunteering',skills:'Excel Python SQL Java CAD Linux Git',references:'Alice | Lecturer | Example College | alice@example.test\nBob | Supervisor | Example Workplace | bob@example.test'};
const evidence={jobTitle:'Junior Analyst',company:'Example Company',jobAdUrl:'https://example.test/job',jobRequirements:'Spreadsheet reporting and data analysis',oldResumeUrl:'https://drive.google.com/file/d/sample/view',certificatesUrl:'https://drive.google.com/drive/folders/sample'};
const valid={evidenceJson:JSON.stringify(evidence),templateId:'classic',photoUrl:'data:image/jpeg;base64,AAAA',missionsJson:JSON.stringify(missions),keywordsJson:JSON.stringify(['Excel','Python','SQL','Java','CAD','Linux','Git'].map(text=>({text,category:'Skills/Tools'})))};
test('legacy login and credential routes fail closed',()=>{const {request}=setup();assert.equal(request('login',{regNo:'STUDENT01',email:'student@example.test'}).ok,false);assert.equal(request('listSubmissions',{lecturerKey:'OLDKEY'}).ok,false);assert.equal(request('verifySession',{token:'OLDKEY'}).ok,false);});
test('only preauthorized regNo/email receives code; wrong code and replay denied',()=>{const {request,mail,login}=setup();request('requestCode',{regNo:'STUDENT01',email:'wrong@example.test'});assert.equal(mail.length,0);const {code}=login();assert.equal(request('verifyCode',{regNo:'STUDENT01',email:'student@example.test',code}).ok,false);assert.equal(request('verifyCode',{regNo:'STUDENT01',email:'student@example.test',code:'00000000'}).ok,false);});
test('role separation, logout, token-bound writes',()=>{const {request,login,lecturer,database}=setup();const {token}=login();assert.equal(request('listSubmissions',{token}).ok,false);assert.equal(request('saveDraft',{token:lecturer(),draft:valid}).ok,false);assert.equal(request('saveDraft',{token,regNo:'STUDENT02',draft:valid}).ok,true);assert.equal(database.Drafts[1][0],'STUDENT01');request('logout',{token});assert.equal(request('loadDraft',{token}).ok,false);});
test('feedback preserved; stale status ignored; legacy mission names normalized',()=>{const {request,login,database}=setup();database.Drafts.push(['STUDENT01','classic','','job ad','[]','{}','refs','{}','{}','rejected','[{"message":"Keep feedback"}]']);const {token}=login();const draft={...valid,status:'approved',lecturerFeedbackJson:'[]',missionsJson:JSON.stringify({profile:'Old objective',experience:'Old work'})};assert.equal(request('saveDraft',{token,draft}).ok,true);assert.equal(database.Drafts[1][9],'revising');assert.equal(database.Drafts[1][10],'[{"message":"Keep feedback"}]');assert.equal(database.Drafts[1][3],'job ad');assert.equal(JSON.parse(database.Drafts[1][5]).objective,'Old objective');});
test('empty submissions denied; computed score; pending and approved immutable',()=>{const {request,login,lecturer,database}=setup();const {token}=login();assert.equal(request('submit',{token,draft:{...valid,missionsJson:'{}',atsLiveJson:'{"score":100}'}}).ok,false);const submitted=request('submit',{token,draft:{...valid,atsLiveJson:'{"score":1}'}});assert.equal(submitted.score,100);assert.equal(request('saveDraft',{token,draft:valid}).ok,false);assert.equal(request('submit',{token,draft:valid}).ok,false);const staff=lecturer();assert.equal(request('review',{token:staff,regNo:'STUDENT02',submissionId:submitted.submissionId,decision:'approved',lecturerFeedbackJson:'[]'}).ok,false);assert.equal(request('review',{token:staff,regNo:'STUDENT01',submissionId:submitted.submissionId,decision:'invalid',lecturerFeedbackJson:'[]'}).ok,false);assert.equal(request('review',{token:staff,regNo:'STUDENT01',submissionId:submitted.submissionId,decision:'approved',lecturerFeedbackJson:'[]'}).ok,true);assert.equal(request('saveDraft',{token,draft:valid}).ok,false);assert.equal(request('verifySession',{token,purpose:'ai'}).ok,false);database.Drafts[1][5]='{}';assert.equal(JSON.parse(request('loadDraft',{token}).draft.missionsJson).objective,missions.objective);assert.equal(request('review',{token:staff,regNo:'STUDENT01',submissionId:submitted.submissionId,decision:'rejected',lecturerFeedbackJson:'[]'}).ok,false);const board=request('leaderboard',{scoreVersion:'1.3'}).leaderboard;assert.equal(board.length,1);assert.equal(board[0].heroName,'Anonymous Hero 1');assert.ok(!JSON.stringify(board).includes('STUDENT01'));});
test('AI quotas checked and only editable student sessions allowed',()=>{const {request,login}=setup();const {token}=login();for(let i=0;i<30;i++)assert.equal(request('verifySession',{token,purpose:'ai'}).ok,true);assert.equal(request('verifySession',{token,purpose:'ai'}).ok,false);});
test('rejected drafts retain feedback through revision; older submission cannot be reviewed',()=>{const {request,login,lecturer,database}=setup();const {token}=login();const staff=lecturer();const first=request('submit',{token,draft:valid});const fb=JSON.stringify([{missionId:'objective',code:'PROFILE_TOO_WEAK',severity:'must',message:'Improve focus'}]);assert.equal(request('review',{token:staff,regNo:'STUDENT01',submissionId:first.submissionId,decision:'rejected',lecturerFeedbackJson:fb}).ok,true);assert.equal(request('saveDraft',{token,draft:valid}).ok,true);assert.equal(database.Drafts[1][10],fb);const second=request('submit',{token,draft:valid});assert.equal(second.ok,true);assert.equal(request('review',{token:staff,regNo:'STUDENT01',submissionId:first.submissionId,decision:'approved',lecturerFeedbackJson:'[]'}).ok,false);assert.equal(database.Submissions[2][10],'pending');});

test('preflight validates headers and duplicate roster entries without sending email',()=>{
 const {ctx,database,mail}=setup();
 database.Drafts[0][0]='wrong';
 assert.equal(ctx.phase1Preflight().ok,false);
 const headers=vm.runInContext('PHASE1_HEADERS',ctx);
 for(const name of Object.keys(headers))database[name][0]=Array.from(headers[name]);
 assert.equal(ctx.phase1Preflight().ok,true);
 assert.equal(mail.length,0);
 database.Students.push([...database.Students[1]]);
 assert.equal(ctx.phase1Preflight().ok,false);
});
test('staging initialization protects the configured database',()=>{
 const {ctx,database}=setup();const before=JSON.stringify(database);
 assert.throws(()=>ctx.initializePhase1Staging(),/already configured/);
 assert.equal(JSON.stringify(database),before);
});

test('migration adds only the two evidence headers and is idempotent',()=>{
 const {database,ctx,request}=setup();
 database.Drafts[0].pop(); database.Submissions[0].pop();
 database.Drafts.push(['STUDENT01','classic','','legacy job text','[]','{}','[]','{}','{}','draft','[]','original timestamp']);
 const before=JSON.stringify(database.Drafts[1]);
 assert.equal(request('capabilities').evidenceReady,false);
 assert.equal(ctx.migratePhase12Evidence().ok,true);
 assert.equal(database.Drafts[0][12],'evidenceJson');assert.equal(database.Submissions[0][14],'evidenceJson');
 assert.equal(JSON.stringify(database.Drafts[1]),before);
 assert.equal(ctx.migratePhase12Evidence().added.length,0);
 assert.equal(request('capabilities').evidenceReady,true);
});
test('migration refuses a column conflict before writing either sheet',()=>{
 const {database,ctx}=setup(); database.Drafts[0].pop(); database.Submissions[0][14]='customData';
 const before=JSON.stringify(database);assert.throws(()=>ctx.migratePhase12Evidence(),/occupied/);assert.equal(JSON.stringify(database),before);
});
test('student evidence saves, reloads, and survives legacy frontend saves',()=>{
 const {request,login,database}=setup();const {token}=login();
 assert.equal(request('saveDraft',{token,draft:valid}).ok,true);
 const stored=JSON.parse(database.Drafts[1][12]);assert.equal(stored.jobAdUrl,evidence.jobAdUrl);
 const older={...valid};delete older.evidenceJson;
 assert.equal(request('saveDraft',{token,draft:older}).ok,true);
 assert.equal(JSON.parse(request('loadDraft',{token}).draft.evidenceJson).oldResumeUrl,evidence.oldResumeUrl);
});
test('cannot save malicious links or submit without job evidence',()=>{
 const {request,login}=setup(),{token}=login();
 for(const bad of ['javascript:alert(1)','https://drive.google.com.evil.test/file','https://drive.google.com@evil.test/file','https://drive.google.com\\@evil.test/file']){
  assert.equal(request('saveDraft',{token,draft:{...valid,evidenceJson:JSON.stringify({...evidence,oldResumeUrl:bad})}}).ok,false);
 }
 assert.equal(request('submit',{token,draft:{...valid,evidenceJson:'{}'}}).ok,false);
 assert.equal(request('saveDraft',{token,draft:{...valid,evidenceJson:JSON.stringify({...evidence,jobRequirements:'x'.repeat(10001)})}}).ok,false);
});
test('evidence snapshot is locked and lecturer-only; draft tampering cannot change submitted evidence',()=>{
 const {request,login,lecturer,database}=setup(),{token}=login(),staff=lecturer();
 const result=request('submit',{token,draft:valid});assert.equal(result.ok,true);
 assert.equal(request('saveDraft',{token,draft:valid}).ok,false);
 assert.equal(request('listSubmissions',{token}).ok,false);
 database.Drafts[1][12]=JSON.stringify({...evidence,jobTitle:'tampered'});
 assert.equal(JSON.parse(request('loadDraft',{token}).draft.evidenceJson).jobTitle,evidence.jobTitle);
 assert.equal(JSON.parse(request('listSubmissions',{token:staff}).submissions[0].evidenceJson).jobTitle,evidence.jobTitle);
 assert.ok(!JSON.stringify(request('leaderboard')).includes(evidence.jobAdUrl));
});
test('old schema cannot silently discard evidence',()=>{
 const {request,login,database}=setup(),{token}=login();database.Drafts[0].pop();
 assert.equal(request('saveDraft',{token,draft:valid}).ok,false);
 assert.equal(database.Drafts.length,1);
});
test('Phase 1.3 first resume: no work/projects/activities needed; photo, two referees and seven distinct keywords required',()=>{
 const {request,login}=setup();const {token}=login();const beginner={...valid,missionsJson:JSON.stringify({...missions,projects:'',work:'',activities:''})};
 for(const draft of [{...beginner,photoUrl:''},{...beginner,missionsJson:JSON.stringify({...missions,references:''})},{...beginner,keywordsJson:'[]'},{...beginner,keywordsJson:JSON.stringify(Array(7).fill({text:'Excel',category:'Skills/Tools'}))},{...beginner,missionsJson:JSON.stringify({...missions,references:'Alice | Lecturer | College | alice@example.test\nAlice | Lecturer | College | alice@example.test'})}])assert.equal(request('submit',{token,draft}).ok,false);
 assert.equal(request('submit',{token,draft:beginner}).score,100);
});
test('Phase 1.3 rubric bounds and versioned approval board',()=>{
 const {request,login,lecturer}=setup(),{token}=login(),staff=lecturer(),sub=request('submit',{token,draft:valid});
 const body={token:staff,regNo:'STUDENT01',submissionId:sub.submissionId,decision:'approved'};
 const item={missionId:'general',code:'RUBRIC_V13',severity:'should'};
 const scores={content:25,alignment:25,language:20,evidence:20,structure:10};
 assert.equal(request('review',{...body,lecturerFeedbackJson:JSON.stringify([{...item,message:JSON.stringify({...scores,structure:11})}])}).ok,false);
 assert.equal(request('review',{...body,lecturerFeedbackJson:JSON.stringify([{...item,message:JSON.stringify(scores)}])}).ok,true);
 assert.equal(request('leaderboard').leaderboard.length,0);
 assert.equal(request('leaderboard',{scoreVersion:'1.3'}).leaderboard.length,1);
});

test('quiz: server marks answers, keeps the best score, shows short names to students only',()=>{
 const {request,login,database}=setup();database.Students[1][1]='Nur Aisyah binti Ahmad';const {token}=login();
 const round=right=>Array.from({length:10},(_,id)=>({id,choice:id<right?id%4:(id+1)%4}));
 assert.equal(request('quizSubmit',{token,answers:round(7)}).best,70);
 assert.equal(request('quizSubmit',{token,answers:round(4)}).best,70);
 assert.equal(database.Quiz.length,2);
 assert.equal(request('quizSubmit',{token,answers:Array(10).fill({id:1,choice:1})}).ok,false);
 const board=request('quizBoard',{token});
 assert.equal(JSON.stringify(board.board),JSON.stringify([{name:'Nur Aisyah',best:70,me:true}]));
 assert.equal(board.me.rank,1);
 assert.equal(request('quizBoard',{}).ok,false);
});
