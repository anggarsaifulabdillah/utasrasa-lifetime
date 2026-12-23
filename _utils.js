
const {createClient}=require('@supabase/supabase-js');
function clients(){
 const url=process.env.SUPABASE_URL;
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw new Error('Environment variable Supabase belum lengkap.');
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
async function getUser(req,sb){
 const h=req.headers.authorization||'';
 const token=h.startsWith('Bearer ')?h.slice(7):'';
 if(!token)throw new Error('Silakan masuk terlebih dahulu.');
 const {data,error}=await sb.auth.getUser(token);
 if(error||!data.user)throw new Error('Sesi login tidak valid.');
 return data.user;
}
function hashCode(code){return require('crypto').createHash('sha256').update(code.trim().toUpperCase()).digest('hex');}
function isAdmin(email){return (process.env.ADMIN_EMAILS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean).includes((email||'').toLowerCase());}
function send(res,status,obj){res.status(status).json(obj);}
module.exports={clients,getUser,hashCode,isAdmin,send};
