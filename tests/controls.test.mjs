import test from 'node:test';import assert from 'node:assert/strict';import {loadPhysicsRuntime} from '../src/physics/world.mjs';import {RaceWorld} from '../src/physics/race-world.js';import {RACE_GATES} from '../src/physics/race-course.js';import {terrainHeight} from '../src/physics/island-terrain.js';
test('three start slots align behind the line; M invokes learned recovery; sea is not a floor',async()=>{const runtime=await loadPhysicsRuntime(),world=new RaceWorld(runtime);try{const start=RACE_GATES[0],racers=world.snapshot().racers;for(const r of racers){const along=(r.x-start.x)*start.tx+(r.z-start.z)*start.tz;assert.ok(along<-.28&&along>-.36);const p=world.room.players.get(r.id);assert.ok(Math.abs(p.yaw-Math.atan2(-start.tz,start.tx))<1e-8);assert.equal(terrainHeight(r.x,r.z),0);}for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)assert.ok(Math.hypot(racers[i].x-racers[j].x,racers[i].z-racers[j].z)>=.3599);assert.equal(terrainHeight(8,5),-1.2);assert.equal(world.model.nhfield,0);assert.ok([...world.model.geom_contype].includes(16));
 for(let i=0;i<151;i++)await world.step({auto:true});await world.step({auto:true,recover:true});const slot=world.physics.slots.get('you');assert.equal(slot.recovery,'stand');assert.equal(slot.raceActorKey,'recover');assert.equal(world.snapshot().recovering,true);const elapsed=slot.recoveryTime;await world.step({auto:true,recover:true});assert.ok(slot.recoveryTime>elapsed);world.reset();assert.equal(world.snapshot().brokenCrates,0);assert.equal(world.snapshot().passed,0);assert.deepEqual(world.snapshot().racers.map(r=>[r.x,r.z]),racers.map(r=>[r.x,r.z]));}finally{world.dispose();}});

test('the first finisher starts ten seconds, even if the player has not finished',async()=>{const r=await loadPhysicsRuntime(),w=new RaceWorld(r);try{w.stage='racing';w.physics.elapsed=20;w.time=20;w.racers[1].judge.status='finished';w.racers[1].judge.finish=17;w.racers[1].judge.passed=48;w.racers[1].judge.laps=2;w.physics.step=async function(){this.elapsed+=.02;};await w.step({auto:true});assert.equal(w.snapshot().waiting,true);assert.equal(w.racers[0].judge.finish,null);assert.ok(Math.abs(w.snapshot().finishGrace-10)<1e-9);for(let i=0;i<499;i++)await w.step({auto:true});assert.equal(w.ended,false);await w.step({auto:true});assert.equal(w.stage,'complete');assert.equal(w.snapshot().standings[0].id,'orange');assert.equal(w.racers[0].judge.finish,null);}finally{w.dispose();}});

test('only a fresh tap on 1 queues the normal sprint and cooldown',async()=>{
 const w=new RaceWorld(await loadPhysicsRuntime());
 try{
  await w.step({auto:true,boost:true});
  assert.equal(w.launch,false);
  while(w.countdown>0.95)await w.step({auto:true});
  await w.step({auto:true,boost:true});
  assert.equal(w.snapshot().launch,true);
  while(w.stage==='countdown')await w.step({auto:true});
  await w.step({auto:true});
  assert.equal(w.snapshot().boost,.85);
  assert.equal(w.snapshot().boostCooldown,7);
  assert.equal(w.launch,false);
  w.reset();
  assert.equal(w.snapshot().boost,0);
 }finally{w.dispose();}
});
