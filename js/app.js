const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const today=()=>new Date().toISOString().slice(0,10);
/* ---------- data (in-memory, no database) ---------- */
const STATUSES=['Active','In Training','Inactive','On Leave','Top Performer'];
const LEVELS=['Platinum','Gold','Silver','Bronze','Rising Star'];
const ICON={Platinum:'⭐',Gold:'🥇',Silver:'🥈',Bronze:'🥉','Rising Star':'📈'};
const RATES={'First Year Commission':.20,'Renewal Commission':.05,'Bonus Commission':.08,'Team Commission':.03,'Performance Bonus':.10};
const PROGRAMS=[{id:1,name:'IRDAI Pre-Recruitment Certification',hrs:50},{id:2,name:'Life Insurance Fundamentals',hrs:20},{id:3,name:'Health & General Insurance',hrs:16},{id:4,name:'Advanced Sales & Objection Handling',hrs:12},{id:5,name:'Team Leadership',hrs:10}];
const INCENTIVES=[{id:1,name:'Gold Circle Trip',min:100,reward:'Goa 3-night getaway'},{id:2,name:'Quarterly Booster',min:80,reward:'₹10,000 cash reward'},{id:3,name:'Platinum Club',min:120,reward:'Gold coin + recognition dinner'}];
const seed=[['Priya Raman','Chennai',1.35],['Arjun Mehta','Mumbai',1.1],['Kavya Nair','Kochi',1.25],['Rohit Sharma','Delhi',.7],['Ananya Iyer','Bengaluru',.45],['Vikram Singh','Jaipur',.9],['Meera Pillai','Coimbatore',.3],['Sanjay Kumar','Hyderabad',1.5],['Divya Menon','Chennai',.85],['Imran Khan','Pune',.2],['Lakshmi Devi','Madurai',.5],['Karthik Subramanian','Chennai',1.0]];
const st0=['Active','Active','Top Performer','Active','In Training','Active','On Leave','Top Performer','Active','Inactive','In Training','Active'];
let agents=seed.map((s,i)=>{const target=400000+(i%4)*150000,achieved=Math.round(target*s[2]);
 return{id:i+1,name:s[0],city:s[1],email:s[0].split(' ')[0].toLowerCase()+'@agentpro.in',phone:'98'+(40000000+i*1234567).toString().slice(0,8),license:'IRDAI-'+(20400+i*37),exp:i%6,status:st0[i],joined:`202${3+i%3}-0${1+i%9}-1${i%9}`,target,achieved,policies:Math.max(2,Math.round(achieved/32000)),trained:PROGRAMS.slice(0,(i%5)+1).map(p=>p.id)}});
let commissions=[];let cid=1;
agents.forEach(a=>{commissions.push({id:cid++,agent:a.id,type:'First Year Commission',base:a.achieved*.7,date:'2026-09-30',paid:true});
 commissions.push({id:cid++,agent:a.id,type:'Renewal Commission',base:a.achieved*.3,date:'2026-10-31',paid:a.id%3!==0});
 if(a.achieved>=a.target)commissions.push({id:cid++,agent:a.id,type:'Performance Bonus',base:a.achieved*.2,date:'2026-11-15',paid:a.id%2===0})});
