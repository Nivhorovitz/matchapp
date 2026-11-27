import {$,params,el,rpc,getLocal,putLocal,poll} from './core.js';
const room=params.get('room')||'DdbqgPZpuJ6o9kqyIaPA',activity=params.get('activity')||'house',desk=params.get('table')||'olive';
const key=['olive-cafe',room,activity,desk].join('/');let draft=getLocal(key,{}),books=[],collecting=false,ready=false;
for(let n=1;n<=30;n++)$('round').add(new Option(String(n),String(n)));
$('round').value=String(draft.round||1);$('body').value=draft.body||'';
function saveDraft(){draft={body:$('body').value,round:Number($('round').value),id:crypto.randomUUID()};putLocal(key,draft)}
$('body').oninput=saveDraft;$('round').onchange=saveDraft;
function paint(container,traces,empty){
 const prev=container.scrollTop, nodes=[];let round=0;
 if(!traces.length)nodes.push(el('p',empty,'empty'));
 for(const t of traces){if(round!==t.round){round=t.round;nodes.push(el('p','סבב '+round,'group'))}nodes.push(el('div',t.body,'trace'))}
 container.replaceChildren(...nodes);container.scrollTop=prev
}
async function refresh(){
 try{const data=await rpc('olive_cafe_read',{r:room,a:activity,d:null});
 const current=data.find(b=>b.desk===desk);if(!current){$('question').textContent='הפנקס הזה עדיין לא הוגדר';$('entry').hidden=true;return}
 const changed=JSON.stringify(data)!==JSON.stringify(books);books=data;
 $('question').textContent=current.question;$('desk').textContent=current.name;$('entry').hidden=false;$('harvest').hidden=false;
 if(!ready&&!draft.round&&current.traces.length)$('round').value=String(current.traces.at(-1).round);
 if(changed||!ready){paint($('traces'),current.traces,'העמוד עוד פתוח. איזו מחשבה תרצו להשאיר לבאים אחריכם?');if(collecting)showAll()}
 if(!ready||$('status').dataset.error)$('status').textContent='';delete $('status').dataset.error;ready=true
 }catch{$('status').textContent='החיבור נקטע. הטיוטה נשארת כאן. מנסים להתחבר מחדש.';$('status').dataset.error='1'}
}
$('entry').onsubmit=async e=>{e.preventDefault();if(!ready||!$('body').value.trim())return;if(!draft.id)saveDraft();
 const payload={...draft};$('write').disabled=true;$('body').readOnly=true;$('round').disabled=true;
 try{await rpc('olive_cafe_write',{r:room,a:activity,d:desk,n:payload.round,body_text:payload.body,event_id:payload.id});
 $('body').value='';saveDraft();await refresh();$('status').textContent='העקבה נשמרה לשיחה הבאה.'}
 catch{$('status').textContent='השמירה לא אושרה. אפשר לנסות שוב עם אותה עקבה.'}
 finally{$('write').disabled=false;$('body').readOnly=false;$('round').disabled=false}
};
function showAll(){collecting=true;$('page').hidden=true;$('all').hidden=false;let old=$('collection').scrollTop;
 $('collection').replaceChildren(...books.map(b=>{const section=el('section');section.append(el('h2',b.name),el('p',b.question,'small'));let list=el('div');paint(list,b.traces,'עוד אין עקבות.');section.append(list);return section}));$('collection').scrollTop=old}
$('harvest').onclick=showAll;$('back').onclick=()=>{collecting=false;$('all').hidden=true;$('page').hidden=false;$('harvest').focus()};
$('download').onclick=()=>{let s=books.map(b=>[b.name,b.question,...b.traces.map(t=>'סבב '+t.round+' · '+t.body)].join('\n')).join('\n\n');let u=URL.createObjectURL(new Blob(['\uFEFF'+s],{type:'text/plain;charset=utf-8'}));let link=el('a');link.href=u;link.download='עקבות-מבית-הקפה.txt';link.click();setTimeout(()=>URL.revokeObjectURL(u),4000)};
poll(refresh);
