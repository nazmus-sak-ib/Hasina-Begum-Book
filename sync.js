// Capability links carry a private token in the fragment, never in GitHub source.
(function(){
 const endpoint='https://htxziqwzjusvtajqzwbx.supabase.co/functions/v1/review-sync';
 const tokenKey='Hasina-Begum-Book:private-link:v1';
 const fragment=new URLSearchParams(location.hash.slice(1));let token=fragment.get('review');
 if(token){try{localStorage.setItem(tokenKey,token)}catch(e){}history.replaceState(null,'',location.pathname+location.search);}
 else try{token=localStorage.getItem(tokenKey)}catch(e){}
 let timer,busy=false,enabled=!!token,initial=true;
 const label=document.querySelector('#sync-status');
 function say(message,kind='pending'){label.textContent=message;label.dataset.kind=kind}
 async function request(payload){
 const controller=typeof AbortController!=='undefined'?new AbortController():null;
 const timeout=setTimeout(()=>controller?.abort(),25000);
 try{
  const options={method:'POST',headers:{'Content-Type':'application/json','x-review-token':token},body:JSON.stringify({dataset:C.dataset,...payload})};
  if(controller)options.signal=controller.signal;
  const response=await fetch(endpoint,options);
  if(!response.ok){let details='';try{details=(await response.json()).error||''}catch(e){}throw Error('HTTP '+response.status+(details?' — '+details:''));}
  return await response.json();
 }finally{clearTimeout(timeout)}
}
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
  if(!enabled){say('শুধু এই ব্রাউজারে আছে — সাকিব এখনো দেখতে পাচ্ছেন না। আম্মার মূল ব্যক্তিগত লিংকটি এই একই ব্রাউজারে আবার খুলুন, অথবা রিভিউ ডাউনলোড করে পাঠান।','error');return;}if(busy)return;busy=true;say('অনলাইনে সংরক্ষণ হচ্ছে…');
  try{
   if(initial){const remote=await request({action:'pull'});apply(remote);initial=false;}
   const role=state.profile;
   // Only actual edits travel; baseline unchecked records never overwrite a review.
   const entries=Object.fromEntries(Object.entries(state.reviews[role]).filter(([,e])=>e.updated));
   const result=await request({action:'save',profile:role,entries});apply(result);
   const own=result.reviews[result.role], selected=Object.values(own).filter(e=>e.selected).length, reviewed=Object.values(own).filter(e=>e.reviewed).length;let summary='✓ সার্ভারে আছে: '+selected+'টি নির্বাচিত, '+reviewed+'টি দেখা হয়েছে';if(result.role==='owner')summary+=' · আম্মার অনলাইন নির্বাচন: '+Object.values(result.reviews.mother).filter(e=>e.selected).length+'টি';say(summary+' · '+new Date().toLocaleTimeString(),'saved');
  }catch(e){say('সার্ভারে সিঙ্ক হয়নি — এই ব্রাউজারে রাখা আছে। '+(e.message||'সংযোগ সমস্যা')+'। আবার চেষ্টা হবে।','error');}
  finally{busy=false;}
 }
 window.scheduleBookSync=()=>{if(!enabled)return;clearTimeout(timer);timer=setTimeout(sync,1000)};
 $('#sync-now').onclick=sync;
 if(enabled){sync();setInterval(()=>{if(!document.hidden)sync()},15000);addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});}
 else say('শুধু এই ব্রাউজারে সংরক্ষিত — সাকিব এখনো দেখতে পাচ্ছেন না। অনলাইন সিঙ্কের জন্য আম্মার মূল ব্যক্তিগত লিংকটি এই একই ব্রাউজারে খুলুন।','error');
})();