let users=[{email:'admin@agentpro.in',pass:'admin123',name:'Admin'}];let me=null;
const pct=a=>Math.round(a.achieved/a.target*100);
const level=a=>{const p=pct(a);return p>=120?'Platinum':p>=100?'Gold':p>=80?'Silver':p>=60?'Bronze':'Rising Star'};
const amt=c=>c.base*RATES[c.type];
const A=id=>agents.find(a=>a.id==id);
const pillS=s=>`<span class="pill ${s==='Active'||s==='Top Performer'?'g':s==='Inactive'?'r':''}">${esc(s)}</span>`;
const lv=a=>`<span class="pill">${ICON[level(a)]} ${level(a)}</span>`;
const bar=p=>`<div class="bar"><i style="width:${Math.min(100,p)}%"></i></div>`;
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;t.setAttribute('role','status');document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}
/* ---------- views ---------- */
const V={};
V.dashboard=()=>{
 const tot=commissions.reduce((s,c)=>s+amt(c),0),pend=commissions.filter(c=>!c.paid).reduce((s,c)=>s+amt(c),0);
 const by=Object.keys(RATES).map(t=>[t,commissions.filter(c=>c.type===t).reduce((s,c)=>s+amt(c),0)]);const mx=Math.max(...by.map(b=>b[1]))||1;
 const top=[...agents].sort((a,b)=>b.achieved-a.achieved).slice(0,5);
 return`<div class="top"><div><h1>Good to see you, ${esc(me.name)}</h1><p class="sub">Here’s how your agency is performing.</p></div><a class="btn" href="#register">Register agent</a></div>
 <div class="grid"><div class="stat"><small>Total agents</small><strong>${agents.length}</strong></div><div class="stat"><small>Active or top performers</small><strong>${agents.filter(a=>a.status==='Active'||a.status==='Top Performer').length}</strong></div><div class="stat"><small>Premium written</small><strong>${inr(agents.reduce((s,a)=>s+a.achieved,0))}</strong></div><div class="stat"><small>Commission earned</small><strong>${inr(tot)}</strong></div><div class="stat"><small>Commission pending</small><strong>${inr(pend)}</strong></div></div>
 <div class="two"><div class="card"><h2>Leaderboard</h2>${top.map((a,i)=>`<div class="lb"><span class="rank">${i+1}</span><div><a href="#agent-${a.id}"><b>${esc(a.name)}</b></a><br><small>${esc(a.city)} · ${pct(a)}% of target</small></div>${lv(a)}</div>`).join('')}</div>
 <div class="card"><h2>Commission by type</h2>${by.map(b=>`<div class="row"><span>${b[0].replace(' Commission','')}</span>${bar(b[1]/mx*100)}<b style="font-size:13px">${inr(b[1])}</b></div>`).join('')}
 <h2 style="margin-top:20px">Agents by level</h2>${LEVELS.map(l=>`<div class="row"><span>${ICON[l]} ${l}</span>${bar(agents.filter(a=>level(a)===l).length/agents.length*100)}<b>${agents.filter(a=>level(a)===l).length}</b></div>`).join('')}</div></div>`};
V.register=()=>`<h1>Register agent</h1><p class="sub">Onboard a new agent with personal, contact and professional details.</p>
 <div class="card"><form id="rf"><div class="fg"><label>Full name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>Phone<input name="phone" pattern="[0-9]{10}" title="10-digit mobile number" required></label><label>City<input name="city" required></label><label>IRDAI licence number<input name="license" required></label><label>Years of experience<input name="exp" type="number" min="0" max="50" value="0" required></label><label>Monthly sales target (₹)<input name="target" type="number" min="10000" value="400000" required></label><label>Starting status<select name="status">${STATUSES.map(s=>`<option ${s==='In Training'?'selected':''}>${s}</option>`).join('')}</select></label></div><button>Register agent</button></form></div>`;
V.agents=()=>`<div class="top"><div><h1>Agents</h1><p class="sub">Search and filter every agent in the agency.</p></div><a class="btn" href="#register">Register agent</a></div>
 <div class="card"><div class="filters"><input id="q" placeholder="Search by name, email or city" aria-label="Search agents"><select id="fs" aria-label="Status"><option value="">All statuses</option>${STATUSES.map(s=>`<option>${s}</option>`).join('')}</select><select id="fl" aria-label="Level"><option value="">All levels</option>${LEVELS.map(s=>`<option>${s}</option>`).join('')}</select><select id="fc" aria-label="City"><option value="">All cities</option>${[...new Set(agents.map(a=>a.city))].sort().map(s=>`<option>${esc(s)}</option>`).join('')}</select></div><div class="tw"><table><thead><tr><th>Agent<th>City<th>Status<th>Level<th>Target achieved<th>Policies</thead><tbody id="ab"></tbody></table></div></div>`;
