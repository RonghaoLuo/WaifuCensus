import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
process.env.PORT='0'
process.env.HOST='127.0.0.1'
const {server}=await import('./server.mjs')
await new Promise(resolve=>server.listening?resolve():server.once('listening',resolve))
const base='http://127.0.0.1:'+server.address().port
function fetch(url,opts={}){
 return new Promise((resolve,reject)=>{
 const req={url:url.slice(base.length),headers:opts.headers,method:opts.method,setEncoding(){},async *[Symbol.asyncIterator](){yield opts.body}}
 const res={statusCode:200,setHeader(){},end(data){resolve({status:this.statusCode,json:()=>JSON.parse(data)})}}
 server.listeners('request')[0](req,res).catch(reject)
 })
}
async function api(action,{code,token}={},extra={}){
 return (await fetch(base+'/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,code,token,...extra})})).json()
}
try{
 for(const path of ['/','/style.css','/app.js'])assert.equal((await fetch(base+path)).status,200)
 const a=await api('create',{}, {name:'A',list:['One','Two','Three','Four']})
 const b=await api('join',{code:a.code},{name:'B'})
 assert.ok((await api('submit',a,{votes:[0,1,16,16]})).error)
 await api('submit',a,{votes:[15,3,16,16]})
 assert.ok((await api('reveal',a)).error)
 assert.equal((await api('poll',b)).players[0].votes,undefined)
 await api('submit',b,{votes:[2,12,16,2]})
 assert.ok((await api('reveal',b)).error)
 const result=await api('reveal',a)
 assert.ok(result.open)
 const el={}
 const source=readFileSync(new URL('app.js',import.meta.url),'utf8').split('if(sessionStorage.census)request')[0]
 vm.runInNewContext(source+'\nroom=result;results()', {document:{querySelector:()=>el},localStorage:{},result})
 assert.match(el.innerHTML,/Quaternity · A/)
 assert.match(el.innerHTML,/Collective Quaternity/)
 assert.match(el.innerHTML,/0 unanimous/)
 assert.match(el.innerHTML,/No comment . 2/)
 assert.match(el.innerHTML,/Sister 1\/1/)
 const elements={},sessionStorage={draft:'[15,0,0,2]'}
 const dialog={setAttribute(){},showModal(){this.open=true},close(){this.open=false}}
 let sent,reviewed=false
 const doc={querySelector:s=>elements[s]??={append(){}},createElement:()=>dialog,querySelectorAll:()=>[null,{scrollIntoView(){reviewed=true}}]}
 const ctx={document:doc,sessionStorage,localStorage:{},scrollTo(){},submit:(action,data)=>sent=data,assert}
 vm.runInNewContext(source+`
 assert.equal(toggleVote(15,4),16)
 assert.equal(toggleVote(16,2),4)
 assert.equal(toggleVote(16,4),0)
 room={list:['One','Two','Three','Four'],name:'A',code:'123456'}
 request=submit
 render()`,ctx)
 elements['#send'].onclick()
 assert.ok(dialog.open&&!sent)
 elements['#review'].onclick()
 assert.ok(reviewed&&!dialog.open&&!sent)
 elements['#send'].onclick()
 elements['#skip'].onclick()
 assert.deepEqual([...sent.votes],[15,16,16,2])
 console.log('Passed: review, skip, exclusive No comment, abstention scoring')
 console.log('Passed: assets, two players, validation, private votes, host reveal, both Quaternity awards')
}finally{server.close()}


