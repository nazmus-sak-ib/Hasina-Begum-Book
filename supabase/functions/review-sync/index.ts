import { createClient } from 'npm:@supabase/supabase-js@2';

const origin = 'https://nazmus-sak-ib.github.io';
const headers = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type, x-review-token','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({error:'Use POST'},405);
 const token=req.headers.get('x-review-token');
 const mother=Deno.env.get('MOTHER_REVIEW_TOKEN'),owner=Deno.env.get('OWNER_REVIEW_TOKEN');
 const role=token&&owner&&token===owner?'owner':token&&mother&&token===mother?'mother':null;
 if(!role)return reply({error:'Private review link required'},401);
 try{
  if(Number(req.headers.get('content-length')||0)>2_000_000)return reply({error:'Request too large'},413);
  const raw=await req.text();if(raw.length>2_000_000)return reply({error:'Request too large'},413);
  const body=JSON.parse(raw);
  if(body.dataset!=='hasina-begum-book-v1'||!['pull','save'].includes(body.action))return reply({error:'Invalid request'},400);
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
  if(body.action==='save'){
   if(body.profile!==role)return reply({error:'Cannot edit other reviewer'},403);
   const entries=body.entries;
   if(!entries||typeof entries!=='object'||Array.isArray(entries)||Object.keys(entries).length>3000)return reply({error:'Invalid entries'},400);
   for(const [id,e] of Object.entries(entries) as [string,any][]){
    if(!/^post-\d+$/.test(id)||Number(id.slice(5))<1||Number(id.slice(5))>4397||!e||typeof e.selected!=='boolean'||typeof e.reviewed!=='boolean'||!Number.isInteger(e.category)||e.category<0||e.category>6||typeof e.comment!=='string'||e.comment.length>20000||typeof e.updated!=='string'||!Number.isFinite(Date.parse(e.updated))||Date.parse(e.updated)>Date.now()+300000)return reply({error:'Invalid review entry'},400);
   }
   const {error}=await db.rpc('save_book_reviews',{p_profile:role,p_entries:entries});
   if(error)throw error;
  }
  const result:Record<string,Record<string,unknown>>={mother:{},owner:{}};
  for(const profile of role==='owner'?['mother','owner']:['mother']){
   // Supabase defaults to 1,000 rows per query; page to retain the whole collection.
   for(let offset=0;;offset+=500){
    const {data,error}=await db.from('book_reviews').select('post_id,entry').eq('profile',profile).order('post_id').range(offset,offset+499);
    if(error)throw error;
    for(const row of data)result[profile][row.post_id]=row.entry;
    if(data.length<500)break;
   }
  }
  return reply({role,reviews:result});
 }catch(e){console.error('Review sync failed',e instanceof Error?e.message:'database error');return reply({error:'Sync could not complete; local progress is retained'},500)}
});
