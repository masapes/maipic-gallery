const {BASE,redis,isAdmin,overrides}=require('./_lib');
module.exports=async(req,res)=>{
  try{
    if(req.method==='GET') return res.status(200).json(await overrides());
    if(req.method==='POST'){
      if(!isAdmin(req)) return res.status(401).json({error:'unauthorized'});
      const {id,data}=req.body||{};
      if(!BASE.some(b=>b[0]===id)||!data) return res.status(400).json({error:'bad_request'});
      const num=v=>(v===null||v===''||v===undefined)?null:(Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null);
      const clean={price:num(data.price),onRequest:!!data.onRequest,sold:!!data.sold,discount:!!data.discount,minPrice:num(data.minPrice)};
      await redis(['HSET','works',id,JSON.stringify(clean)]);
      return res.status(200).json({ok:true});
    }
    return res.status(405).json({error:'method'});
  }catch(e){return res.status(500).json({error:'server'})}
};
