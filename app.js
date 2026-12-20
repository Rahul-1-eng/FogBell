const el=s=>document.querySelector(s)
const modal=el('#modal'),app=el('#app')
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
const hh=t=>pad(Math.floor(t/60)%24)+':'+pad(t%60)
const time=t=>hh(t)+(t>=1440?'⁺¹':'')
const parse=s=>{const [h,m]=s.split(':').map(Number);return (h<12?h+24:h)*60+m}
const day=(s,t=0)=>{let d=new Date(s+'T12:00:00');if(t>=1440)d.setDate(d.getDate()+1);return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
const shapes={
 bell:'M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4z M10 21h4 M12 3V1 M8 11q0-3 2-4',
 train:'M5 5q0-3 7-3t7 3v11q0 2-2 2H7q-2 0-2-2z M5 11h14 M8 14h1 M15 14h1 M8 18l-3 4 M16 18l3 4 M12 5v6',
 bus:'M3 6q0-3 3-3h12q3 0 3 3v12H3z M3 12h18 M6 15h2m8 0h2 M6 18v3m12-3v3M7 6h10',
 check:'M4 12l5 5L20 6', shield:'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6z M8 12l3 3 5-6',
 plus:'M4 12h16M12 4v16', x:'M5 5l14 14M5 19L19 5', arrow:'M4 12h16m-6-6 6 6-6 6',
 edit:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
 share:'M5 12H3v9h18v-9h-2M12 15V2m-5 5 5-5 5 5',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',fog:'M3 9h14a3 3 0 1 0-3-3M5 13h15M3 17h9a3 3 0 1 1-3 3M17 17h4',
 print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z',
 save:'M4 15v6h16v-6M12 3v13m-5-5 5 5 5-5',
 ramp:'M10 4a1.5 1.5 0 1 0 0-.1M10 8v5h6l4 7 2-1M10 9h6M7 10a6 6 0 1 0 8 7'
}
const icon=(k,w=18)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[k]}"/></svg>`
const btn=(a,label,cls='',name='')=>`<button type="button" data-a="${a}" class="${cls}" ${name?'title="'+safe(name)+'" aria-label="'+safe(name)+'"':''}>${label}</button>`
const group=id=>s.groups.find(g=>g.id===id),ride=id=>s.rides.find(r=>r.id===id)
const assigned=g=>ride(p.match[g.id])
const badge=id=>`<span class="badge b${id}">${id}</span>`
const ramp=x=>x.ramp?`<span class="ramp">${icon('ramp',14)} Step-free</span>`:''
const key='fogbell-desk-v2'
let s=example(),p,prior={},undo,version=1,changes=[],saved=false,toast
try{const item=JSON.parse(localStorage.getItem(key));if(item){s=item.s;version=item.version;prior=item.match||{}}}catch{}
function notify(t){let n=el('#notice');n.textContent=t;n.className='show';clearTimeout(toast);toast=setTimeout(()=>n.className='',3500)}
function update(next,msg='Plan updated',restore=false){
  let np
  try{np=plan(cedar,next,restore?undo.match:(p?.match||prior))}catch(e){notify(e.message);return}
  changes=[]
  if(p && !restore){
    undo={s:structuredClone(s),match:p.match}
    for(const g of next.groups) if(group(g.id)&&p.match[g.id]!==np.match[g.id])
      changes.push({id:g.id,from:assigned(group(g.id))?.name||'Waiting',to:next.rides.find(r=>r.id===np.match[g.id])?.name||'Waiting'})
  }else undo=null
  if(p) version++
  s=next;p=np
  try{localStorage.setItem(key,JSON.stringify({s,version,match:p.match}));saved=true}catch{saved=false}
  modal.close()
  draw()
  if(msg) notify(msg)
}
const brand=`<div class="brand"><span>${icon('bell',24)}</span>FogBell</div>`
function draw(){
 const n=p.total-p.served,fix=recovery(cedar,s,p)
 const sim=s.demo&&group('A')&&group('A').eta===1250&&group('A').name==='Magadh Express'
 app.innerHTML=`<header>${brand}<span class="local">${icon('check',15)} ${saved?'Saved on device':'Session only'}</span><nav>
 ${btn('setup','Edit shift','sub')} ${btn('reset',icon('reset'),'sub','Reset or start over')} ${btn('sheet',icon('print')+' Run sheet','dark')}</nav></header>
 <section class="hero">${scene()}<div class="intro">
 <div class="eyebrow"><b>${s.demo?'Demo shift':'Pickup shift'}</b> ${day(s.date)} &nbsp;·&nbsp; IST</div>
 <h1>${safe(s.from)} ${icon('arrow',27)} ${safe(s.to)}</h1>
 <div class="stats"><div><strong>${p.served}<small> / ${p.total}</small></strong>Riders seated</div><div><strong class="${n?'warn':''}">${n}</strong>Waiting for seats</div><div><strong>${p.served?(p.cost/p.served).toFixed(1):'—'}<small> min</small></strong>Avg. ready-to-ride wait</div></div>
 </div></section>
 <div class="strip"><div><span class="dot"></span><b>Plan #${version}</b> <span class="muted">·</span> ${n?n+' riders need another shuttle':p.total?'All groups fit':'Add a group to begin'}${undo?btn('undo','Undo','link'):''}</div>
 <div class="tools">${sim?btn('fog',icon('fog')+(group('A').delay===25?'Clear delay':'Delay A by 25 min'),'gold'):''}${btn('audit',icon('shield')+' AWS Cedar','sub')}</div></div>
 ${changes.length?`<div class="diff"><b>Send new cards</b> ${changes.map(c=>'<span class="change">'+badge(c.id)+safe(c.from)+' → '+safe(c.to)+'</span>').join('')}</div>`:''}
 ${fix?`<div class="fix"><div><b>What if ${safe(fix.ride.name)} is confirmed?</b><br> ${fix.gain} more rider${fix.gain===1?'':'s'} could board at ${time(fix.ride.time)}. Confirm with the driver first.</div>${btn('ride:'+fix.ride.id,'Review '+safe(fix.ride.name)+' '+icon('arrow'),'dark')}</div>`:''}
 <div class="columns"><section class="panel"><div class="head"><h2>${icon('train',22)}Train arrivals</h2>${btn('group',icon('plus',16)+' Group','sub')}</div>
 ${s.groups.map(g=>`<div class="row">
 <div class="mainline">${badge(g.id)}<div><b>${safe(g.name)}</b><div class="meta">${g.n} rider${g.n===1?'':'s'} ${ramp(g)}</div></div></div>
 <div class="eta"><b>${time(g.eta+g.delay)}</b>${g.delay?`<em>+${g.delay}m</em>`:''}<div class="meta">Ready ${time(ready(g))}</div></div>
 <div class="dest">${btn('card:'+g.id,(assigned(g)?safe(assigned(g).name):'Waiting')+' '+icon('share',15),assigned(g)?'pass':'gold','Pickup card for '+g.id)}</div>
 ${btn('group:'+g.id,icon('edit',16),'plain','Edit group '+g.id)}</div>`).join('')||'<p>Add a train and the number of riders travelling together.</p>'}
 <div class="foot">Select the button beside a train to share its pickup card. Times are entered manually.</div></section>
 <section class="panel"><div class="head"><h2>${icon('bus',22)}Shuttle departures</h2>${btn('ride',icon('plus',16)+' Shuttle','sub')}</div>
 ${[...s.rides].sort((a,b)=>a.time-b.time).map(r=>{
  let gs=s.groups.filter(g=>p.match[g.id]===r.id),load=gs.reduce((a,g)=>a+g.n,0)
  return `<div class="row shuttle ${r.verified?'':'hold'}"><div class="depart">${time(r.time)}</div>
  <div><b>${safe(r.name)}</b><div class="meta">${!r.verified?'Driver pending':r.ramp?ramp(r):'Standard'}</div></div>
  <div class="pills">${gs.map(g=>badge(g.id)).join('')||'<span class="muted">—</span>'}</div>
  <div class="load">${r.verified?load+' / '+r.seats:'On hold'}<div class="bar"><i style="width:${100*load/r.seats}%"></i></div></div>
  ${btn('ride:'+r.id,icon('edit',16),'plain','Edit '+r.name)}</div>`
 }).join('')||'<p>Add a shuttle after checking seats and access with its driver.</p>'}
 <div class="foot">Groups stay together. Only confirmed drivers can take riders.</div></section></div>
 <footer><span>Plan before dispatch · ${safe(s.gate)} · ⁺¹ next day</span>${btn('about','How it works & credits','link')}</footer>`
}
function openBox(title,body,cls=''){
 modal.className=cls
 modal.innerHTML=`<div class="head"><h2 id="dialogTitle">${safe(title)}</h2>${btn('close',icon('x'),'plain','Close')}</div><div class="body">${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const textField=(name,label,v,len=24,type='text')=>`<label>${label}<input required type="${type}" name="${name}" value="${safe(v)}" maxlength="${len}" ${type==='text'?'pattern=".*\\S.*"':''}></label>`
const num=(name,label,v,min=1,max=60)=>`<label>${label}<input type="number" required name="${name}" value="${v}" min="${min}" max="${max}"></label>`
const tick=(name,label,v)=>`<label class="tick"><input type="checkbox" name="${name}" ${v?'checked':''}>${label}</label>`
function edit(kind,id){
 const train=kind==='group',setup=kind==='setup',list=train?s.groups:s.rides
 if(!id&&!setup&&list.length>=(train?10:6)) return notify('Shift limit reached. Remove an entry to add another.')
 const v=(train?group(id):ride(id))||{}
 let inputs=setup?textField('from','Station',s.from)+textField('to','Destination',s.to)+textField('gate','Meeting point',s.gate,32)+textField('date','Shift date',s.date,10,'date'):
 textField('name',train?'Train or group alias':'Shuttle name',v.name||'',train?22:12)+
 (train?num('n','Riders together',v.n??1)+textField('eta','Scheduled arrival',hh(v.eta??1260),5,'time')+num('delay','Delay in minutes',v.delay??0,0,600)+num('walk','Minutes to gate',v.walk??10,0,120)+tick('ramp','Step-free boarding required',v.ramp):
 num('seats','Seats available',v.seats??4)+textField('time','Departure',hh(v.time??1290),5,'time')+tick('ramp','Step-free boarding available',v.ramp)+tick('verified','I confirmed the driver for this shift',v.verified))
 openBox(setup?'Edit pickup shift':(id?'Edit ':'Add ')+(train?'group':'shuttle')+' '+(id||''),`
 <form><div class="fields">${inputs}</div>
 <p>Use IST. Each shift runs from noon to the next noon. Enter aliases only. Check all changes before sending cards.</p><div class="error" role="alert"></div>
 <div class="actions">${id?btn('delete','Remove','danger'):''}<button class="dark">Save & replan</button></div></form>`)
 const fail=t=>el('.error').textContent=t
 el('form').onsubmit=e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.target)),next=structuredClone(s)
  for(const k in data)data[k]=data[k].trim()
  if(setup){Object.assign(next,data);update(next);return}
  const pool=next[kind+'s'],uid=id||[...(train?'ABCDEFGHIJ':'123456')].find(c=>!pool.some(x=>x.id===c))
  if(!data.name||pool.some(x=>x.id!==id&&x.name.toLowerCase()===data.name.toLowerCase()))return fail('Choose a unique, non-empty name.')
  const item={id:uid,name:data.name,ramp:!!data.ramp}
  if(train){
   Object.assign(item,{eta:parse(data.eta),delay:+data.delay,walk:+data.walk,n:+data.n})
   if(ready(item)>=2160)return fail('Ready time falls outside this shift.')
  }else Object.assign(item,{time:parse(data.time),seats:+data.seats,verified:!!data.verified})
  if(id)pool[pool.findIndex(x=>x.id===id)]=item
  else pool.push(item)
  update(next)
 }
 if(id)el('[data-a=delete]').onclick=()=>{const next=structuredClone(s);next[kind+'s']=list.filter(x=>x.id!==id);update(next,'Removed. Check the new assignments.')}
}
const reasons={late:'Group arrives too late',access:'No step-free boarding',unconfirmed:'Driver not confirmed',tooLarge:'Too few seats',scheduled:'Eligible'}
function audit(id){
 const g=group(id)||s.groups[0]
 if(!g)return openBox('AWS Cedar','Add a group to check eligibility.')
 const row=p.checks[s.groups.indexOf(g)]
 const result=assigned(g)
 openBox('Boarding decisions',`
 <div class="engine">${icon('shield',22)} AWS open source · Cedar ${safe(cedar.getCedarVersion())} · WebAssembly</div>
 <div class="tabs">${s.groups.map(x=>btn('audit:'+x.id,'Group '+x.id,x.id===g.id?'dark':'sub')).join('')}</div>
 <h3>${safe(g.name)} ${ramp(g)}</h3>
 <p>${g.n} riders · ${time(g.eta+g.delay)} arrival + ${g.walk} min to gate = <b>ready at ${time(ready(g))}</b></p>
 ${s.rides.map((r,j)=>[r,row[j]]).sort(([a],[b])=>a.time-b.time).map(([r,c])=>`<div class="decision">
 <b>${time(r.time)} &nbsp; ${safe(r.name)}</b><strong class="${c.allow?'yes':'no'}">${c.allow?'Allow':'Deny'}</strong>
 <span>${c.why.map(k=>reasons[k]).join(' · ')}${result===r?' · Selected':''}</span></div>`).join('')}
 <p>${result?'The planner chose '+safe(result.name)+' for this group.':row.some(c=>c.allow)?'Eligible shuttles have competing demand. Add seats or another trip.':'No eligible shuttle. Add a compatible departure.'} Cedar checks each pairing locally. The planner then seats as many riders as possible and minimises total waiting time.</p>
 <details><summary>View running Cedar policies</summary><pre>${safe(Object.values(policies).join('\n\n'))}</pre></details>`,'wide')
}
let message=''
function card(id,hi=false){
 const g=group(id),r=assigned(g),wait=r?r.time-ready(g):0
 const lines=[(s.demo?(hi?'उदाहरण · ':'DEMO · '):'')+'FogBell #'+version+' · '+(hi?'समूह ':'Group ')+id+' · '+g.n+(hi?' यात्री':' riders'),
 s.from+' → '+s.to,day(s.date,r?.time??ready(g))+' · IST']
 if(r)lines.push((hi?'शटल':'Shuttle')+' · '+r.name+' · '+hh(r.time), (hi?'मिलने की जगह':'Meet at')+' · '+s.gate,
 (hi?'प्रतीक्षालय से निकलें':'Leave waiting hall')+' · '+hh(r.time-g.walk)+(r.time-g.walk<1440&&r.time>=1440?' ('+day(s.date)+')':''),
 hi?'निकलने से पहले स्वयंसेवक से इस योजना की पुष्टि करें।':'Confirm this plan with the volunteer before leaving.')
 else lines.push(hi?'अभी सीट नहीं मिली। प्रतीक्षालय में रहें और स्वयंसेवक से बात करें।':'No seat assigned. Stay in the waiting hall and contact the volunteer.')
 message=lines.join('\n')
 const qr=qrcode(0,'M')
 qr.addData(message)
 qr.make()
 openBox('Pickup card',`
 <div class="tabs">${btn('card:'+id,'English',hi?'sub':'dark')}${btn('hindi:'+id,'हिन्दी',hi?'dark':'sub')}</div>
 <div class="cardgrid"><div class="ticket" lang="${hi?'hi':'en'}">
 <div>${safe(lines[0])}</div><h3>${safe(lines[1])}</h3>${safe(lines[2])}
 <hr><strong>${safe(lines[3])}</strong>${lines.slice(4).map(x=>'<div>'+safe(x)+'</div>').join('')}</div>
 <div class="qr">${qr.createSvgTag({cellSize:5,margin:20,scalable:true})}<b>Scan offline</b><small>Text only · No link</small></div></div>
 <p>${r?'With a '+g.walk+' min walk, the group can spend up to '+wait+' extra min inside. ':''}Resend after changes.</p>
 <div class="actions">${btn('file','Save text','sub')}${btn('copy',icon('share')+' Copy message','dark')}</div><div id="feedback" role="status"></div>`,'cardbox')
}
function sheet(){
 openBox('Driver run sheet · #'+version,`<h3>${s.demo?'DEMO · ':''}${safe(s.from)} → ${safe(s.to)}</h3><p>${safe(s.gate)} · ${day(s.date)} · IST · ⁺¹ next day</p>
 ${[...s.rides].sort((a,b)=>a.time-b.time).map(r=>{
 const gs=s.groups.filter(g=>assigned(g)===r)
 return `<div class="sheet"><b>${time(r.time)} · ${safe(r.name)} · ${r.verified?gs.reduce((a,x)=>a+x.n,0)+' / '+r.seats+' seats':'HOLD'}</b>
 <p>${gs.map(g=>'□ Group '+g.id+' × '+g.n+(g.ramp?' · Step-free':'')).join('<br>')||'No riders assigned'}</p></div>`}).join('')}
 <p>Waiting for seats · ${s.groups.filter(g=>!assigned(g)).map(g=>g.id+' × '+g.n).join(', ')||'None'}</p>
 <div class="actions">${btn('print',icon('print')+' Print / PDF','dark')}</div>`,'wide')
}
function blank(){
 const now=new Date(Date.now()+330*60000)
 if(now.getUTCHours()<12)now.setUTCDate(now.getUTCDate()-1)
 update({...example(),date:now.toISOString().slice(0,10),demo:false,groups:[],rides:[]},'New shift started')
 edit('setup')
}
function help(){
 openBox('How FogBell works',`<h3>One volunteer, one planning device</h3>
 <p>Start a blank shift from the reset button. Use group aliases, train times and the walk from the waiting hall to the gate. Add shuttles and check each driver yourself. The Bihta example is fictional.</p>
 <p>Use this before dispatch. Remove departed trips and boarded groups before recalculating. Confirm the latest plan number with each group. Cards are shareable text, with no background tracking or automatic alerts.</p>
 <p>AWS open-source Cedar rejects invalid group and shuttle pairs. An exact subset planner maximises seated riders, then minimises rider-minutes after the walk, then group changes between assigned shuttles. Limits are 10 groups and 6 shuttles.</p>
 <p>Times use IST. Wait is measured from group readiness to departure, averaged over seated riders. It is a planning estimate. Driver status and step-free access are volunteer inputs.</p>
 <p>Data stays in this browser. Use one tab. A blank shift replaces the saved plan.</p>
 <details><summary>Open-source credits</summary><pre>${safe(el('#credits').content.textContent)}</pre></details>`)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]')
 if(!b){if(e.target===modal){const box=modal.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close()}return}
 const [a,id]=b.dataset.a.split(':')
 switch(a){
  case 'setup':case 'ride':case 'group':edit(a,id);break
  case 'undo':if(undo)update(undo.s,'Previous plan restored',true);break
  case 'fog':{let next=structuredClone(s),g=next.groups.find(x=>x.id==='A');g.delay=g.delay===25?0:25;update(next,'',false);break}
  case 'audit':audit(id);break
  case 'card':case 'hindi':card(id,a==='hindi');break
  case 'sheet':sheet();break
  case 'print':window.print();break
  case 'copy':try{await navigator.clipboard.writeText(message);el('#feedback').textContent='Copied. Send to this group only.'}catch{el('#feedback').innerHTML='<textarea readonly>'+safe(message)+'</textarea>';el('textarea').select()}break
  case 'file':{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([message],{type:'text/plain;charset=utf-8'}));link.download='FogBell-'+version+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);break}
  case 'about':help();break
  case 'reset':openBox('Start over',`<p>Replace this shift with the sample data or an empty board. Save a run sheet first if you need a record.</p><div class="actions">${btn('demo','Load demo','sub')}${btn('blank','Start blank shift','dark')}</div>`);break
  case 'demo':update(example(),'Demo loaded');break
  case 'blank':blank();break
  case 'close':modal.close()
 }
})
update(s,'')
