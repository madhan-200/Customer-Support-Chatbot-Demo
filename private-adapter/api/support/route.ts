import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
import {respond,checkout,asText} from '../../../lib/engine'
import {start,type Chat} from '../../../lib/store'
export const dynamic='force-dynamic'
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'cache-control':'no-store'}})
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.includes('application/json'))return json({},415)
 const body=await req.text()
 if(body.length>6000)return json({},413)
 const b=JSON.parse(body)
 const db=env.DB!
 const user=await getChatGPTUser()
 const visitor=user?.userId||(process.env.NODE_ENV==='development'?'local':null)
 const wa=b.op==='whatsapp'
 const config=env as unknown as Record<string,string>
 if(wa?(!config.AVA_BRIDGE_KEY||req.headers.get('x-ava-key')!==config.AVA_BRIDGE_KEY||!config.AVA_OWNER):!visitor)return json({error:'Sign in required'},401)
 const owner=wa?config.AVA_OWNER:visitor!
 if(b.op==='list'){
 const result=await db.prepare('SELECT data FROM chats WHERE owner=? ORDER BY updated DESC LIMIT 200').bind(owner).all<{data:string}>()
 return json(result.results.map(r=>JSON.parse(r.data)))
 }
 if(b.op==='checkout'){
 let order
 try{order=checkout(b.bag,b.email)}catch{return json({},400)}
 await db.prepare('INSERT INTO orders (code,owner,data) VALUES (?,?,?)').bind(order.code,owner,JSON.stringify(order)).run()
 return json(order)
 }
 if(b.op==='settings')return json({owner,ready:!!config.AVA_BRIDGE_KEY&&config.AVA_OWNER===owner})
 if(wa&&(!/^\d{7,16}$/.test(b.from)||!b.event||typeof b.event!=='string'||b.event.length>300))return json({},400)
 const id=wa?'wa-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b.from)))).map(x=>x.toString(16).padStart(2,'0')).join(''):b.id
 if(!wa&&!/^[\da-f-]{36}$/.test(id))return json({},400)
 if(wa){
 const cached=await db.prepare('SELECT reply FROM events WHERE id=? AND chat=?').bind(b.event,id).first<{reply:string}>()
 if(cached)return json({duplicate:true})
 }
 const old=await db.prepare('SELECT data FROM chats WHERE id=? AND owner=?').bind(id,owner).first<{data:string}>()
 if(b.op==='read')return json(old?JSON.parse(old.data):null)
 if(!wa&&b.op!=='send'||typeof b.text!=='string'||!b.text.trim()||b.text.length>500)return json({},400)
 const c:Chat=old?JSON.parse(old.data):start(wa?'WhatsApp':b.channel==='WhatsApp demo'?b.channel:'Website',id)
 if(wa&&Date.now()-c.updated>86400000){c.step=undefined;c.pending=undefined;c.filter=undefined;c.interest=undefined}
 const code=b.text.match(/\bav[- ]([a-z0-9]{4,8})\b/i)?.[1]
 const key=code?'AV-'+code.toUpperCase():c.step==='email'?c.pending:null
 const row=key?await db.prepare('SELECT data FROM orders WHERE code=? AND owner=?').bind(key,owner).first<{data:string}>():null
 respond(c,b.text.trim(),row?[JSON.parse(row.data)]:[])
 const ops=[db.prepare('INSERT INTO chats (id,owner,channel,updated,data) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated=excluded.updated WHERE owner=excluded.owner').bind(id,owner,c.channel,c.updated,JSON.stringify(c))]
 if(wa)ops.push(db.prepare('INSERT INTO events (id,chat,reply) VALUES (?,?,?)').bind(b.event,id,'processed'))
 await db.batch(ops)
 return json(wa?{reply:asText(c),to:b.from}:c)
}
