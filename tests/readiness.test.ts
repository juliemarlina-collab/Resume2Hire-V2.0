import test from 'node:test';import assert from 'node:assert/strict';
import {readiness,validReferees} from '../utils/readiness';
import {EMPTY_EVIDENCE} from '../utils/smartImport';
import type {ResumeData} from '../types';
const data:ResumeData={contact:'Sample Student | student@example.test',objective:'Seeking entry-level work.',education:'Diploma in Accountancy',skills:'Excel basics',work:'',projects:'',activities:'',references:'Alice | Lecturer | College | alice@example.test\nBob | Supervisor | Organisation | bob@example.test',keywords:['Excel','Reporting','Accuracy','Teamwork','Data entry','Bookkeeping','Records'].map(text=>({text,category:'Skills/Tools'})),photo:'data:image/jpeg;base64,AAAA',evidence:{...EMPTY_EVIDENCE,jobAdUrl:'https://example.test/job'}};
test('beginner ready, optional experience blank',()=>{assert.equal(readiness(data).ready,true);assert.equal(readiness(data).score,100);});
test('mandatory photo, two distinct permitted referees, seven distinct keywords',()=>{assert.equal(readiness({...data,photo:''}).ready,false);assert.equal(readiness({...data,references:'References available upon request.'}).ready,false);assert.equal(readiness({...data,keywords:Array(7).fill(data.keywords[0])}).ready,false);assert.equal(validReferees(data.references),true);});
