const {redis}=require('./_lib');
module.exports=async(req,res)=>{
  const out={admin_password:!!process.env.ADMIN_PASSWORD,gemini_key:!!process.env.GEMINI_API_KEY,anthropic_key:!!process.env.ANTHROPIC_API_KEY};
  try{out.redis=await redis(['PING'])}catch(e){out.redis='ERROR: '+String(e.message).slice(0,60)}
  if(req.query&&req.query.llm){
    try{
      if(process.env.GEMINI_API_KEY){
        const model=process.env.GEMINI_MODEL||'gemini-flash-latest'; out.model=model;
        const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'x-goog-api-key':process.env.GEMINI_API_KEY,'content-type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:[{text:'Скажи слово: ок'}]}]})});
        const j=await r.json(); out.llm=r.ok?'OK':('ERROR '+r.status+': '+String((j.error&&j.error.message)||'').slice(0,200));
      }else out.llm='нет ключа GEMINI_API_KEY в настройках Vercel';
    }catch(e){out.llm='ERROR: '+String(e.message).slice(0,100)}
  }
  res.status(200).json(out);
};
