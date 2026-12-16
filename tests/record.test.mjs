import test from 'node:test';
import assert from 'node:assert/strict';
import {saveRecord,readRecord} from '../src/race-tracker.js';
test('only completed races improve the stored time and splits',()=>{
 const storage=new Map();
 globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 try{
  const race={finish:96,passed:48,gates:24,targetLaps:2,splits:Array.from({length:48},(_,i)=>(i+1)*2)};
  assert.equal(readRecord(),null);
  const best=saveRecord(race,null);
  assert.deepEqual(readRecord(),best);
  for(const diff of [{finish:99},{finish:null},{finish:80,passed:47},{finish:80,failure:'invalid'}])
   assert.equal(saveRecord({...race,...diff},best),best);
  assert.deepEqual(readRecord(),best);
 }finally{delete globalThis.localStorage;}
});
