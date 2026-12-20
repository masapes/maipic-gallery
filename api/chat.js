const {RULES,BASE,ip,limit,catalogText,overrides}=require('./_lib');
module.exports=async(req,res)=>{
  try{
    if(req.method!=='POST') return res.status(405).json({error:'method'});
    const b=req.body||{}; const q=String(b.question||'').trim().slice(0,300);
   
if(/сколько стоит|какая цена|цена картины/i.test(q)){
  const works = BASE.filter(([id,title]) =>
    q.toLowerCase().includes(title.toLowerCase()) ||
    title.toLowerCase().includes(q.toLowerCase().replace(/сколько стоит|какая цена|цена картины/gi,'').trim().replace(/[«»"]/g,''))
  );

  if(works.length){
    const ov = await overrides();
    const [id,title,price] = works[0];
    const v = ov[id] || {};
    const p = ('price' in v) ? v.price : price;

    const answer = v.sold
      ? `Картина «${title}» уже продана.`
      : (v.onRequest || p == null)
        ? `Цена картины «${title}» предоставляется по запросу.`
        : `Картина «${title}» стоит ${Number(p).toLocaleString('ru-RU')} сум.`;

    return res.status(200).json({text:answer});
  }
}
    if(!(await limit('rl:chat:'+ip(req),20,60))) return res.status(429).json({error:'rate'});
    const hist=(Array.isArray(b.history)?b.history:[]).slice(-8).filter(x=>Array.isArray(x)&&typeof x[1]==='string').map(x=>[x[0]==='u'?'u':'a',x[1].slice(0,1500)]);
    while(hist.length&&hist[0][0]!=='u') hist.shift();
    const system=RULES+'\n\nКаталог:\n'+await catalogText()+'\n\nОтвечай как ассистент, одним сообщением.';
    let text='';
    if(process.env.ANTHROPIC_API_KEY){
      const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},
        body:JSON.stringify({model:process.env.ANTHROPIC_MODEL||'claude-haiku-5-5',max_tokens:400,system,messages:[...hist.map(([r_,t])=>({role:r_==='u'?'user':'assistant',content:t})),{role:'user',content:q}]})});
      const j=await r.json(); if(!r.ok) throw new Error('llm'); text=(j.content||[]).map(c=>c.text||'').join('');
    }else if(process.env.GEMINI_API_KEY){
     const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';

const r = await fetch(
  'https://generativelanguage.googleapis.com/v1beta/models/' +
  model + ':generateContent',
  {
    method: 'POST',
    headers: {
      'x-goog-api-key': process.env.GEMINI_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: system }]
      },
      contents: [
        ...hist.map(([role, message]) => ({
          role: role === 'u' ? 'user' : 'model',
          parts: [{ text: message }]
        })),
        {
          role: 'user',
          parts: [{ text: q }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 500
      }
    })
  }
);

const j = await r.json();

if (!r.ok) {
  console.error('GEMINI ERROR:', j);
  throw new Error(
    'Gemini ' + r.status + ': ' +
    (j.error?.message || 'Unknown error')
  );
}

text = (j.candidates?.[0]?.content?.parts || [])
  .map(p => p.text || '')
  .join('');
    }else return res.status(503).json({error:'no_key'});
    if(!text.trim()) throw new Error('empty');
    return res.status(200).json({text:text.trim()});
}catch(e){
  console.error('CHAT ERROR:', e);
  return res.status(500).json({
    error:'server',
    detail:String(e.message || e).slice(0,300)
  });
}
};