V.agentsInit=()=>{const f=()=>{const q=$('#q').value.toLowerCase(),s=$('#fs').value,l=$('#fl').value,c=$('#fc').value;
 const r=agents.filter(a=>(!q||(a.name+a.email+a.city).toLowerCase().includes(q))&&(!s||a.status===s)&&(!l||level(a)===l)&&(!c||a.city===c));
 $('#ab').innerHTML=r.map(a=>`<tr><td><a href="#agent-${a.id}"><b>${esc(a.name)}</b></a><br><small>${esc(a.email)}</small><td>${esc(a.city)}<td>${pillS(a.status)}<td>${lv(a)}<td>${bar(pct(a))}<small>${pct(a)}%</small><td>${a.policies}`).join('')||'<tr><td colspan="6">No agents match. Clear a filter to see everyone.'};
 ['#q','#fs','#fl','#fc'].forEach(s=>$(s).addEventListener('input',f));f()};
V.agent=id=>{const a=A(id);if(!a)return'<h1>Agent not found</h1><a href="#agents">Back to agents</a>';
 const cs=commissions.filter(c=>c.agent==a.id);
 return`<a href="#agents">← All agents</a><div class="top"><div><h1>${esc(a.name)}</h1><p class="sub">${esc(a.city)} · ${esc(a.license)} · joined ${a.joined}</p></div><div>${pillS(a.status)} ${lv(a)}</div></div>
 <div class="grid"><div class="stat"><small>Policies sold</small><strong>${a.policies}</strong></div><div class="stat"><small>Premium written</small><strong>${inr(a.achieved)}</strong></div><div class="stat"><small>Target achieved</small><strong>${pct(a)}%</strong></div><div class="stat"><small>Commission earned</small><strong>${inr(cs.reduce((s,c)=>s+amt(c),0))}</strong></div></div>
 <div class="two"><div class="card"><h2>Profile</h2><p>Email: ${esc(a.email)}<br>Phone: ${esc(a.phone)}<br>Experience: ${a.exp} years<br>Monthly target: ${inr(a.target)}</p><label>Status<select id="stsel">${STATUSES.map(s=>`<option ${s===a.status?'selected':''}>${s}</option>`).join('')}</select></label><button data-act="status" data-id="${a.id}">Save status</button> <button class="alt" data-act="del" data-id="${a.id}">Remove agent</button></div>
 <div class="card"><h2>Training</h2>${PROGRAMS.map(p=>`<p style="margin:6px 0">${a.trained.includes(p.id)?'✅':'⬜'} ${p.name}</p>`).join('')}</div></div>
 <div class="card"><h2>Commission history</h2><div class="tw"><table><thead><tr><th>Date<th>Type<th>Amount<th>Status</thead><tbody>${cs.map(c=>`<tr><td>${c.date}<td>${c.type}<td>${inr(amt(c))}<td>${c.paid?'<span class="pill g">Paid</span>':'<span class="pill">Pending</span>'}`).join('')}</tbody></table></div></div>`};
V.commission=()=>{const tot=commissions.reduce((s,c)=>s+amt(c),0),pend=commissions.filter(c=>!c.paid).reduce((s,c)=>s+amt(c),0);
 return`<h1>Commissions</h1><p class="sub">Calculate commissions and track payments.</p>
 <div class="grid"><div class="stat"><small>Total commission</small><strong>${inr(tot)}</strong></div><div class="stat"><small>Paid out</small><strong>${inr(tot-pend)}</strong></div><div class="stat"><small>Pending</small><strong>${inr(pend)}</strong></div></div>
 <div class="card"><h2>Calculate commission</h2><form id="cf"><div class="fg"><label>Agent<select name="agent">${agents.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label><label>Commission type<select name="type" id="ct">${Object.keys(RATES).map(t=>`<option>${t}</option>`).join('')}</select></label><label>Premium (₹)<input name="base" id="cb" type="number" min="1" required></label></div><p id="cp" class="sub">Enter a premium to preview the commission.</p><button>Add commission</button></form></div>
 <div class="card"><h2>Payment history</h2><div class="tw"><table><thead><tr><th>Date<th>Agent<th>Type<th>Rate<th>Amount<th>Status</thead><tbody>${[...commissions].reverse().map(c=>`<tr><td>${c.date}<td>${esc(A(c.agent).name)}<td>${c.type}<td>${RATES[c.type]*100}%<td>${inr(amt(c))}<td>${c.paid?'<span class="pill g">Paid</span>':`<button class="sm" data-act="pay" data-id="${c.id}">Mark paid</button>`}`).join('')}</tbody></table></div></div>`};
