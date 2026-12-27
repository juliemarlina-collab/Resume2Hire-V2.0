import test from 'node:test';import assert from 'node:assert/strict';import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';
import Dashboard from '../components/Dashboard';import {EMPTY_EVIDENCE} from '../utils/smartImport';import {ResumeData,User} from '../types';
const data:ResumeData={contact:'Test Student',objective:'',education:'',projects:'',work:'',activities:'',skills:'',references:'',keywords:[],evidence:{...EMPTY_EVIDENCE,jobTitle:'Test Job'}};
const user:User={regNo:'TEST0001',fullName:'Test Student',heroName:'Hero',email:'test@example.test',isLoggedIn:true,status:'draft'};
test('editable vault renders link fields, AI prompt, import and workshop controls',()=>{const html=renderToStaticMarkup(<Dashboard user={user} data={data} onNavigate={()=>{}} onUpdateResume={async()=>{}}/>);for(const value of ['Test Job','Module A — Job Advertisement Analyser','My first resume','Improve my resume','Ready-to-copy AI master prompt','COPY MODULE A / MASTER PROMPT','CHECK MY RESPONSE','START BUILDING'])assert.ok(html.includes(value),value);});
test('locked vault exposes evidence read-only and hides import/save actions',()=>{const html=renderToStaticMarkup(<Dashboard user={{...user,status:'pending'}} data={data} onNavigate={()=>{}} onUpdateResume={async()=>{}}/>);assert.ok(html.includes('disabled'));assert.ok(!html.includes('IMPORT SELECTED'));assert.ok(!html.includes('SAVE VAULT'));assert.ok(html.includes('VIEW MISSION STATUS'));});
test('privacy checkpoint protects prompt and redaction example uses local WebP',()=>{const html=renderToStaticMarkup(<Dashboard user={user} data={data} onNavigate={()=>{}} onUpdateResume={async()=>{}}/>);assert.ok(html.includes('Privacy checkpoint'));assert.ok(html.includes('./examples/redaction-example.webp'));assert.match(html,/<button disabled=""[^>]*>COPY MODULE A \/ MASTER PROMPT<\/button>/);assert.ok(!html.includes('href="https://chatgpt.com/"'));});
test('job-ad data preview and explicit confirmation present, no private links are shared in AI context',()=>{
 const local={...data,evidence:{...EMPTY_EVIDENCE,jobAdUrl:'https://example.test/job/123',jobRequirements:'Data entry and Excel spreadsheets.',oldResumeUrl:'https://drive.google.com/file/d/PRIVATE/view'}};
 const html=renderToStaticMarkup(<Dashboard user={user} data={local} onNavigate={()=>{}} onUpdateResume={async()=>{}}/>);
 assert.ok(html.includes('automatically included in the AI prompt'));assert.ok(html.includes('What will be included in your AI prompt?'));assert.ok(html.includes('I checked that the job-ad details above are safe to share'));assert.ok(html.includes('Public job ad:'));assert.match(html,/<button disabled=""[^>]*>COPY MODULE A \/ MASTER PROMPT<\/button>/);
});
test('three preparation modules, optional helpers and one consolidated import',()=>{
 const d={...data,evidence:{...EMPTY_EVIDENCE,jobAdUrl:'https://example.test/job/123',certificatesUrl:'https://drive.google.com/drive/folders/example',oldResumeUrl:'https://docs.google.com/document/d/example/edit'}};
 const html=renderToStaticMarkup(<Dashboard user={user} data={d} onNavigate={()=>{}} onUpdateResume={async()=>{}}/>);
 for(const text of ['Module A — Job Advertisement Analyser','Module B — Certificate Translator &amp; Achievement Extractor','Module C — Previous Resume Translator &amp; Enhancer','COPY MODULE B PROMPT','COPY MODULE C PROMPT','COPY FINAL JSON REQUEST','Consolidated Smart Import','Redacted certificate','Redacted old resume','lecturer review only'])assert.ok(html.includes(text),text);
 assert.equal((html.match(/aria-label="AI response"/g)||[]).length,1);
 assert.match(html,/<button [^>]*disabled=""[^>]*>COPY MODULE B PROMPT<\/button>/);
});
test('no documents means optional modules are skipped, final request remains in the workflow',()=>{
 const html=renderToStaticMarkup(<Dashboard user={user} data={data} onNavigate={()=>{}} onUpdateResume={async()=>{}}/>);
 assert.ok(html.includes('No certificates?'));assert.ok(html.includes('No previous resume?'));assert.match(html,/<button [^>]*disabled=""[^>]*>COPY MODULE B PROMPT<\/button>/);assert.match(html,/<button [^>]*disabled=""[^>]*>COPY MODULE C PROMPT<\/button>/);assert.ok(html.includes('COPY FINAL JSON REQUEST'));
});
test('all copy controls are placed inside their correct visible modules, final request next to the import box',()=>{
 const html=renderToStaticMarkup(<Dashboard user={user} data={data} onNavigate={()=>{}} onUpdateResume={async()=>{}}/>);
 const a=html.slice(html.indexOf('id="module-a"'),html.indexOf('id="module-b"'));
 const b=html.slice(html.indexOf('id="module-b"'),html.indexOf('id="module-c"'));
 const c=html.slice(html.indexOf('id="module-c"'),html.indexOf('id="smart-import"'));
 const final=html.slice(html.indexOf('id="smart-import"'));
 for(const [section,button,preview] of [[a,'COPY MODULE A / MASTER PROMPT','Ready-to-copy master AI prompt'],[b,'COPY MODULE B PROMPT','MODULE B — CERTIFICATES'],[c,'COPY MODULE C PROMPT','MODULE C — PREVIOUS RESUME'],[final,'COPY FINAL JSON REQUEST','one final valid Resume2Hire JSON']]){assert.ok(section.includes(button),button);assert.ok(section.includes(preview),preview);assert.ok(section.includes('<textarea'));}
 assert.ok(html.indexOf('id="privacy-checkpoint"')<html.indexOf('id="module-a"'));assert.ok(!html.includes('Optional: AI Resume Assistant'));
 assert.equal((html.match(/aria-label="AI response"/g)||[]).length,1);
});
