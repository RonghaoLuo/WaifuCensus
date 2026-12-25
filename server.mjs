import http from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {randomInt,randomUUID} from 'node:crypto'
const rooms=new Map()
const files={'/':'text/html','/app.js':'text/javascript','/style.css':'text/css'}
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.url.startsWith('/portrait/')){
  try{
   const name=decodeURIComponent(req.url.slice(10)).toLowerCase()
   const folder=new URL('./portraits/',import.meta.url)
   const file=readdirSync(folder,{withFileTypes:true}).find(f=>f.isFile()&&/\.(png|jpe?g|webp)$/i.test(f.name)&&f.name.slice(0,f.name.lastIndexOf('.')).toLowerCase()===name)
   if(!file){res.statusCode=404;return res.end()}
   const data=readFileSync(new URL(encodeURIComponent(file.name),folder))
   res.setHeader('Content-Type','image/'+file.name.split('.').pop().toLowerCase().replace(/^jpg$/,'jpeg'))
   res.setHeader('X-Content-Type-Options','nosniff')
   return res.end(data)
  }catch{res.statusCode=404;return res.end()}
 }
 if(Object.hasOwn(files,req.url)){
  res.setHeader('Content-Type',files[req.url]+'; charset=utf-8')
  return res.end(readFileSync(new URL(req.url==='/'?'index.html':req.url.slice(1),import.meta.url)))
 }
 res.setHeader('Content-Type','application/json')
 try{
 check(req.method==='POST'&&req.url==='/api'&&req.headers['content-type']==='application/json','Invalid request')
 let body=''
 req.setEncoding('utf8')
 for await(const piece of req){body+=piece;check(body.length<32000,'Request too large')}
 let {action,code,name,token,list,votes}=JSON.parse(body)
 const joining=['create','join'].includes(action)
 if(joining)check(typeof name==='string'&&name.trim()&&name.length<=24,'Enter a name')
 if(action==='create'){
 check(Array.isArray(list)&&list.length&&list.length<=250&&list.every(x=>typeof x==='string'&&x.trim()&&x.length<=60)&&new Set(list).size===list.length,'Use 1–250 distinct names of up to 60 characters')
 do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
 rooms.set(code,{list,players:[],time:Date.now(),open:false})
 }
 const room=rooms.get(code)
 check(room,'Room unavailable. Check your code.')
 if(joining){
 check(!room.open&&room.players.length<24,'Room closed or full')
 check(!room.players.some(p=>p.name.toLowerCase()===name.trim().toLowerCase()),'Name taken')
 token=randomUUID()
 room.players.push({name:name.trim(),token})
 }
 const me=room.players.find(p=>p.token===token)
 check(me,'Rejoin this room')
 const host=me===room.players[0]
 if(action==='submit'){
 check(!room.open&&!me.votes,'Voting closed')
 check(Array.isArray(votes)&&votes.length===room.list.length&&votes.every(x=>Number.isInteger(x)&&x>0&&x<=16),'Choose a role or No comment for every character')
 me.votes=votes
 }
 if(action==='reveal'){
 check(host&&room.players.every(p=>p.votes),'Only the host can reveal after everyone finishes')
 room.open=true
 }
 room.time=Date.now()
 res.end(JSON.stringify({code,token,host,list:room.list,name:me.name,done:!!me.votes,open:room.open,players:room.players.map(p=>({name:p.name,done:!!p.votes,votes:room.open?p.votes:undefined}))}))
 }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e instanceof SyntaxError?'Invalid request':e.message}))}
})
setInterval(()=>{for(const [key,r] of rooms)if(Date.now()-r.time>86400000)rooms.delete(key)},600000).unref()
server.listen(Number(process.env.PORT||4173),process.env.HOST||'127.0.0.1',()=>console.log('Waifu Census running on port',server.address().port))

export {server}
