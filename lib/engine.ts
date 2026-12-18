import {products,money,policy,guide,shipping,sample,type Filter,type Chat,type Order} from './store'
import {classify} from './model'
export type Bag={id:number,size:string}[]
export function checkout(bag:Bag,email:string):Order{
 if(!Array.isArray(bag)||!bag.length||bag.length>50||!bag.every(p=>Number.isInteger(p.id)&&products[p.id]?.sizes.includes(p.size))||!validEmail(email))throw Error('Invalid checkout')
 const value=bag.reduce((s,p)=>s+products[p.id].price,0)
 return {code:'AV-'+crypto.randomUUID().slice(0,8).toUpperCase(),email:email.toLowerCase(),items:bag.map(p=>products[p.id].name+' · '+p.size).join(', '),total:value+(value<1499?79:0),status:'Confirmed · Delivery in 3–5 business days'}
}
function validEmail(s:string){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)&&s.length<180}
const main=['Find an outfit','Track my order','Returns & exchanges','Talk to a stylist']
const help=['Talk to a stylist','Start over']
function parse(t:string){
 const f:Filter={}
 if(/\b(women'?s?|ladies|female|girls?|her)\b/.test(t))f.gender='Women'
 if(/\b(men'?s?|guys?|male|boys?|him)\b/.test(t))f.gender='Men'
 if(/\b(t[ -]?shirts?|tees?)\b/.test(t)) f.kind='Tee'
 else if(/dress(es)?\b/.test(t))f.kind='Dress'
 else if(/shirts?\b/.test(t))f.kind='Shirt'
 else if(/hoodie|sweatshirt/.test(t))f.kind='Hoodie'
 else if(/denim|jean|trousers|pants/.test(t))f.kind='Jeans'
 else if(/blazer|jacket/.test(t))f.kind='Blazer'
 const n=t.replaceAll(',','').match(/(?:under|below|less than|within|upto|up to|max|budget|₹|rs\.?|inr|cheaper than|<)\s*(?:of|is)?\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(k)?\b/)
 if(n)f.limit=Number(n[1])*(n[2]?1000:1)-(/under|below|less than|cheaper than|</.test(n[0])?1:0)
 const size=t.match(/\b(xs|xxl|xl|s|m|l|small|medium|large|28|30|32|34|36)\b/)?.[1]
 if(size)f.size=size.slice(0,2).match(/sm|me|la/)?size[0].toUpperCase():size.toUpperCase()
 f.color=t.match(/\b(black|white|navy|blue|ivory|pink|sage|green|red|olive|brown|purple|yellow|grey|orange|burgundy|wine)\b/)?.[1]
 f.tag=t.match(/\b(casual|floral|summer|winter|oversized|striped|linen|satin|chiffon|cotton|wedding|party|dinner|formal|office|work|evening|festive|occasion|date|brunch|beach)\b/)?.[1]
 const p=products.find(p=>t.includes(p.name.toLowerCase())||t.split(' ').includes(p.name.split(' ')[0].toLowerCase())&& !['olive','indigo','midnight'].includes(p.name.split(' ')[0].toLowerCase()))
 if(p)return {item:p.id,...(f.size?{size:f.size}:{})}
 return Object.fromEntries(Object.entries(f).filter(([,v])=>v!==undefined)) as Filter
}
export function respond(c:Chat,input:string,orders:Order[]=[]){
 const t=input.trim().toLowerCase().replace(/’/g,"'").replace(/'s\b/g,'').replace(/[^a-z0-9₹@.<,+-]+/g,' ').trim()
 c.updated=Date.now()
 const email=t.match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0]
 const code=t.match(/\bav[- ]([a-z0-9]{4,8})\b/i)?.[1]
 const stage=c.step; c.step=undefined
 const say=(text:string,actions?:string[],ids?:number[])=>{c.messages.push({text,actions,ids});return c}
 c.messages.push({user:true,text:stage==='contact'||stage==='email'?'Details provided':input.replace(/\S+@\S+/g,'[email]').replace(/\+?\d[\d ()-]{8,}\d/g,'[phone]')})
 if(c.messages.length>101)c.messages=c.messages.slice(-99)
 if(/^(cancel|stop|never mind|start over|no thanks|no|menu|reset)$/.test(t)){delete c.pending;delete c.filter;delete c.interest;return say('What else can I help you with?',main)}
 const want=parse(t)
 let intent=classify(t)
 if(/\b(return|returns|exchange|exchanges|refund|refunds)\b/.test(t))intent='returns'
 else if(/\b(cod|upi|cash on delivery)\b/.test(t))intent='payments'
 else if(/cancel.*order|change.*address/.test(t))intent='cancel'
 else if(/\b(track|tracking|order status|my order|my parcel)\b/.test(t))intent='track'
 else if(/human|stylist|agent|call me|customer support|notify me|contact me/.test(t))intent='lead'
 else if(/shipping|deliver(y|ies)?\b/.test(t))intent='shipping'
 else if(/size guide|size chart/.test(t))intent='size'
 else if(/\b(shoes?|sneakers?|kurta|sarees?|bags?|socks|watches|skirts?)\b/.test(t))intent='search'
 else if(Object.keys(want).length||/find an outfit|new arrivals|show all|browse|shop|cheapest|show more|price|material|fabric|in stock|available sizes/.test(t))intent='search'
 if(stage==='contact'||stage==='name'){
 if(stage==='name'&&/^[\p{L}][\p{L} .'-]{0,47}$/u.test(input)&&!['track','returns','shipping','lead','payments'].includes(intent)){
 c.pending=input.trim();c.step='contact'
 return say('What email or phone number should we save? Sending it gives permission to store your details for this request. Use sample details here.',['maya@example.com','Cancel'])
 }
 if(stage==='contact'&&(validEmail(input)||/^\+?\d{10,15}$/.test(input.replace(/[\s()-]/g,'')))){
 c.lead={name:c.pending!,contact:input,interest:c.interest||'Personal styling'};delete c.pending
 return say('Thanks, '+c.lead.name+'! Your request is saved in the demo stylist inbox. No message will be sent.',['Find an outfit','Start over'])
 }
 if(intent==='unknown'){c.step=stage;return say(stage==='name'?'Please enter a name using letters.':'Please enter a valid email or a 10–15 digit phone number.',['Cancel'])}
 delete c.pending
 }
 if(/discount|coupon|promo code|vouchers?/.test(t))intent='unknown'
 if(intent==='cancel')return say('A stylist can check whether a change is still possible before dispatch. Your order is unchanged.',help)
 if(code||intent==='track'||stage==='order'&&intent==='unknown'||stage==='email'&&(email||intent==='unknown')){
 if(code)c.pending='AV-'+code.toUpperCase()
 else if(stage!=='email')delete c.pending
 if(!c.pending){c.step='order';return say('What’s your order ID? For the demo, try AV-1042.',['AV-1042','Cancel'])}
 if(!email){c.step='email';return say('Please confirm your checkout email.'+(c.pending===sample.code?' For this sample, use maya@example.com.':''),c.pending===sample.code?['maya@example.com','Cancel']:['Cancel'])}
 const order=[sample,...orders].find(o=>o.code===c.pending&&o.email===email)
 delete c.pending
 if(!order)return say('I couldn’t match that order and email. Please check both and try again.',['Track my order','Talk to a stylist'])
 return say(order.code+' · '+order.status+'\n'+order.items+'\nOrder total '+money(order.total),['Returns & exchanges','Start over'])
 }
 delete c.pending
 if(intent==='returns')return say(policy,help)
 if(intent==='shipping')return say(shipping,['Track my order','Start over'])
 if(intent==='payments')return say('The sample store accepts UPI, cards and cash on delivery. Demo checkout never takes payment.',['Shipping policy','Start over'])
 if(intent==='size')return say(guide,['Find an outfit','Talk to a stylist'])
 if(intent==='lead'){c.step='name';return say('I can save a stylist request'+(c.interest?' for '+c.interest:'')+'. What’s your first name? Please use sample details.',['Maya','Cancel'])}
 if(intent==='thanks')return say('You’re welcome! I’m here if you need anything else.',main)
 if(intent==='hello')return say('Hello! What can I help you with today?',main)
 if(intent==='search'){
 if(/find an outfit/.test(t)){delete c.filter;return say('What are you looking for? Tell me a style, size or budget.',['Dresses under ₹2,000','Men’s shirts','Party looks','Black tees in XL'])}
 if(/\b(shoes?|sneakers?|kurta|sarees?|bags?|socks|watches|skirts?)\b/.test(t))return say('I don’t have that category in the current collection.',['Show all','Talk to a stylist'])
 const prev=c.filter||{}
 const reset=want.item!==undefined||want.kind&&want.kind!==prev.kind||want.gender&&want.gender!==prev.gender||/show all|new arrivals|party looks|browse|collection/.test(t)
 const f:Filter={...(!reset?prev:{}),...want}
 if(want.color&&prev.item!==undefined&&want.item===undefined)delete f.item
 if(/cheaper/.test(t)&&!want.limit&&prev.item!==undefined){f.limit=products[prev.item].price-1;f.kind=products[prev.item].kind;delete f.item;delete f.color}
 c.filter=f
 let found=products.filter(p=>(f.item===undefined||p.id===f.item)&&(!f.gender||p.gender===f.gender)&&(!f.kind||p.kind===f.kind)&&(f.limit===undefined||p.price<=f.limit)&&(!f.size||p.sizes.includes(f.size))&&(!f.color||p.tags.split(' ').includes(f.color))&&(!f.tag||p.tags.split(' ').includes(f.tag)))
 if(/cheapest|lowest|cheaper|affordable/.test(t))found.sort((a,b)=>a.price-b.price)
 if(/cheapest|lowest/.test(t))found=found.slice(0,1)
 if(!found.length){c.interest=input;return say('No exact match in stock. Try a different colour, size or budget.',['Show all','Talk to a stylist'])}
 const prior=c.messages.slice(0,-1).reverse().find(m=>m.ids)?.ids||[]
 const offset=/show more/.test(t)?found.findIndex(p=>p.id===prior[prior.length-1])+1:0
 const list=found.slice(offset,offset+3),p=list[0]
 c.interest=found.length===1?p.name:list.map(p=>p.name).join(', ')
 return say(found.length===1?p.name+' · '+p.color+' · '+p.fabric+'\nIn stock in '+p.sizes.join(', '):'I found '+found.length+' pieces'+(f.size?' in '+f.size:'')+'. Here are '+(offset?'more options.':'my picks.'),[...(found.length>offset+3?['Show more']:[]),'Size guide','Talk to a stylist','Start over'],list.map(p=>p.id))
 }
 c.review=true
 return say('I don’t have a reliable answer for that. A stylist can help with special requests.',help)
}
export function asText(c:Chat){
 const m=c.messages[c.messages.length-1]
 return [m.text,...(m.ids||[]).map(i=>products[i].name+' · '+money(products[i].price)+' · '+products[i].sizes.join(', ')),m.actions?.join(' / ')].filter(Boolean).join('\n')
}
