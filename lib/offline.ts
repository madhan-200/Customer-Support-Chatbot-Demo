import {respond,checkout} from './engine'
import {start,type Chat,type Order} from './store'
const memory:{chats:Record<string,Chat>,orders:Order[]}={chats:{},orders:[]}
try{Object.assign(memory,JSON.parse(localStorage.getItem('avelin-demo')||'{}'))}catch{}
export async function request(b:any){
 if(b.op==='list')return Object.values(memory.chats).sort((a,b)=>b.updated-a.updated)
 if(b.op==='read')return memory.chats[b.id]||null
 if(b.op==='settings')return {owner:'Offline demo',ready:false}
 const result=b.op==='checkout'?checkout(b.bag,b.email):respond(memory.chats[b.id]||start(b.channel,b.id),b.text,memory.orders)
 if(b.op==='checkout')memory.orders.push(result as Order)
 else memory.chats[b.id]=result as Chat
 try{localStorage.setItem('avelin-demo',JSON.stringify(memory))}catch{}
 return structuredClone(result)
}
