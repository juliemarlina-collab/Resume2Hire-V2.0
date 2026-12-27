import {hasContent} from '../utils/readiness';
import test from 'node:test';
import assert from 'node:assert/strict';
import {badges,funnel,nextStep,usedKeywords} from '../utils/progress';
const empty:any={contact:'',objective:'',education:'',projects:'',work:'',activities:'',skills:'',references:'',keywords:[]};
test('a first-time user has no badges and is stopped at the first stage',()=>{
  assert.equal(badges(empty).filter(b=>b.earned).length,0);
  assert.deepEqual(funnel(empty,'draft').map(s=>s.state),['stopped','waiting','waiting','waiting','waiting']);
  assert.equal(nextStep(empty),'Save your job ad in Prepare.');
});
test('keywords count whole terms only',()=>{
  const d={...empty,skills:'Excellent with C++ and data entry',keywords:['Excel','C++','Data entry'].map(text=>({text}))};
  assert.deepEqual(usedKeywords(d),{total:3,used:2});
});
test('lecturer decision drives the last stage',()=>{
  assert.equal(funnel(empty,'approved')[4].state,'passed');
  assert.equal(funnel(empty,'rejected')[4].state,'stopped');
});

test('an action word alone is not yet content',()=>{assert.equal(hasContent('• Prepared '),false);assert.equal(hasContent('• Participated in'),false);assert.equal(hasContent('• Prepared a class budget'),true);});
