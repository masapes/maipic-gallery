const {BASE,redis,isAdmin,ip,limit}=require('./_lib');
module.exports=async(req,res)=>{
  try{
    if(req.method==='POST'){
      const b=req.body||{};
      const str=(v,n)=>String(v||'').trim().slice(0,n);
      const rec={workId:str(b.workId,10),workTitle:str(b.workTitle,120),name:str(b.name,80),contact:str(b.contact,80),message:str(b.message,500),status:'новая',created:new Date().toISOString()};
      if(!BASE.some(x=>x[0]===rec.workId)||!rec.name||!rec.contact) return res.status(400).json({error:'bad_request'});
      if(!(await limit('rl:req:'+ip(req),10,3600))) return res.status(429).json({error:'rate'});
      await redis(['LPUSH','requests',JSON.stringify(rec)]);
      await redis(['LTRIM','requests',0,499]);
      return res.status(200).json({ok:true});
    }
    if(req.method==='GET'){
      if(!isAdmin(req)) return res.status(401).json({error:'unauthorized'});
      const a=await redis(['LRANGE','requests',0,199]);
      return res.status(200).json(a.map(x=>{try{return JSON.parse(x)}catch(e){return null}}).filter(Boolean));
    }
    return res.status(405).json({error:'method'});
  }catch(e){return res.status(500).json({error:'server'})}
};
