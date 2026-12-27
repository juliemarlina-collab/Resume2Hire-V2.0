import test from 'node:test';
import assert from 'node:assert/strict';
import {QUESTIONS,pickRound,ROUND} from '../utils/quiz';
test('30 questions, four distinct options, right answer at id % 4',()=>{
  assert.equal(QUESTIONS.length,30);
  for(const q of QUESTIONS){assert.equal(new Set(q.options).size,4);assert.equal(q.answer,q.id%4);}
  assert.equal(QUESTIONS[1].options[1],'The job advertisement');
});
test('a round has ten different questions',()=>{assert.equal(new Set(pickRound().map(q=>q.id)).size,ROUND);});
