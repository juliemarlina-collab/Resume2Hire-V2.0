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
