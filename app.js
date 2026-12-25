const $=s=>document.querySelector(s), main=$('main'), nav=$('#nav')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const starter='Aloy|Amber|Arlecchino|Barbara|Beidou|Candace|Charlotte|Chasca|Chevreuse|Chiori|Citlali|Clorinde|Collei|Dehya|Diona|Dori|Emilie|Escoffier|Eula|Faruzan|Fischl|Furina|Ganyu|Hu Tao|Iansan|Jean|Kachina|Kamisato Ayaka|Keqing|Kirara|Klee|Kujou Sara|Kuki Shinobu|Lan Yan|Layla|Lisa|Lumine|Lynette|Mavuika|Mona|Mualani|Nahida|Navia|Nilou|Ningguang|Noelle|Qiqi|Raiden Shogun|Rosaria|Sangonomiya Kokomi|Sayu|Shenhe|Sigewinne|Sucrose|Varesa|Xiangling|Xianyun|Xilonen|Xinyan|Yae Miko|Yanfei|Yaoyao|Yelan|Yoimiya|Yumemizuki Mizuki|Yun Jin'.split('|')
const zenlessStarter='Alexandrina Sebastiane|Alice Thymefield|Anby Demara|Aria|Astra Yao|Burnice White|Caesar King|Cissia|Corin Wickes|Dialyn|Dracaene|Ellen Joe|Evelyn Chevalier|Grace Howard|Hoshimi Miyabi|Jane Doe|Ju Fufu|Koleda Belobog|Lucia|Lucy|Nangong Yu|Nekomata|Nicole Demara|Norma|Orphie & Magus|Phoenix|Piper Wheel|Promeia|Pulchra|Pyrois|Qingyi|Remielle|Seed|Soldier 11|Soukaku|Sunbringer|Sunna|Trigger|Tsukishiro Yanagi|Ukinami Yuzuha|Velina|Vivian|Ye Shunguang|Yidhari|Yixuan|Zhao|Zhu Yuan'.split('|')
const cats=['Daughter','Sister','Wife','Mommy']
let roster=JSON.parse(localStorage.censusList||'null')||starter
let room, votes=[], timer, mode='create'
function warn(t){$('aside').hidden=!t;$('aside').textContent=t}
const parse=t=>[...new Set(t.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))]
async function sync(){
 const status=$('#sync')
 status.disabled=true
 try{
 const get=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();return r.json()}
 const files=(await get('https://api.github.com/repos/theBowja/genshin-db/contents/src/data/English/characters')).filter(f=>f.name.endsWith('.json'))
 const names=[]
 await Promise.all(Array.from({length:5},async()=>{
 while(files.length){
 const f=files.pop()
 const data=await get('https://raw.githubusercontent.com/theBowja/genshin-db/main/src/data/English/characters/'+encodeURIComponent(f.name))
 if(data.gender==='Female'&&typeof data.name==='string')names.push(data.name)
 }
 }))
 if(names.length<40)throw Error()
 roster=[...new Set([...roster,...names])].sort()
 localStorage.censusList=JSON.stringify(roster)
 localStorage.censusDate=Date.now()
 status.textContent='Updated · '+new Date().toLocaleDateString()
 if(status.isConnected&&$('#game').value==='genshin'&&!$('#names').dataset.edited){$('#names').value=roster.join('\n');count()}
 }catch{status.textContent='Update failed · Retry';status.title='Saved list retained. Check connection or GitHub availability.'}
 finally{status.disabled=false}
}
function count(){$('#count').textContent=parse($('#names').value).length +($('#game').value==='zzz'?' agents':' characters')}
function home(){
 nav.textContent=''
 main.innerHTML=`<section class="hero"><div><small>Gacha • Group poll</small><h1>Four roles.<br><i>Zero consensus.</i></h1><p>Vote in private. Reveal together. Find out who checked all four.</p>
 <div class="deck">${cats.map((c,i)=>`<div class="c${i}"><em>${['✿','✧','♡','☾'][i]}</em>${c}</div>`).join('')}</div></div>
 <form><div class="tabs"><button type="button" id="create">Create room</button><button type="button" id="join">Join room</button></div>
 <label>Your name<input id="name" required maxlength="24" placeholder="Nickname" autocomplete="off"></label>
 <div id="setup"><label>Game<select id="game" style="display:block;width:100%;font:inherit;color:inherit;padding:12px;margin-top:9px;background:white;border:1px solid #dbd5e2;border-radius:12px">
 <option value="genshin">Genshin Impact</option><option value="zzz">Zenless Zone Zero</option>
 </select></label><details><summary id="count"></summary>
 <p>One name per line. Edit for this room or paste your own list.</p><textarea id="names" rows="7">${esc(roster.join('\n'))}</textarea>
 <div id="genshinTools"><button type="button" id="sync">${localStorage.censusDate?'Refresh · '+new Date(+localStorage.censusDate).toLocaleDateString():'Refresh starter list'}</button>
 <p>Updates add names from genshin-db. Community data may lag releases.</p></div>
 <div id="zzzTools" hidden><p>Starter list · Add missing agents above. Saved edits stay in this browser.</p>
 <button type="button" id="saveRoster">Save list</button> <button type="button" id="resetRoster">Load starter list</button>
 <p role="status" id="saved"></p></div></details></div>
 <label id="enter">Room code<input id="code" inputmode="numeric" maxlength="6" placeholder="6 digits"></label>
 <button id="go" class="primary"></button></form></section>`
 function toggle(m){mode=m;$('#setup').hidden=m==='join';$('#enter').hidden=m==='create';$('#code').required=m==='join';for(const k of ['create','join'])$('#'+k).className=k===m?'active':'';$('#go').textContent=(m==='create'?'Start voting':'Join room')+'  →'}
 const game=$('#game'),names=$('#names'),drafts={}
 let current
 function selectGame(){
  if(current&&names.dataset.edited)drafts[current]=names.value
  current=game.value
  const zen=current==='zzz'
  $('#genshinTools').hidden=zen
  $('#zzzTools').hidden=!zen
  names.value=drafts[current]??(zen?(localStorage.censusZenless||zenlessStarter.join('\n')):roster.join('\n'))
  if(current in drafts)names.dataset.edited=1
  else delete names.dataset.edited
  const url=new URL(location.href)
  if(zen)url.searchParams.set('game','zzz')
  else url.searchParams.delete('game')
  history.replaceState(null,'',url)
  count()
  if(!zen&&!$('#sync').disabled&&Date.now()-Number(localStorage.censusDate||0)>86400000)sync()
 }
 game.value=new URL(location.href).searchParams.get('game')==='zzz'?'zzz':'genshin'
 game.onchange=selectGame
 toggle(mode);selectGame()
 names.oninput=()=>{names.dataset.edited=1;$('#saved').textContent='';count()}
 $('#saveRoster').onclick=()=>{
  const list=parse(names.value)
  if(!list.length||list.length>250||list.some(n=>n.length>60))return warn('Use 1–250 names up to 60 characters each.')
  localStorage.censusZenless=list.join('\n')
  warn('');$('#saved').textContent='Saved '+list.length+' agents.'
 }
 $('#resetRoster').onclick=()=>{names.value=zenlessStarter.join('\n');names.oninput()}
 $('#sync').onclick=sync
 $('#create').onclick=()=>toggle('create');$('#join').onclick=()=>toggle('join')
 $('form').onsubmit=e=>{e.preventDefault();request(mode,{name:$('#name').value,code:$('#code').value,list:parse($('#names').value)})}
}
const hosted=false
function displayCloud(data){
 const redraw=!room||data.done!==room.done||data.open!==room.open
 room=data
 sessionStorage.census=JSON.stringify({code:data.code})
 warn('')
 if(redraw)render()
 if(!room.open)progress()
}
function cloudError(e){
 if(!room){delete sessionStorage.census;delete sessionStorage.draft;home()}
 warn(e.code==='permission-denied'?'Access denied. Check the room expiry and Firestore rules.':e.message)
}
let busy=false
async function request(action,args={}){
 if(busy)return
 if(hosted){
  busy=true
  try{
   const {connect}=await import('./cloud.js')
   await connect(action,{...JSON.parse(sessionStorage.census||'{}'),...args},displayCloud,cloudError)
  }catch(e){if(action==='poll')cloudError(e);else warn(e.message)}
  finally{busy=false}
  return
 }
 busy=true;clearTimeout(timer)
 try{
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...JSON.parse(sessionStorage.census||'{}'),...args}),signal:AbortSignal.timeout(8000)})
 const data=await res.json()
 if(data.error){if(action==='poll'&&!room){delete sessionStorage.census;home()}throw Error(data.error)}
 warn('')
 const redraw=!room||data.done!==room.done||data.open!==room.open
 room=data
 sessionStorage.census=JSON.stringify({token:room.token,code:room.code})
 if(redraw)render()
 if(!room.open)progress()
 }catch(e){warn(e.message)}
 finally{busy=false;if(sessionStorage.census&&!room?.open)timer=setTimeout(()=>request('poll'),3000)}
}
function progress(){
 $('#members').textContent=room.players.map(p=>p.name+(p.done?' ✓':' …')).join('   ·   ')
 if($('#reveal'))$('#reveal').disabled=!room.players.every(p=>p.done)
}
const abstain=16
function toggleVote(current,j){
 if(j===4)return current===abstain?0:abstain
 return (current&15)^(1<<j)
}
function portrait(name){
 const initials=name.split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join('')
 if(hosted)return '<span class="portrait">'+esc(initials)+'</span>'
 return '<span class="portrait">'+esc(initials)+'<img alt="" loading="lazy" src="/portrait/'+encodeURIComponent(name)+'" onerror="this.remove()"></span>'
}
function render(){
 nav.innerHTML=`Room <strong>${room.code}</strong> <button id="leave">Home</button>`
 $('#leave').onclick=()=>{if(room.open||confirm('Leave this tab? Your seat stays in the room. Open a new tab for another player.')){delete sessionStorage.census;delete sessionStorage.draft;location.reload()}}
 scrollTo(0,0)
 if(room.open)return results()
 main.innerHTML=`<small>${room.host?'Host':'Voting as'} · ${esc(room.name)}</small><h2>${room.done?'Ballot sealed':'Pick one or more per name'}</h2><p id="members"></p><div id="ballot"></div>`
 if(room.done){
 $('#ballot').innerHTML=room.host?'<p>Wait for all friends to join and finish before revealing.</p><button class="primary" id="reveal">Reveal results</button>':'Waiting for the host to reveal results.'
 if(room.host)$('#reveal').onclick=()=>request('reveal')
 return
 }
 votes=JSON.parse(sessionStorage.draft||'null')||room.list.map(()=>0)
 $('#ballot').innerHTML=room.list.map((n,i)=>`<article><strong>${portrait(n)}${esc(n)}</strong><div class="options">${[...cats,"No comment"].map((c,j)=>`<button data-i="${i}" data-j="${j}" class="c${j}" aria-pressed="${!!(votes[i]&1<<j)}">${c}</button>`).join('')}</div></article>`).join('')+'<footer><span id="total"></span><button class="primary" id="send"></button></footer>'
 function update(){
 const n=votes.filter(Boolean).length
 $('#total').textContent=n+' / '+votes.length+' answered'
 $('#send').textContent=n===votes.length?'Seal ballot':'Continue'
 }
 update()
 $('#ballot').onclick=e=>{
 const b=e.target
 if(!b.dataset.i)return
 const i=+b.dataset.i,j=+b.dataset.j
 votes[i]=toggleVote(votes[i],j)
 for(const button of b.parentElement.children)button.setAttribute('aria-pressed',!!(votes[i]&1<<button.dataset.j))
 sessionStorage.draft=JSON.stringify(votes);update()
 }
 const dialog=document.createElement('dialog')
 dialog.innerHTML='<h3 id="question"></h3><p>Skipped characters will be marked No comment. Your ballot will then be sealed.</p><div class="tabs"><button id="review">Review answers</button><button class="primary" id="skip">Skip and seal</button></div>'
 dialog.setAttribute('aria-labelledby','question')
 main.append(dialog)
 $('#review').onclick=()=>{dialog.close();document.querySelectorAll('article')[votes.indexOf(0)]?.scrollIntoView({block:'center'})}
 $('#skip').onclick=()=>{dialog.close();request('submit',{votes:votes.map(x=>x||abstain)})}
 $('#send').onclick=()=>{
 const missing=votes.filter(x=>!x).length
 if(!missing)return request('submit',{votes})
 $('#question').textContent='Skip '+missing+' unanswered character'+(missing===1?'':'s')+'?'
 dialog.showModal()
 }
}
function results(){
 const players=room.players
 const rows=room.list.map((name,i)=>{
 const v=players.map(p=>p.votes[i]),q=players.filter(p=>p.votes[i]===15)
 const counts=cats.map((_,j)=>v.filter(x=>x&1<<j).length)
 const active=v.filter(x=>x!==abstain).length
 const score=counts.reduce((s,n)=>s+n*(active-n),0)
 return {name,v,q,counts,score,active}
 }).sort((a,b)=>b.score-a.score)
 main.innerHTML=`<small>Results · ${players.length} ballots</small><h2>The verdict</h2><p>${rows.filter(r=>r.active>=2&&!r.score).length} unanimous · ${rows.filter(r=>r.q.length).length} Quaternity · Sorted by disagreement</p>`+rows.map(({name,v,q,counts,score,active})=>`<details class="result"><summary>${portrait(name)}${esc(name)} ${score&&score===rows[0].score?' · Great Debate':active>=2&&!score?' · Unanimous':''}
 ${q.length?'<mark>♛ Quaternity · '+q.map(p=>esc(p.name)).join(', ')+'</mark>':counts.every(Boolean)?'<mark>Collective Quaternity</mark>':''}
 <div class="options">${counts.map((n,j)=>`<span class="c${j}">${cats[j]} ${active?n+'/'+active:'—'}</span>`).join('')}</div>${active<v.length?`<p>No comment · ${v.length-active}</p>`:""}</summary>
 ${players.map((p,k)=>`<p><strong>${esc(p.name)}</strong> · ${v[k]===abstain?'No comment':cats.filter((_,j)=>v[k]&1<<j).join(', ')}</p>`).join('')}</details>`).join('')
}
if(sessionStorage.census)request('poll');else home()
