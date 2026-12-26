import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const elements={}
const document={querySelector:s=>elements[s]??={insertAdjacentHTML(_,s){this.innerHTML+=s}},createElement:()=>({})}
const localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
const source=readFileSync('app.js','utf8').split('if(sessionStorage.census)request')[0]
vm.runInNewContext(source+`
 const a={version:1,name:'One',game:'genshin',list:['A','B','C','D'],votes:[15,2,16,0]}
 const b={...a,name:'Two',list:['b','a','d','C','E'],votes:[4,15,1,2,3]}
 assert.equal(overlap(a,b).length,2)
 assert.equal(overlap(a,b)[0].name,'B')
 assert.throws(()=>overlap(a,{...b,game:'zzz'}))
 for(const votes of [[1],[0,17,3,4],[1,-1,3,4]])assert.throws(()=>clean({...a,votes}))
 assert.throws(()=>clean({...a,list:['A','a','b','c']}))
 createProfile(a)
 $('#nickname').value='One'
 $('#ballot').onclick({target:{dataset:{i:'3',j:'1'},parentElement:{children:[]}}})
 assert.equal(JSON.parse(localStorage[prefix+'abc']).votes[3],2)
 assert.equal(a.votes[3],0)
 $('#roster').value='D\\nC\\nB\\nA\\nE'
 $('#apply').onclick()
 assert.equal(JSON.parse(localStorage[prefix+'abc']).votes.join(','),'2,16,2,15,0')
 storeProfile('friend',b)
 profiles()
 $('#other0').value=1
 $('#compare0').onclick()
 assert.match(main.innerHTML,/33% exact agreement/)
 room={name:'One',list:a.list}
 offerProfile([a,b])
 $('#collection').value='genshin'
 $('#keep').onclick()
 assert.equal(JSON.parse(localStorage[prefix+'abc']).name,'One')
`,{assert,document,localStorage,scrollTo(){},crypto:{randomUUID:()=>'abc'}})
console.log('Passed: solo persistence, validation, roster changes, comparison, own ballot copy')


