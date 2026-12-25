import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs'
const config=JSON.parse(process.env.FIREBASE_CONFIG||'{}')
const keys=['apiKey','projectId','appId','authDomain']
if(keys.some(k=>typeof config[k]!=='string'||!config[k]))throw Error('Set FIREBASE_CONFIG to the Firebase web app JSON. See DEPLOY.md.')
mkdirSync('dist',{recursive:true})
for(const file of ['index.html','style.css','cloud.js'])copyFileSync(file,'dist/'+file)
writeFileSync('dist/firebase-config.js','export default '+JSON.stringify(Object.fromEntries(keys.map(k=>[k,config[k]]))))
const source=readFileSync('app.js','utf8')
if(!source.includes('const hosted=false'))throw Error('Missing runtime switch')
writeFileSync('dist/app.js',source.replace('const hosted=false','const hosted=true'))
