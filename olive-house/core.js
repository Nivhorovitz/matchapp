export const $ = id => document.getElementById(id);
export const params = new URLSearchParams(location.search);
export function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node}
export async function rpc(name,args){
 const response=await fetch('https://cmtbwohbktirmplieeeq.supabase.co/rest/v1/rpc/'+name,{
  method:'POST',headers:{apikey:'sb_publishable_tk18F8g4AS7oQF9eV9qGQw_nONj_xiX','Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(11000)});
 if(!response.ok)throw Error('שגיאת חיבור. אפשר לנסות שוב.');return response.json()
}
export function getLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
export function putLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
export function poll(fn){let running=false;async function tick(){if(running||document.hidden)return;running=true;try{await fn()}finally{running=false}}window.addEventListener('online',tick);document.addEventListener('visibilitychange',tick);setInterval(tick,4500);tick()}
