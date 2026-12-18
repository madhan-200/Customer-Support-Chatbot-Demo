import {respond,asText,checkout} from '../lib/engine'
import {start,products} from '../lib/store'
import assert from 'node:assert/strict'
const scenarios:[string[],RegExp][]=[
[['Do you have black T-shirts under ₹1,000 in XL size?'],/Studio Oversized Tee/],
[['Find an outfit','Dresses under ₹2,000','What about in XL?'],/2 pieces in XL/],
[['Find an outfit','Men’s shirts'],/Coast Linen/],
[['Is cash on delivery available?'],/UPI/],
[['Are black dresses available?'],/Noir Column/],
[['Do you have shoes?'],/don’t have|reliable answer/],
[['Do you have yellow dresses?'],/No exact match/],
[['What is the shipping cost?'],/₹79/],
[['How many days to deliver to Chennai?'],/3–5/],
[['What is your return policy?'],/14 days/],
[['How long do refunds take?'],/5–7/],
[['I need to exchange for another size'],/14 days/],
[['What size should I buy?'],/Chest/],
[['My order is late'],/order ID/],
[['Can I cancel my order?'],/unchanged/],
[['Can I speak with someone?'],/first name|reliable answer/],
[['Where is my package?','AV-1042','bad@example.com'],/couldn’t match/],
[['Track my order','AV-1042','maya@example.com'],/In transit/],
[['Track AV-1042 maya@example.com'],/In transit/],
[['What is the capital of Italy?'],/reliable answer/],
[['Talk to a stylist','Maya','bad email'],/valid email/],
[['Talk to a stylist','Maya','maya@example.com'],/request is saved/],
[['I want dresses under 2000','in black'],/Noir Column/],
[['party looks'],/Sienna/],
[['Show me a dress for a wedding'],/Sienna/],
[['Tell me about Sienna Drape Dress'],/Chiffon/],
[['I want a blue hoodie'],/Midnight/],
[['Do you ship internationally?'],/India/],
[['Hi'],/Hello/],
[['I want to return my order'],/14 days/],
[['Can i talk to a human'],/first name/],
[['Can I get a discount?'],/reliable answer/],
[['Are you open on Sundays?'],/reliable answer/]
]
let failed=0
for(const [sequence,expected] of scenarios){
 const c=start('Website','test')
 for(const q of sequence)respond(c,q)
 const actual=asText(c)
 if(!expected.test(actual)){failed++;console.log('FAIL',sequence,actual)}
 if(expected.source==='couldn’t match')assert(!actual.includes('Sienna'))
}
for(const p of products){const c=start('Website','test');respond(c,'Tell me about '+p.name);assert.equal(c.messages.at(-1)?.ids?.[0],p.id,p.name)}
const order=checkout([{id:4,size:'XL'}],'sam@example.com')
assert.equal(order.total,878)
const c=start('Website','test')
respond(c,'Track '+order.code,[order])
respond(c,'sam@example.com',[order])
assert.match(asText(c),/Confirmed/)
assert.throws(()=>checkout([{id:0,size:'XXXL'}],'sam@example.com'))
console.log(scenarios.length+' conversation scenarios, 12 catalogue items, checkout and tracking. Failures:',failed)
if(failed)process.exitCode=1
