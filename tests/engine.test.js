import test from 'node:test';import assert from 'node:assert/strict';
import {demo,analyze,simulate,compare,emi,answer,utilization,respond} from '../server/engine.js';
test('combined credit usage is weighted by limits',()=>assert.equal(utilization(demo.cards).percent,60));
test('simulation reduces card and combined balances without changing original',()=>{const x=simulate(demo,'c1',10000);assert.equal(x.before.percent,60);assert.equal(x.after.percent,47.5);assert.equal(x.cardBalance,30000);assert.equal(demo.cards[0].balance,40000)});
test('invalid repayment rejected',()=>assert.throws(()=>simulate(demo,'c1',41000)));
test('priority starts with overdue payment',()=>assert.equal(analyze(demo).actions[0].id,'overdue'));
test('paid tracker entry removes overdue alert but keeps bureau history',()=>{const p=structuredClone(demo);p.payments[0].paid=true;assert.equal(analyze(p).overdue.length,0);assert.equal(p.latePayments,1)});
test('goal changes goal action',()=>{const p=structuredClone(demo);p.goal='home';assert.equal(analyze(p).actions.find(x=>x.id==='goal').title,'Prepare for a home loan')});
test('EMI uses amortization and handles zero rate',()=>{assert.equal(Math.round(emi(5000000,9,240)),44986);assert.equal(emi(12000,0,12),1000);assert.ok(compare(5000000,9,8,240).totalDifference>0)});
test('assistant grounded in profile',()=>assert.match(answer(demo,'What is my credit usage?'),/60%/));
test('empty card list has unknown usage',()=>assert.equal(utilization([]).percent,null));
test('interest-rate question explains both rates',()=>{const s=answer(demo,'How do loan rates affect me?');assert.match(s,/9% annual/);assert.match(s,/13% annual/);});

test('shared API changes goal and supplies matching action',()=>{const r=respond(demo,'goal',{goal:'home'});assert.equal(r.payload.profile.goal,'home');assert.equal(r.payload.analysis.actions[1].title,'Prepare for a home loan');assert.match(r.payload.goalDescriptions.home,/home loan/);assert.equal(demo.goal,'rate')});
test('shared API chat gives next payment',()=>assert.match(respond(demo,'chat',{question:'When is my next payment?'}).payload.answer,/37,788/));
