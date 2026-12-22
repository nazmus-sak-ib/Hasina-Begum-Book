// Capability links carry a private token in the fragment, never in GitHub source.
(function(){
 const endpoint='https://htxziqwzjusvtajqzwbx.supabase.co/functions/v1/review-sync';
 const tokenKey='Hasina-Begum-Book:private-link:v1';
 const fragment=new URLSearchParams(location.hash.slice(1));let token=fragment.get('review');
 if(token){try{localStorage.setItem(tokenKey,token)}catch(e){}history.replaceState(null,'',location.pathname+location.search);}
 else try{token=localStorage.getItem(tokenKey)}catch(e){}
 let timer,busy=false,enabled=!!token,initial=true;
 const label=document.querySelector('#sync-status');
 function say(message){label.textContent=message}
 async function request(payload){const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','x-review-token':token},body:JSON.stringify({dataset:C.dataset,...payload}),signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error(response.status===401?'Private link unavailable':'Sync unavailable');return response.json()}
 function apply(result){
  for(const role of result.role==='owner'?['mother','owner']:['mother']){
   C.validateReview({dataset:C.dataset,version:1,profile:role,entries:result.reviews[role]},ids,B.categories.length);
   state.reviews[role]=C.mergeEntries(state.reviews[role],result.reviews[role]);
  }
  state.profile=result.role;$('#profile').value=result.role;$('#profile').disabled=true;
  try{localStorage.setItem(key,JSON.stringify(state))}catch(e){}
  render();
  // Do not replace a focused note or disturb the current reading position.
  if(current&&!document.activeElement?.matches('textarea')){const y=$('#reader').scrollTop;openPost(current,false);$('#reader').scrollTop=y;}
 }
 async function sync(){
  if(!enabled||busy)return;busy=true;say('অনলাইনে সংরক্ষণ হচ্ছে…');
  try{
   if(initial){const remote=await request({action:'pull'});apply(remote);initial=false;}
   const role=state.profile;
   // Only actual edits travel; baseline unchecked records never overwrite a review.
   const entries=Object.fromEntries(Object.entries(state.reviews[role]).filter(([,e])=>e.updated));
   const result=await request({action:'save',profile:role,entries});apply(result);
   say('✓ অনলাইনে সংরক্ষিত · '+new Date().toLocaleTimeString());
  }catch(e){say('অফলাইন / সিঙ্ক হয়নি — এই ব্রাউজারে রাখা আছে। আবার চেষ্টা হবে।');}
  finally{busy=false;}
 }
 window.scheduleBookSync=()=>{if(!enabled)return;clearTimeout(timer);timer=setTimeout(sync,1000)};
 $('#sync-now').onclick=sync;
 if(enabled){sync();setInterval(()=>{if(!document.hidden)sync()},15000);addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});}
 else say('এই ব্রাউজারে সংরক্ষণ হচ্ছে। অনলাইন সিঙ্কের জন্য ব্যক্তিগত রিভিউ লিংক খুলুন।');
})();