V.performance=()=>`<h1>Performance</h1><p class="sub">Sales targets and achievement status by agent.</p><div class="card"><div class="tw"><table><thead><tr><th>Agent<th>Target<th>Achieved<th>Progress<th>Level<th>Status</thead><tbody>${[...agents].sort((a,b)=>pct(b)-pct(a)).map(a=>`<tr><td><a href="#agent-${a.id}">${esc(a.name)}</a><td>${inr(a.target)}<td>${inr(a.achieved)}<td>${bar(pct(a))}<small>${pct(a)}%</small><td>${lv(a)}<td>${pct(a)>=100?'<span class="pill g">Target met</span>':'<span class="pill">In progress</span>'}`).join('')}</tbody></table></div></div>`;
V.training=()=>`<h1>Training</h1><p class="sub">Programs, certifications and agent development.</p>
 <div class="card"><h2>Record a completed program</h2><form id="tf"><div class="fg"><label>Agent<select name="agent">${agents.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label><label>Program<select name="prog">${PROGRAMS.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select></label></div><button>Mark completed</button></form></div>
 <div class="card"><h2>Programs</h2><div class="tw"><table><thead><tr><th>Program<th>Hours<th>Completed by</thead><tbody>${PROGRAMS.map(p=>{const n=agents.filter(a=>a.trained.includes(p.id)).length;return`<tr><td>${p.name}<td>${p.hrs}<td>${bar(n/agents.length*100)}<small>${n} of ${agents.length} agents</small>`}).join('')}</tbody></table></div></div>`;
V.incentives=()=>`<h1>Incentives and rewards</h1><p class="sub">Agents qualify automatically from their target achievement.</p>
 <div class="two">${INCENTIVES.map(i=>{const q=agents.filter(a=>pct(a)>=i.min);return`<div class="card"><h2>${esc(i.name)}</h2><p>Reward: <b>${esc(i.reward)}</b><br>Qualifies at ${i.min}% of target</p><p class="sub">${q.length?q.map(a=>esc(a.name)).join(', '):'No agent qualifies yet.'}</p></div>`}).join('')}</div>
 <div class="card"><h2>Add incentive program</h2><form id="if"><div class="fg"><label>Name<input name="name" required></label><label>Qualifying target (%)<input name="min" type="number" min="1" max="300" required></label><label>Reward<input name="reward" required></label></div><button>Add program</button></form></div>`;
