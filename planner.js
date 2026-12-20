// Service times are minutes from midnight. A shift runs from noon to the next noon.
export function example() {
  return {
    date: '2026-12-20', from: 'Bihta Junction', to: 'IIT Patna', gate: 'Gate 1', demo: true,
    groups: [
      {id:'A', name:'Magadh Express', n:3, eta:1250, delay:0, walk:10, ramp:true},
      {id:'B', name:'Patna Local', n:3, eta:1256, delay:0, walk:10, ramp:false},
      {id:'C', name:'Shatabdi Express', n:2, eta:1274, delay:0, walk:10, ramp:false},
      {id:'D', name:'Intercity', n:2, eta:1290, delay:0, walk:10, ramp:false}
    ],
    rides: [
      {id:'1', name:'Pine', time:1270, seats:3, verified:true, ramp:true},
      {id:'2', name:'Amber', time:1290, seats:5, verified:true, ramp:false},
      {id:'3', name:'Indigo', time:1310, seats:5, verified:true, ramp:true},
      {id:'4', name:'Reserve', time:1300, seats:5, verified:false, ramp:true}
    ]
  }
}
export const policies = {
  scheduled: 'permit(principal is Group, action == Action::"Board", resource is Shuttle);',
  unconfirmed: 'forbid(principal, action, resource) when { !resource.verified };',
  access: 'forbid(principal, action, resource) when { principal.ramp && !resource.ramp };',
  late: 'forbid(principal, action, resource) when { context.ready > resource.departure };',
  tooLarge: 'forbid(principal, action, resource) when { principal.count > resource.seats };'
}
export const ready = g => g.eta + g.delay + g.walk
export function authorize(cedar,g,r) {
  const principal = {type:'Group',id:g.id}, resource = {type:'Shuttle',id:r.id}
  const result = cedar.isAuthorized({
    principal, resource, action:{type:'Action',id:'Board'}, context:{ready:ready(g)},
    policies:{staticPolicies:policies},
    entities:[
      {uid:principal,attrs:{ramp:g.ramp,count:g.n},parents:[]},
      {uid:resource,attrs:{verified:r.verified,ramp:r.ramp,seats:r.seats,departure:r.time},parents:[]}
    ]
  })
  if(result.type!=='success' || result.response.diagnostics.errors.length) throw Error('Cedar could not evaluate the boarding rules.')
  return {allow:result.response.decision==='allow',why:result.response.diagnostics.reason}
}
export function plan(cedar,{groups,rides},previous={}) {
  if(groups.length>10 || rides.length>6) throw Error('This desk supports 10 groups and 6 departures.')
  const checks=groups.map(g=>rides.map(r=>authorize(cedar,g,r)))
  const count=1<<groups.length, size=new Int32Array(count)
  for(let mask=1;mask<count;mask++) size[mask]=size[mask&(mask-1)]+groups[31-Math.clz32(mask&-mask)].n
  // A state remembers exactly which groups already have seats. All future
  // choices depend only on this mask, so retaining the cheapest prefix is exact.
  let states=new Map([[0,{cost:0,moves:0,picks:[]}]])
  for(const [j,r] of rides.entries()){
    const valid=checks.reduce((m,row,i)=>row[j].allow?m|(1<<i):m,0)
    const cost=new Int32Array(count),moves=new Int32Array(count)
    for(let m=valid;m;m=(m-1)&valid){
      for(let i=0;i<groups.length;i++) if(m&(1<<i)){
        const g=groups[i]
        cost[m]+=g.n*(r.time-ready(g))
        if(previous[g.id] && previous[g.id]!==r.id) moves[m]++
      }
    }
    const next=new Map()
    for(const [used,state] of states){
      const free=valid&~used
      for(let add=free;;add=(add-1)&free){
        if(size[add]<=r.seats){
          const key=used|add, c=state.cost+cost[add], d=state.moves+moves[add], best=next.get(key)
          if(!best || c<best.cost || (c===best.cost && d<best.moves))
            next.set(key,{cost:c,moves:d,picks:state.picks.concat(add)})
        }
        if(!add) break
      }
    }
    states=next
  }
  let winner
  for(const [mask,s] of states){
    if(!winner || size[mask]>winner.served || (size[mask]===winner.served &&
      (s.cost<winner.cost || (s.cost===winner.cost && s.moves<winner.moves))))
      winner={...s,served:size[mask]}
  }
  const match={}
  groups.forEach((g,i)=>match[g.id]=rides[winner.picks.findIndex(m=>m&(1<<i))]?.id??null)
  return {match,checks,served:winner.served,total:size[count-1],cost:winner.cost}
}

// Test one held departure at a time. The live shift stays untouched.
export function recovery(cedar,s,current) {
  if(current.served===current.total)return null
  let best=null
  for(const r of s.rides){
    if(r.verified)continue
    const rides=s.rides.map(x=>x.id===r.id?{...x,verified:true}:x)
    const alt=plan(cedar,{...s,rides},current.match)
    const gain=alt.served-current.served
    if(gain>0&&(!best||gain>best.gain||(gain===best.gain&&alt.cost<best.cost)))
      best={ride:r,gain,cost:alt.cost}
  }
  return best
}
