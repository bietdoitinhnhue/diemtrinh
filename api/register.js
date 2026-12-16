module.exports = async function register(req,res){
  const fail=code=>res.status(code).json({ok:false});
  if(req.method!=='POST') return fail(405);
  if(!/^application\/json\b/i.test(req.headers['content-type']||''))return fail(415);
  if(req.headers['sec-fetch-site']==='cross-site')return fail(403);
  const {name,phone,problem='',pkg,lang}=req.body||{};
  if([name,phone,problem,pkg].some(v=>typeof v!=='string') || !name.trim() || name.length>120 || pkg.length>150 || !pkg.trim() || problem.length>1000 || !/^[+()0-9 .-]{7,30}$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,'')))return fail(400);
  const {TELEGRAM_BOT_TOKEN:token,TELEGRAM_CHAT_ID:chat_id,TELEGRAM_THREAD_ID:topic}=process.env;
  if(!token||!chat_id)return fail(503);
  const body={chat_id,text:['🌟 ĐĂNG KÝ TẬP MỚI ('+(lang==='en'?'EN':'VI')+')','👤 Họ tên: '+name,'📞 SĐT: '+phone,'⚠️ Vấn đề: '+problem,'📦 Gói quan tâm: '+pkg,'Đăng ký từ Website Trinh N Yoga (HTML)'].join('\n')};
  if(topic)body.message_thread_id=Number(topic);
  try{
    const r=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
    if(!r.ok || !(await r.json()).ok)return fail(502);
    return res.status(200).json({ok:true});
  }catch{return fail(502)}
};
