import test from 'node:test';
import assert from 'node:assert/strict';
import {createSessionRepository,decodeSession,type SessionSnapshot} from './sessionStore.ts';
import {createGame,act,legalActions,type Variant} from './engine.ts';
import {deal,play} from './blackjack.ts';
import {trickDeal,applyTrickBot} from './tricks.ts';
import {sekaDeal} from './seka.ts';
import {casinoDeal} from './casino.ts';
const saved=(kind:any,state:any):SessionSnapshot=>({version:2,sessionId:'test-session',kind,config:{startingChips:1000,carry:true,bots:3,difficulty:'master',ruleVariant:'default',botStyle:'mixed'},data:{state,bank:1000,recorded:[],bet:'20'},savedAt:'2026-11-05T00:00:00Z'});
test('all game families round-trip exact committed cards, balances and scores',()=>{
 for(const variant of ['holdem','omaha','draw','stud','horse','shortdeck'] as Variant[]){const g=createGame({variant,bots:3,difficulty:'master',startingChips:1000,carryChips:true});act(g,{type:'call'});const s=saved(variant,g),restored=decodeSession(JSON.stringify(s));assert.deepEqual(restored,JSON.parse(JSON.stringify(s)));assert.deepEqual(legalActions(restored!.data.state),legalActions(g));}
 for(const kind of ['bura','kozel','thousand','preferans'] as const){const g=trickDeal(kind,1,undefined,'master');applyTrickBot(g);const s=saved(kind,g);assert.deepEqual(decodeSession(JSON.stringify(s)),JSON.parse(JSON.stringify(s)));}
 for(const kind of ['baccarat','ochko','threecard','caribbean','paigow','stoss'] as const){const s=saved(kind,casinoDeal(kind,1000,20));assert.deepEqual(decodeSession(JSON.stringify(s)),JSON.parse(JSON.stringify(s)));}
 const seka=saved('seka',sekaDeal([1000,1000,1000]));assert.deepEqual(decodeSession(JSON.stringify(seka)),JSON.parse(JSON.stringify(seka)));
 let bj=deal(1000,20);if(!bj.finished)bj=play(bj,'stand');const s=saved('blackjack',bj);s.data.recorded=[bj.round];assert.deepEqual(decodeSession(JSON.stringify(s)),JSON.parse(JSON.stringify(s)));
});
test('queued saves and clears cannot resurrect an older hand',async()=>{
 let value:string|null=null;const storage={getItem:async()=>value,setItem:async(_key:string,raw:string)=>{await new Promise(resolve=>setTimeout(resolve,3));value=raw},removeItem:async()=>{value=null}};
 const repo=createSessionRepository(storage),g=createGame({variant:'holdem',bots:1,difficulty:'easy',startingChips:1000}),first=saved('holdem',g);
 const p=repo.save(first);act(g,{type:'call'});const latest=saved('holdem',g),q=repo.save(latest);await Promise.all([p,q]);assert.deepEqual(await repo.read(),JSON.parse(JSON.stringify(latest)));
 const pending=repo.save(latest),cleared=repo.clear();await Promise.all([pending,cleared]);assert.equal(await repo.read(),null);
});
test('corrupt, unsupported or invalid-card saves are rejected without throwing',()=>{
 assert.equal(decodeSession('{broken'),null);assert.equal(decodeSession(JSON.stringify({version:1})),null);
 const s=saved('holdem',createGame({variant:'holdem',bots:1,difficulty:'easy',startingChips:1000}));s.data.state.players[0].cards[0].rank=99;assert.equal(decodeSession(JSON.stringify(s)),null);
});
