import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'
import {initializeAuth,browserSessionPersistence,signInAnonymously} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'
import {getFirestore,doc,getDocFromServer,runTransaction,serverTimestamp,onSnapshot} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js'
import config from './firebase-config.js'
const app=initializeApp(config)
const auth=initializeAuth(app,{persistence:browserSessionPersistence})
const db=getFirestore(app)
let stop
export async function connect(action,args,display,error){
 await auth.authStateReady()
 const uid=auth.currentUser?.uid || (await signInAnonymously(auth)).user.uid
 const code=action==='create'?String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000):args.code
 if(!/^\d{6}$/.test(code))throw Error('Enter a six-digit room code.')
 const ref=doc(db,'rooms',code)
 const name=args.name?.trim()
 if(action==='create'||action==='join'){
 if(!name)throw Error('Enter your nickname.')
 await runTransaction(db,async tx=>{
 const r=(await tx.get(ref)).data()
 if(action==='create'){
 if(r)throw Error('Code in use. Please try again.')
 if(!args.list.length||args.list.length>250||args.list.some(n=>n.length>60))throw Error('Use 1–250 names up to 60 characters each.')
 tx.set(ref,{host:uid,created:serverTimestamp(),names:{[uid]:name},list:args.list,done:[],open:false})
 }else{
 if(!r||r.open||Object.keys(r.names).length>=24)throw Error('Room unavailable, closed or full.')
 if(uid in r.names)return
 if(Object.values(r.names).some(n=>n.toLowerCase()===name.toLowerCase()))throw Error('Name taken.')
 tx.update(ref,{['names.'+uid]:name})
 }
 })
 }
 if(action==='submit'||action==='reveal'){
 return runTransaction(db,async tx=>{
 const r=(await tx.get(ref)).data()
 if(action==='reveal'){
 if(r.host!==uid||r.done.length!==Object.keys(r.names).length)throw Error('Wait for all players.')
 tx.update(ref,{open:true})
 }else{
 if(r.done.includes(uid))return
 tx.set(doc(ref,'ballots',uid),{votes:args.votes.map(n=>String.fromCharCode(64+n)).join('')})
 tx.update(ref,{done:[...r.done,uid]})
 }
 })
 }
 stop?.()
 stop=onSnapshot(ref,{includeMetadataChanges:true},async snap=>{
 if(snap.metadata.hasPendingWrites||snap.metadata.fromCache)return
 try{
 const r=snap.data()
 if(!r||!(uid in r.names)||!r.list.every(x=>typeof x==='string'&&x.length<=60))throw Error('Invalid room or session.')
 const players=await Promise.all(Object.entries(r.names).map(async ([id,name])=>{
 const player={name,done:r.done.includes(id)}
 if(r.open)player.votes=Array.from((await getDocFromServer(doc(ref,'ballots',id))).data().votes,c=>c.charCodeAt(0)-64)
 return player
 }))
 display({code,players,host:r.host===uid,name:r.names[uid],list:r.list,open:r.open,done:r.done.includes(uid)})
 }catch(e){error(e)}
 },error)
}
