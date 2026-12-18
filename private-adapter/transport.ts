export async function request(b:Record<string,unknown>){
 const res=await fetch('/api/support',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
 if(!res.ok)throw Error('Unable to connect. Refresh or try again.')
 return res.json() as Promise<any>
}
