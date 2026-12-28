(()=>{
const menu=document.querySelector('.menu'), nav=document.querySelector('#nav');
menu.hidden=false;
function toggle(open){
 nav.classList.toggle('expanded',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>toggle(!nav.classList.contains('expanded'));
nav.addEventListener('click',()=>toggle(false));
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape' && nav.classList.contains('expanded')){toggle(false);menu.focus()}
});
const notes=[
 ['09:00 · The north gate stands open.','Keep the answer. Only the wording changed.'],
 ['09:15 · The north gate is now closed.','Update the current status to closed. Keep both observations with their times.'],
 ['Time unknown · The north gate is closed.','Ask which observation came later. The order in which the notes arrived may be misleading.']
];
const choices=document.querySelectorAll('.choices button');
choices.forEach((b,i)=>b.onclick=()=>{
 choices.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 document.querySelector('.answer b').textContent=notes[i][0];
 document.querySelector('.answer p').textContent=notes[i][1];
});
const refresh=document.querySelector('#refresh');
if(refresh && /^https?:$/.test(location.protocol)){
 const graph=document.querySelector('.graph img');
 const status=document.querySelector('#update');
 const source=new URL(graph.src);
 function rows(data){
  const body=document.createElement('tbody');
  for(const [key,value] of Object.entries(data)){
   const tr=body.insertRow(),th=document.createElement('th');
   th.scope='row';
   th.textContent=key[0].toUpperCase()+key.slice(1).replaceAll('_',' ');
   tr.append(th);
   tr.insertCell().textContent=Array.isArray(value)?(value.join(', ')||'None'):String(value);
  }
  return body;
 }
 async function update(){
  refresh.disabled=true;
  status.textContent='Checking for updated geometry…';
  try{
   const now=Date.now();
   const svg=new URL(source);
   svg.searchParams.set('v',now);
   const image=new Image();
   image.src=svg.href;
   const response=await fetch(new URL('metrics.json?v='+now,source),{cache:'no-store'});
   if(!response.ok)throw Error();
   const data=await response.json();
   if(!data.counts || !data.metrics)throw Error();
   const counts=rows({...data.counts,...data.relation_breakdown}),metrics=rows(data.metrics);
   await image.decode();
   graph.src=image.src;
   graph.width=image.naturalWidth;
   graph.height=image.naturalHeight;
   document.getElementById('counts').replaceChildren(counts);
   document.getElementById('metrics').replaceChildren(metrics);
   status.textContent='Updated from the public sample at '+new Date().toLocaleTimeString()+'.';
  }catch{
   status.textContent='Could not refresh. Previous values are still shown.';
  }finally{
   refresh.disabled=false;
  }
 }
 refresh.hidden=false;
 refresh.onclick=update;
 update();
}
})();
