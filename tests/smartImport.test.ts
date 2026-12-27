import test from 'node:test';import assert from 'node:assert/strict';
import {parseSmartImport,mergeImport,EMPTY_EVIDENCE,validHttps,hasJobEvidence,buildPrompt,mergeKeywords} from '../utils/smartImport';
import type {ResumeData} from '../types';
const base:ResumeData={contact:'Existing name',objective:'Keep existing objective',education:'',projects:'',work:'',activities:'',skills:'',references:'',keywords:[{text:'Excel',category:'Skills/Tools'}],photo:'data:image/jpeg;base64,AAAA',templateId:'classic'};
const evidence={...EMPTY_EVIDENCE,jobAdUrl:'https://example.test/job',oldResumeUrl:'https://drive.google.com/file/d/example/view',jobTitle:'Existing title'};
const fixture={jobTitle:'New title',company:'Acme',jobRequirements:['Data entry','Excel'],contact:'AI name',objective:'AI objective',education:'Diploma of Accountancy',references:'[STUDENT TO COMPLETE]',keywords:[{text:'excel',category:'Skills/Tools'},{text:'Teamwork',category:'Soft Skills'}]};
test('valid fenced JSON, missing placeholders skipped, requirements formatted',()=>{const p=parseSmartImport('\x60\x60\x60json\n'+JSON.stringify(fixture)+'\n\x60\x60\x60');assert.equal(p.missions.education,'Diploma of Accountancy');assert.equal(p.missions.references,undefined);assert.ok(p.omitted.includes('References'));assert.equal(p.jobRequirements,'Data entry\nExcel');});
test('merge preserves fields, links, photo and template unless selected; keywords deduplicated',()=>{const parsed=parseSmartImport(JSON.stringify(fixture));const result=mergeImport(base,evidence,parsed,['education'],true,true);assert.equal(result.education,fixture.education);assert.equal(result.objective,undefined);assert.equal(result.contact,undefined);assert.equal(result.photo,undefined);assert.equal(result.templateId,undefined);assert.equal(result.evidence?.jobTitle,'Existing title');assert.equal(result.evidence?.oldResumeUrl,evidence.oldResumeUrl);assert.equal(result.evidence?.company,'Acme');assert.equal(result.keywords?.length,2);});
test('reject invalid JSON, wrong types, huge fields and invalid categories',()=>{for(const x of ['no JSON','[]','{}',JSON.stringify({objective:123}),JSON.stringify({objective:'x'.repeat(6001)}),JSON.stringify({keywords:[{text:'invalid',category:'other'}]})])assert.throws(()=>parseSmartImport(x));});
test('reject unsafe evidence links, require job info',()=>{assert.equal(validHttps('javascript:alert(1)'),false);assert.equal(validHttps('https://drive.google.com@evil.test',true),false);assert.equal(validHttps('https://drive.google.com.evil.test',true),false);assert.equal(validHttps('https://drive.google.com/drive/folders/abc',true),true);assert.equal(hasJobEvidence(EMPTY_EVIDENCE),false);assert.equal(hasJobEvidence(evidence),true);});
test('prompt adapts to available documents and avoids fabricated information',()=>{assert.ok(buildPrompt(true,true).includes('existing resume'));assert.ok(!buildPrompt(false,false).includes('existing resume'));assert.ok(buildPrompt(true,true).includes('Do not invent')||buildPrompt(true,true).includes('do not invent'));});
import {buildReviewItems,mergeReviewedItems,FIX_JSON_PROMPT} from '../utils/smartImport';
const v2={jobTitle:'Accounts Assistant',company:'Sample Employer',jobRequirements:['Spreadsheet skills','Data entry'],entries:[{section:'education',text:'Diploma in Accountancy',sources:[{type:'Student answer',detail:'Current diploma'}]},{section:'activities',text:'• Completed a budgeting exercise',sources:[{type:'Certificate',detail:'Financial literacy workshop'},{type:'Student answer',detail:'Prepared a sample budget'}]}],keywords:[{text:'Data entry',category:'Responsibilities'},{text:'Spreadsheet skills',category:'Skills/Tools'}]};
test('new entry schema with prose and fenced JSON, source and field preserved',()=>{const p=parseSmartImport('Here is the JSON:\n\x60\x60\x60json\n'+JSON.stringify(v2)+'\n\x60\x60\x60\nCheck the facts.');assert.equal(p.entries.length,2);assert.equal(p.entries[1].sources.length,2);assert.equal(p.missions.education,'Diploma in Accountancy');assert.equal(p.entries[1].sources[1].type,'Student answer');});
test('reject multiple JSON objects, malformed response, invented job-ad-only claims and unknown source type',()=>{for(const x of [JSON.stringify(v2)+'\n'+JSON.stringify(v2),'Here is {"entries":[}',JSON.stringify({...v2,entries:[{section:'skills',text:'Expert in Excel',sources:[{type:'Job advertisement',detail:'Wanted Excel'}]}]}),JSON.stringify({...v2,entries:[{section:'skills',text:'Excel',sources:[{type:'Imagined',detail:'none'}]}]})])assert.throws(()=>parseSmartImport(x));});
test('each item individually selectable; only verified items are added and existing text is preserved',()=>{const p=parseSmartImport(JSON.stringify(v2));const items=buildReviewItems(p);const next=mergeReviewedItems({...base,education:'Existing education'},evidence,items,['entry-0','kw-1','req-1','company']);assert.equal(next.education,'Existing education\nDiploma in Accountancy');assert.equal(next.activities,undefined);assert.equal(next.evidence?.jobRequirements,'Data entry');assert.equal(next.evidence?.company,'Sample Employer');assert.equal(next.keywords?.length,2);assert.throws(()=>mergeReviewedItems(base,evidence,items,[]));});
test('private contact and referees are not importable and obvious IC/email strings skipped',()=>{const p=parseSmartImport(JSON.stringify({...v2,contact:'Private Name | private@example.test',references:'Private Referee | private@example.test',entries:[...v2.entries,{section:'activities',text:'IC 000000-00-0000',sources:[{type:'Certificate',detail:'test'}]}]}));assert.equal(p.missions.contact,undefined);assert.equal(p.missions.references,undefined);assert.equal(p.entries.length,2);assert.ok(!JSON.stringify(p).includes('private@example.test'));});
test('interview asks one question at a time and JSON repair preserves facts',()=>{assert.ok(buildPrompt(false,false).includes('ONE AT A TIME'));assert.ok(buildPrompt(false,false).includes('Malay or English'));assert.ok(FIX_JSON_PROMPT.includes('Do not add, invent or change'));});
import {jobPromptContext,hasPromptJobContext,shareableJobAdUrl} from '../utils/smartImport';
test('public ad URL, role, company and pasted job requirements are embedded in prompt; private evidence excluded',()=>{
 const input={...EMPTY_EVIDENCE,jobAdUrl:'https://jobs.example.test/vacancy/123?job=456',jobRequirements:'Excel and bookkeeping experience required.',jobTitle:'Accounts Assistant',company:'Example Employer',oldResumeUrl:'https://drive.google.com/file/d/PRIVATE_RESUME/view',certificatesUrl:'https://drive.google.com/drive/folders/PRIVATE_CERT'};
 const prompt=buildPrompt(true,true,jobPromptContext(input));
 for(const v of [input.jobAdUrl,input.jobRequirements,input.jobTitle,input.company,'explicitly authorise','Do not request the URL again','paste the original advertisement text'])assert.ok(prompt.includes(v),v);
 assert.ok(!prompt.includes('PRIVATE_RESUME'));assert.ok(!prompt.includes('PRIVATE_CERT'));assert.equal(hasPromptJobContext(jobPromptContext(input)),true);
});
test('text-only mode, empty inputs and unsuitable credential/private URLs',()=>{
 const input={...EMPTY_EVIDENCE,jobAdUrl:'https://jobs.example.test/vacancy/123',jobRequirements:'Real job requirements pasted.'};
 assert.equal(jobPromptContext(input,false).jobAdUrl,'');assert.equal(hasPromptJobContext(jobPromptContext(input,false)),true);
 assert.equal(hasPromptJobContext(jobPromptContext(EMPTY_EVIDENCE)),false);
 for(const url of ['https://drive.google.com/file/d/private/view','https://docs.google.com/document/d/private/edit','https://example.test/ad?token=example','https://example.test/ad?X-Amz-Signature=example','https://localhost/test','https://192.168.0.1/ad','javascript:alert(1)'])assert.equal(shareableJobAdUrl(url),'',url);
 assert.equal(shareableJobAdUrl('https://my.jobstreet.com/job/12345'),'https://my.jobstreet.com/job/12345');
});
import {MODULE_B_MESSAGE,MODULE_C_MESSAGE,FINAL_IMPORT_MESSAGE} from '../utils/smartImport';
test('master prompt sequences three modules in one chat and waits for a single final JSON request',()=>{
 const p=buildPrompt(true,true,jobPromptContext({...EMPTY_EVIDENCE,jobAdUrl:'https://example.test/job/123'}));
 assert.match(p,/MODULE A — JOB ADVERTISEMENT ANALYSER/);
 assert.match(p,/MODULE B — CERTIFICATE TRANSLATOR & ACHIEVEMENT EXTRACTOR/);
 assert.match(p,/MODULE C — PREVIOUS RESUME TRANSLATOR & ENHANCER/);
 assert.ok(p.indexOf('MODULE A —')<p.indexOf('MODULE B —')&&p.indexOf('MODULE B —')<p.indexOf('MODULE C —'));
 assert.match(p,/Do not output any JSON or final resume during individual modules/);
 assert.match(p,/explicitly request the final Resume2Hire JSON/);
 assert.match(p,/Ask about any contradictions/);
});
test('first-time student can skip both optional modules and use interview facts',()=>{
 const p=buildPrompt(false,false);
 assert.match(p,/no certificates available\. Skip this module/);
 assert.match(p,/no previous resume available\. Skip this module/);
 assert.match(p,/ONE AT A TIME/);
 assert.match(p,/verified interview answers/);
});
test('module continuation and final prompts preserve sources, no intermediate import',()=>{
 assert.match(MODULE_B_MESSAGE,/actual role\/level/);assert.match(MODULE_B_MESSAGE,/do not produce the final JSON yet/);
 assert.match(MODULE_C_MESSAGE,/duplication with Module B/);assert.match(MODULE_C_MESSAGE,/do not produce the final JSON yet/);
 assert.match(FINAL_IMPORT_MESSAGE,/one final valid Resume2Hire JSON/);assert.match(FINAL_IMPORT_MESSAGE,/source labels/);assert.match(FINAL_IMPORT_MESSAGE,/ALL genuine job-ad keywords \(at least seven\)/);
});
