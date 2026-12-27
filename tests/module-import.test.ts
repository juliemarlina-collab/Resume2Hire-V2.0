import test from 'node:test';
import assert from 'node:assert';
import {moduleItems,modulePatch,modulePrompt} from '../utils/moduleImport';
import {EMPTY_EVIDENCE} from '../utils/smartImport';
const DEFAULT_RESUME:any={contact:'',objective:'',education:'',projects:'',work:'',activities:'',skills:'',references:'',keywords:[],photo:'',templateId:'classic'};

test('Module A accepts a labelled job analysis',()=>{
  const items=moduleItems('A','Target position: Accounts Assistant\nEmployer: ABC Sdn Bhd\nResponsibilities: Prepare monthly reports\nATS keywords: Excel, teamwork');
  const patch=modulePatch('A',DEFAULT_RESUME,EMPTY_EVIDENCE,items,items.map(i=>i.id));
  assert.equal(patch.evidence?.jobTitle,'Accounts Assistant');
  assert.equal(patch.evidence?.company,'ABC Sdn Bhd');
  assert.match(patch.evidence?.jobRequirements||'',/Prepare monthly reports/);
  assert.equal(patch.keywords?.length,2);
});
test('Module B keeps only certificate entries',()=>{
  const reply=JSON.stringify({entries:[{section:'activities',text:'Excel Workshop participant',sources:[{type:'Certificate',detail:'Workshop'}]}],keywords:[]});
  assert.equal(moduleItems('B',reply).length,1);
  assert.throws(()=>moduleItems('C',reply));
  assert.match(modulePrompt('B'),/Module B/);
});

const REPLY={jobTitle:'Accounts Assistant',company:'ABC & Co_KL',jobRequirements:['Requirements: Diploma [Accounting], "good" English','Duties: file C:\\records'],keywords:[{text:'Excel',category:'Skills/Tools'},{text:'Bahasa Malaysia',category:'Skills/Tools'}],entries:[]};
const good=JSON.stringify(REPLY,null,1);
const same=(raw:string)=>assert.deepEqual(moduleItems('A',raw).map(i=>i.text),moduleItems('A',good).map(i=>i.text));
test('replies changed by the AI app while copying are still read',()=>{
  same(good.replace(/[[\]_]/g,'\\$&'));                                     // \[ \] \_ as in the reported reply
  same(good.replace(/[[\]{}_&]/g,'\\$&'));
  same('Here is your JSON:\n```json\n'+good.replace(/[[\]]/g,'\\$&')+'\n```\nDone!');
  same(good.replace(/"entries": \[\]/,'"entries": [],'));                   // extra comma
  same(good.replace(/ /g,(c,i:number)=>i%7?c:'\u00a0').replace(/\u00a0/g,' ').replace('{\n','{\u00a0\n\u200b'));
  same(modulePrompt('A')+'\n\n'+good.replace(/[[\]]/g,'\\$&'));             // request and reply together
  const plain=JSON.stringify({jobTitle:'Clerk',company:'ABC',jobRequirements:['Requirements: SPM'],keywords:[],entries:[]});
  assert.equal(moduleItems('A',plain.replace(/"/g,'\\"')).length,moduleItems('A',plain).length);
  assert.equal(moduleItems('A',plain.replace(/"(?=[A-Za-z])/g,'\u201c').replace(/"/g,'\u201d')).length,moduleItems('A',plain).length);
  assert.equal(moduleItems('A',plain.replace('Requirements: SPM','Requirements:\nSPM')).length,moduleItems('A',plain).length);
});
test('replies that are cut off or blank are still refused',()=>{
  assert.throws(()=>moduleItems('A',good.slice(0,-40)),/Copy fix prompt/);
  assert.throws(()=>moduleItems('A',modulePrompt('A')),/blank form/);
  assert.throws(()=>moduleItems('A',modulePrompt('A').replace(/[[\]]/g,'\\$&')),/blank form/);
});
