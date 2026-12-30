const API='https://iyhvsvplziwrhseaqjqa.supabase.co';
const ANON="sb_publishable_QS2FCkR5KOjy3lW3XXlDNA_tilcPFp1";
// Only the public publishable key is used. Credentials and tokens never leave memory or go anywhere except Supabase.
const el = id => document.getElementById(id);
const msg = (target, tr, en, fail=false) => {const node=el(target);node.replaceChildren();for(const [lang,value] of [['tr',tr],['en',en]]){const span=document.createElement('span');span.dataset.lang=lang;span.textContent=value;node.append(span);}node.hidden=false;node.classList.toggle('failure',fail);};
async function api(path,body,token,method='POST'){
 const r=await fetch(API+path,{method,headers:{apikey:ANON,...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',credentials:'omit'});
 const data=await r.json().catch(()=>null);if(!r.ok||!data)throw Error('request_failed');return data;
}
let deleting=false,recovering=false,resetting=false,recoveryEmail='';
el('delete-form').addEventListener('submit',async e=>{
 e.preventDefault();if(deleting||recovering||resetting||!el('confirm').checked)return;
 deleting=true;el('delete-button').disabled=true;let token='';
 try{
  msg('status','Hesap doğrulanıyor ve siliniyor…','Verifying and deleting your account…');
  const session=await api('/auth/v1/token?grant_type=password',{email:el('email').value.trim(),password:el('password').value});token=session.access_token;
  if(!token||!session.user?.id)throw Error('not_authenticated');
  const result=await api('/functions/v1/delete-account',{},token);if(result.deleted!==true)throw Error('not_deleted');
  el('delete-form').reset();el('delete-form').hidden=true;el('recovery').hidden=true;
  msg('status','Hesabın ve sunucudaki profil verilerin silindi.','Your account and server profile data have been deleted.');
 }catch{msg('status','Silme tamamlanamadı. E-posta ve şifreni kontrol et veya daha sonra tekrar dene.','Deletion could not be completed. Check your email and password or try again later.',true);}
 finally{token='';el('password').value='';deleting=false;el('delete-button').disabled=false;}
});
el('recover-form').addEventListener('submit',async e=>{
 e.preventDefault();if(deleting||recovering||resetting)return;recovering=true;const button=e.target.querySelector('button');button.disabled=true;
 try{const email=el('recover-email').value.trim();await api('/auth/v1/recover',{email});recoveryEmail=email;el('reset-form').hidden=false;msg('recover-status','Hesap varsa doğrulama kodu gönderildi.','If the account exists, a verification code has been sent.');}
 catch{msg('recover-status','Kod gönderilemedi. Daha sonra tekrar dene.','Could not send the code. Try again later.',true);}
 finally{recovering=false;button.disabled=false;}
});
el('reset-form').addEventListener('submit',async e=>{
 e.preventDefault();if(deleting||recovering||resetting||!recoveryEmail)return;resetting=true;const button=e.target.querySelector('button');button.disabled=true;
 try{const session=await api('/auth/v1/verify',{email:recoveryEmail,token:el('code').value,type:'recovery'});if(!session.access_token)throw Error('not_verified');await api('/auth/v1/user',{password:el('new-password').value},session.access_token,'PUT');el('email').value=recoveryEmail;el('reset-form').reset();el('reset-form').hidden=true;msg('recover-status','Şifren değiştirildi. Üstteki formdan hesabını silebilirsin.','Password changed. Use the form above to delete your account.');}
 catch{msg('recover-status','Şifre değiştirilemedi. Kodu kontrol et.','Could not change password. Check the code.',true);}
 finally{el('new-password').value='';el('code').value='';resetting=false;button.disabled=false;}
});
