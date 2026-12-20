import test from 'node:test'
import assert from 'node:assert/strict'
import cedar from '@cedar-policy/cedar-wasm/nodejs'
import {plan,example,recovery,authorize,ready} from './planner.js'

test('initial winter shift and delay',()=>{
  const s=example(),a=plan(cedar,s)
  assert.equal(a.cost,134)
  assert.deepEqual(a.match,{A:'1',B:'2',C:'2',D:'3'})
  s.groups[0].delay=25
  const b=plan(cedar,s,a.match)
  assert.equal(b.cost,119)
  assert.equal(b.served,10)
  assert.deepEqual(b.match,{A:'3',B:'1',C:'2',D:'3'})
  assert.deepEqual(b.checks[0].map(d=>d.why[0]),['late','access','scheduled','unconfirmed'])
})
test('driver loss, recommendation without mutating availability, then recovery',()=>{
  const s=example()
  s.groups[0].delay=25
  s.rides[2].verified=false
  const current=plan(cedar,s)
  assert.equal(current.served,5)
  const fix=recovery(cedar,s,current)
  assert.equal(fix.ride.name,'Reserve')
  assert.equal(fix.gain,5)
  assert.equal(s.rides[3].verified,false)
  s.rides[3].verified=true
  const after=plan(cedar,s)
  assert.equal(after.served,10)
  assert.equal(after.cost,69)
  assert.equal(recovery(cedar,s,after),null)
})
test('one minute across midnight, no group split',()=>{
  const s=example(),g={...s.groups[0],eta:1435,walk:10}
  const r={...s.rides[0],time:1445}
  assert.equal(authorize(cedar,g,r).allow,true)
  assert.equal(authorize(cedar,g,{...r,time:1444}).allow,false)
  const small={...r,seats:2}
  assert.deepEqual(authorize(cedar,g,small).why,['tooLarge'])
  assert.equal(plan(cedar,{groups:[g],rides:[small,{...small,id:'2'}]}).served,0)
})
test('empty shifts and explicit failures',()=>{
  assert.equal(plan(cedar,{groups:[],rides:[]}).total,0)
  assert.equal(plan(cedar,{groups:example().groups,rides:[]}).served,0)
  assert.throws(()=>plan({isAuthorized:()=>({type:'failure'})},example()),/Cedar/)
  assert.throws(()=>plan(cedar,{groups:Array(11),rides:[]}),/10 groups/)
})
test('tie preserves an existing assignment on an equivalent vehicle',()=>{
  const s=example(),r=s.rides[0]
  assert.equal(plan(cedar,{groups:[s.groups[0]],rides:[r,{...r,id:'2'}]},{A:'2'}).match.A,'2')
})
test('fill a full desk of ten groups',()=>{
  const s=example()
  const groups=Array.from({length:10},(_,i)=>({...s.groups[0],id:String(i),n:1}))
  const rides=Array.from({length:6},(_,i)=>({...s.rides[0],id:String(i),seats:2}))
  assert.equal(plan(cedar,{groups,rides}).served,10)
})
// Exhaust every group-to-vehicle assignment on small independent fixtures,
// including the choice to leave a group waiting. No Cedar or bitmasks here.
function oracle(groups,rides){
  let max=-1,min=Infinity
  const used=rides.map(()=>0)
  function visit(i,seated,cost){
    if(i===groups.length){
      if(seated>max||seated===max&&cost<min){max=seated;min=cost}
      return
    }
    const g=groups[i]
    visit(i+1,seated,cost)
    rides.forEach((r,j)=>{
      if(!r.verified||g.ramp&&!r.ramp||r.time<ready(g)||used[j]+g.n>r.seats)return
      used[j]+=g.n
      visit(i+1,seated+g.n,cost+g.n*(r.time-ready(g)))
      used[j]-=g.n
    })
  }
  visit(0,0,0)
  return [max,min]
}
test('100 seeded shifts match exhaustive search and respect every capacity',()=>{
  let seed=26
  function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(n*seed/2**32)}
  for(let k=0;k<100;k++){
    const s=example()
    for(const g of s.groups)Object.assign(g,{n:1+rand(5),eta:1230+rand(60),delay:rand(30),ramp:!rand(3)})
    for(const r of s.rides)Object.assign(r,{seats:1+rand(7),verified:rand(4)>0,ramp:!!rand(2)})
    const p=plan(cedar,s)
    assert.deepEqual([p.served,p.cost],oracle(s.groups,s.rides))
    s.rides.forEach((r,j)=>{
      let load=0
      s.groups.forEach((g,i)=>{if(p.match[g.id]===r.id){assert.ok(p.checks[i][j].allow);load+=g.n}})
      assert.ok(load<=r.seats)
    })
  }
})