const REPORTS={agents:()=>[['Name','City','Status','Level','Policies','Premium'],...agents.map(a=>[a.name,a.city,a.status,level(a),a.policies,Math.round(a.achieved)])],commission:()=>[['Date','Agent','Type','Amount','Paid'],...commissions.map(c=>[c.date,A(c.agent).name,c.type,Math.round(amt(c)),c.paid?'Yes':'No'])],performance:()=>[['Agent','Target','Achieved','Percent','Level'],...agents.map(a=>[a.name,a.target,Math.round(a.achieved),pct(a)+'%',level(a)])]};
let rep='agents';
V.reports=()=>{const rows=REPORTS[rep]();return`<h1>Reports</h1><p class="sub">Generate agent, commission and performance reports.</p><div class="card"><div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">${Object.keys(REPORTS).map(k=>`<button class="${k===rep?'':'alt'}" data-act="rep" data-id="${k}">${k[0].toUpperCase()+k.slice(1)} report</button>`).join('')}<button class="alt" data-act="copy">Copy as CSV</button></div><div class="tw"><table><thead><tr>${rows[0].map(h=>`<th>${h}`).join('')}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}`).join('')}`).join('')}</tbody></table></div><p class="sub noprint" style="margin-top:12px">For a PDF, use the artifact’s Export → PDF.</p></div>`};
V.login=(mode='in')=>`<div class="auth"><div class="logo">Agent<b>Pro</b></div><div class="card"><h2>${mode==='in'?'Log in':'Create an account'}</h2><form id="af" data-mode="${mode}">${mode==='up'?'<label>Name<input name="name" required></label>':''}<label>Email<input name="email" type="email" required></label><label>Password<input name="pass" type="password" minlength="6" required></label><button style="width:100%">${mode==='in'?'Log in':'Register'}</button></form><p class="sub" style="margin:14px 0 0">${mode==='in'?'No account? <a href="#register-account">Register</a>. Demo: admin@agentpro.in / admin123':'Have an account? <a href="#login">Log in</a>'}</p></div></div>`;
/* ---------- shell + router ---------- */
const NAV=[['dashboard','Dashboard'],['agents','Agents'],['register','Register agent'],['commission','Commissions'],['performance','Performance'],['training','Training'],['incentives','Incentives'],['reports','Reports']];
function theme(t){document.documentElement.dataset.theme=t}
function route(){const h=location.hash.slice(1)||'dashboard',r=$('#root');
 if(!me){r.innerHTML=V.login(h==='register-account'?'up':'in');return}
 const key=h.startsWith('agent-')?'agents':h;
 const body=h.startsWith('agent-')?V.agent(h.slice(6)):(V[h]&&h!=='login'&&h!=='agentsInit'?V[h]():V.dashboard());
 r.innerHTML=`<div class="app"><nav><div class="logo">Agent<b>Pro</b></div>${NAV.map(n=>`<a href="#${n[0]}" class="${n[0]===key?'on':''}">${n[1]}</a>`).join('')}<div class="sp"></div><a href="#" data-act="theme">Toggle dark mode</a><a href="#" data-act="out">Log out</a></nav><main>${body}</main></div>`;
 if(h==='agents')V.agentsInit();
 const cb=$('#cb');if(cb){const u=()=>{const v=+cb.value;$('#cp').textContent=v?`${$('#ct').value} at ${RATES[$('#ct').value]*100}% = ${inr(v*RATES[$('#ct').value])}`:'Enter a premium to preview the commission.'};cb.oninput=u;$('#ct').onchange=u}
 window.scrollTo(0,0)}
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
 if(f.id==='af'){if(f.dataset.mode==='up'){if(users.some(u=>u.email===d.email))return toast('That email already has an account. Log in instead.');users.push({...d});me=d;toast('Account created')}else{const u=users.find(u=>u.email===d.email&&u.pass===d.pass);if(!u)return toast('Email or password is incorrect.');me=u}location.hash='dashboard';route()}
 if(f.id==='rf'){const id=Math.max(...agents.map(a=>a.id))+1;agents.push({id,name:d.name,city:d.city,email:d.email,phone:d.phone,license:d.license,exp:+d.exp,status:d.status,joined:today(),target:+d.target,achieved:0,policies:0,trained:[]});toast('Agent registered');location.hash='agent-'+id}
 if(f.id==='cf'){commissions.push({id:cid++,agent:+d.agent,type:d.type,base:+d.base,date:today(),paid:false});toast('Commission added');route()}
 if(f.id==='tf'){const a=A(d.agent);if(!a.trained.includes(+d.prog))a.trained.push(+d.prog);toast('Training recorded');route()}
 if(f.id==='if'){INCENTIVES.push({id:INCENTIVES.length+1,name:d.name,min:+d.min,reward:d.reward});toast('Incentive program added');route()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const{act,id}=b.dataset;if(act!=='rep'&&act!=='copy')e.preventDefault?.();
 if(act==='theme'){e.preventDefault();theme(document.documentElement.dataset.theme==='dark'?'light':'dark')}
 if(act==='out'){e.preventDefault();me=null;location.hash='login';route()}
 if(act==='status'){A(id).status=$('#stsel').value;toast('Status saved');route()}
 if(act==='del'&&confirm!==undefined){const i=agents.findIndex(a=>a.id==id);commissions=commissions.filter(c=>c.agent!=id);agents.splice(i,1);toast('Agent removed');location.hash='agents'}
 if(act==='pay'){commissions.find(c=>c.id==id).paid=true;toast('Marked paid');route()}
 if(act==='rep'){rep=id;route()}
 if(act==='copy'){const csv=REPORTS[rep]().map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');(navigator.clipboard?navigator.clipboard.writeText(csv):Promise.reject()).then(()=>toast('CSV copied'),()=>{const t=document.createElement('textarea');t.value=csv;t.setAttribute('aria-label','CSV');b.closest('.card').appendChild(t);t.select();toast('Select and copy the CSV below')})}});
addEventListener('hashchange',route);route();
