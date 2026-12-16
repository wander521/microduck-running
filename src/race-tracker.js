import {RACE_GATES, COURSE_LENGTH, coursePoint} from './physics/race-course.js';

const path = Array.from({length:240}, (_,i)=>coursePoint(i*COURSE_LENGTH/240));
const colors = {you:'#46bcff',orange:'#ff8763',salt:'#63e5b1'};
export function drawCircuit(canvas,race){
 const ctx=canvas.getContext('2d');
 ctx.setTransform(2,0,0,2,0,0);
 ctx.clearRect(0,0,160,90);
 const x=p=>80+p.x*13, y=p=>45+p.z*13;
 ctx.lineJoin='round';
 ctx.beginPath();
 for(const p of path)ctx.lineTo(x(p),y(p));
 ctx.closePath();
 ctx.strokeStyle='#fff7e78c';ctx.lineWidth=7;ctx.stroke();
 ctx.strokeStyle='#203746';ctx.lineWidth=3;ctx.stroke();
 const gate=RACE_GATES[race.nextGate];
 if(gate && race.finish===null){
   ctx.beginPath();
   ctx.moveTo(x(gate)-gate.tz*7,y(gate)+gate.tx*7);
   ctx.lineTo(x(gate)+gate.tz*7,y(gate)-gate.tx*7);
   ctx.strokeStyle='#ffdd68';ctx.lineWidth=4;ctx.stroke();
 }
 for(let i=race.racers.length-1;i>=0;i--){
   const p=race.racers[i];
   ctx.beginPath();ctx.arc(x(p),y(p),i?4:5,0,Math.PI*2);
   ctx.fillStyle=colors[p.id];ctx.fill();
   ctx.strokeStyle=i?'#203746':'white';ctx.lineWidth=2;ctx.stroke();
 }
}

const key='duck-running-island-best-v1';
export function readRecord(){
 try{
   const value=JSON.parse(localStorage.getItem(key));
   if(Number.isFinite(value?.time)&&value.time>0&&Array.isArray(value.splits)&&
      value.splits.length===48&&value.splits.every((v,i,a)=>Number.isFinite(v)&&v>(a[i-1]??0))&&
      value.splits.at(-1)===value.time)return value;
 }catch{ /* Private browsing may block storage. */ }
 return null;
}
export function saveRecord(race,best){
 if(!Number.isFinite(race.finish)||race.failure||race.passed!==race.targetLaps*race.gates||
    (best&&best.time<=race.finish))return best;
 const next={time:race.finish,splits:race.splits};
 try{localStorage.setItem(key,JSON.stringify(next));}catch{ /* Keep the session record. */ }
 return next;
}
