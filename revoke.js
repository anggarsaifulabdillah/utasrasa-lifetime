
const {clients,getUser,isAdmin,send}=require('../_utils');
module.exports=async(req,res)=>{
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 try{
  const sb=clients(),user=await getUser(req,sb);
  if(!isAdmin(user.email))return send(res,403,{error:'Akses admin ditolak.'});
  const userId=String(req.body?.user_id||'');
  if(!userId)return send(res,400,{error:'user_id wajib diisi.'});
  const {error}=await sb.from('licenses').update({status:'revoked'}).eq('user_id',userId);
  if(error)throw error;
  return send(res,200,{success:true});
 }catch(e){return send(res,400,{error:e.message||'Gagal menonaktifkan lisensi.'});}
};
