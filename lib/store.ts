export const products = [
 ['Sienna Drape Dress','Women','Burgundy','Chiffon','Dress',2499,'S M L XL','evening party wedding occasion festive red wine maxi one shoulder'],
 ['Coast Linen Shirt','Men','Ivory','Linen','Shirt',1499,'S M L XL XXL','white beach office summer casual'],
 ['Olive Satin Midi','Women','Sage','Satin','Dress',1799,'XS S M L','green dinner party wedding date evening occasion'],
 ['Cocoa Suede Blazer','Women','Brown','Faux suede','Blazer',2999,'S M L','office smart formal jacket work layering'],
 ['Studio Oversized Tee','Men','Black','Cotton','Tee',799,'S M L XL XXL','t-shirt casual relaxed streetwear summer'],
 ['Essential Rib Tee','Women','Ivory','Cotton','Tee',699,'XS S M L XL','white t-shirt fitted casual summer'],
 ['Indigo Straight Jeans','Men','Blue','Denim','Jeans',1899,'28 30 32 34 36','casual trousers pants relaxed'],
 ['Noir Column Dress','Women','Black','Crepe','Dress',1999,'S M L XL','party wedding occasion festive cocktail formal evening maxi dinner date'],
 ['Petal Floral Dress','Women','Pink','Viscose','Dress',1299,'XS S M L XL','floral print summer party day beach date brunch casual'],
 ['Grove Camp Shirt','Men','Olive','Cotton','Shirt',1199,'M L XL XXL','green casual summer short sleeve'],
 ['Sunday Stripe Shirt','Women','Blue','Cotton','Shirt',1399,'S M L XL','striped casual work oversized summer office'],
 ['Midnight Hoodie','Men','Navy','Cotton fleece','Hoodie',1599,'S M L XL','blue casual winter pullover sweatshirt']
].map(([name,gender,color,fabric,kind,price,sizes,tags],id)=>({id,name:String(name),gender:String(gender),color:String(color),fabric:String(fabric),kind:String(kind),price:Number(price),sizes:String(sizes).split(' '),tags:(color+' '+fabric+' '+tags).toLowerCase()}))
export const money=(n:number)=>'₹'+n.toLocaleString('en-IN')
export type Filter={gender?:string,kind?:string,limit?:number,size?:string,color?:string,tag?:string,item?:number}
export type Order={code:string,email:string,items:string,status:string,total:number}
export type Msg={user?:boolean,text:string,ids?:number[],actions?:string[]}
export type Chat={id:string,channel:string,updated:number,messages:Msg[],step?:string,filter?:Filter,lead?:{name:string,contact:string,interest:string},interest?:string,pending?:string,review?:boolean}
export const welcome="Hi, I’m Ava! 👋 I can help you find the perfect piece, track an order, or answer questions about returns."
export const start=(channel:string,id:string):Chat=>({id,channel,updated:Date.now(),messages:[]})
export const guide="Choose your usual size for a regular fit. Chest measurements in inches for tops and dresses are XS 32, S 34, M 36, L 38, XL 40, XXL 42. Jeans use waist sizes in inches."
export const policy="Request a return or exchange within 14 days of delivery. Items must be unworn, unwashed and have their original tags. Ask a stylist to arrange pickup. Refunds take 5–7 business days after inspection."
export const shipping="We deliver across India in 3–5 business days. Shipping is free on orders of ₹1,499 or more and ₹79 below that."
export const sample:Order={code:'AV-1042',email:'maya@example.com',items:'Sienna Drape Dress · M',status:'In transit · Expected in 2 business days',total:2499}
