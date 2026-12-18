// Retrieval model. Fit a TF-IDF cosine nearest-neighbour classifier on support examples.
const corpus:Record<string,string[]>={
 track:['track my order','where is my package','order status','has my parcel arrived','when will my order arrive','my delivery is late','order not received','my shipment tracking number','order enga iruku'],
 returns:['returns and exchanges','can i send it back','return policy','wrong size exchange','how can i get my money back','refund time','can i swap it for another size','the dress does not fit','received a damaged item','return panna mudiyuma'],
 shipping:['delivery charges','shipping cost','is shipping free','how many days does delivery take','do you deliver to chennai','shipping policy','do you ship internationally','how soon can you deliver'],
 payments:['cash on delivery','cod available','can i pay with upi','payment methods','do you accept cards','how can i pay'],
 size:['what size should i buy','size guide','sizing chart','how do i measure','what size am i','size help'],
 lead:['speak to a stylist','talk to a human','customer service','contact support','call me back','i need a person','chat with an agent','notify me when available','let me know when back in stock','leave my details','book a consultation'],
 cancel:['cancel my order','change my delivery address','edit my order'],
 search:['find an outfit','show me the collection','shop new arrivals','what do you sell','recommend something','browse products','what should i wear','help me shop','i want to buy clothes','shop now'],
 hello:['hi','hello','hey','hey there','vanakkam','good morning','help','what can you do'],
 thanks:['thank you','thanks','great thanks','bye','ok']
}
function features(s:string){
 const v=new Map<string,number>()
 for(const w of s.toLowerCase().match(/[a-z0-9]+/g)||[]){
 if(/^(a|the|i|my|you|is|me|to|it|on|do|can|for|how|are|and|in|what|of|an|please|your|with)$/.test(w)) continue
 v.set(w,2)
 const word='^'+w+'$'
 for(let i=0;i<word.length-2;i++)v.set('#'+word.slice(i,i+3),1)
 }
 return v
}
const docs=Object.entries(corpus).flatMap(([key,phrases])=>phrases.map(p=>({key,v:features(p)})))
const df=new Map<string,number>()
for(const d of docs)for(const k of d.v.keys())df.set(k,(df.get(k)||0)+1)
function normalize(v:Map<string,number>){
 let n=0
 for(const [k,x] of v){const y=x*Math.log(1+docs.length/(df.get(k)||1));v.set(k,y);n+=y*y}
 for(const [k,x] of v)v.set(k,x/Math.sqrt(n))
 return v
}
docs.forEach(d=>normalize(d.v))
export function classify(input:string){
 const q=normalize(features(input))
 let best=0.32,intent='unknown'
 for(const d of docs){
 let score=0
 for(const [k,x] of d.v)score+=x*(q.get(k)||0)
 if(score>best){intent=d.key;best=score}
 }
 return intent
}
