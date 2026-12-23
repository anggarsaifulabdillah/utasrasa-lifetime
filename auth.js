
(async function(){
 const cfg=window.UTASRASA_CONFIG||{};
 const msg=(s)=>{const e=document.getElementById('authMessage');if(e)e.textContent=s;};
 if(!window.supabase||!cfg.supabaseUrl||!cfg.supabaseAnonKey){msg('Konfigurasi Supabase belum tersedia.');return;}
 const sb=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
 window.utasrasaSupabase=sb;
 const api=async(path,body)=>{
   const {data:{session}}=await sb.auth.getSession();
   const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(session?.access_token||'')},body:JSON.stringify(body||{})});
   const out=await res.json();if(!res.ok)throw new Error(out.error||'Permintaan gagal');return out;
 };
 async function enterApp(user){
   try{
     await api('/api/license',{});
     document.getElementById('authScreen').style.display='none';
     document.getElementById('appShell').style.display='block';
     document.getElementById('signedInAs').textContent=user.email||'Akun aktif';
     try{const admin=await api('/api/admin/codes',{action:'check'});if(admin.isAdmin)document.getElementById('adminPanel').hidden=false;}catch(_){document.getElementById('adminPanel').hidden=true;}
   }catch(e){
     document.getElementById('authScreen').style.display='block';
     document.getElementById('appShell').style.display='none';
     msg(e.message+' Masukkan kode aktivasi jika belum aktif.');
   }
 }
 document.getElementById('btnSignIn').onclick=async()=>{
   const email=document.getElementById('authEmail').value.trim(),password=document.getElementById('authPassword').value;
   const {data,error}=await sb.auth.signInWithPassword({email,password});
   if(error){msg(error.message);return;} await enterApp(data.user);
 };
 document.getElementById('btnSignUp').onclick=async()=>{
   const email=document.getElementById('authEmail').value.trim(),password=document.getElementById('authPassword').value;
   if(password.length<6){msg('Password minimal 6 karakter.');return;}
   const {data,error}=await sb.auth.signUp({email,password});
   if(error){msg(error.message);return;}
   msg(data.session?'Akun dibuat. Silakan aktifkan kode.':'Akun dibuat. Cek email untuk konfirmasi, lalu masuk.');
   if(data.session)await enterApp(data.user);
 };
 document.getElementById('btnRedeem').onclick=async()=>{
   const code=document.getElementById('activationCode').value.trim();
   if(!code){msg('Masukkan kode aktivasi.');return;}
   try{await api('/api/redeem',{code});msg('Lisensi berhasil diaktifkan.');const {data:{user}}=await sb.auth.getUser();if(user)await enterApp(user);}
   catch(e){msg(e.message);}
 };
 document.getElementById('btnSignOut').onclick=async()=>{await sb.auth.signOut();location.reload();};
 document.getElementById('btnCreateCode').onclick=async()=>{
   const out=document.getElementById('adminResult');out.textContent='Membuat kode...';
   try{const r=await api('/api/admin/codes',{action:'create'});out.textContent='Kode baru: '+r.code+' — salin dan simpan sekarang.';}
   catch(e){out.textContent=e.message;}
 };
 const {data:{session}}=await sb.auth.getSession();
 if(session?.user)await enterApp(session.user);
})();
