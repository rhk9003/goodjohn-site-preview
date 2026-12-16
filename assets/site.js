{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
// 頁首
const burger=$('.burger');
const menu=o=>{root.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'關閉選單':'開啟選單')};
burger.onclick=()=>menu(!root.classList.contains('open'));
$$('.top nav a').forEach(a=>a.addEventListener('click',()=>menu(false)));addEventListener('keydown',e=>e.key==='Escape'&&menu(false));
// 播放器：點了才載入 YouTube
const tv=document.createElement('dialog');tv.className='tv';tv.innerHTML='<div class="bar"><span></span><button type="button">關閉</button></div><div class="frame"></div>';document.body.append(tv);
const shut=()=>{$('.frame',tv).textContent='';root.style.overflow=''};
$('button',tv).onclick=()=>tv.close();tv.addEventListener('close',shut);tv.addEventListener('click',e=>e.target===tv&&tv.close());
document.addEventListener('click',e=>{const a=e.target.closest('a[data-yt]');if(!a||e.metaKey||e.ctrlKey||!tv.showModal)return;e.preventDefault();
 const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.yt+'?autoplay=1&rel=0&playsinline=1';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=a.dataset.name||'影片';
 $('.bar span',tv).textContent=a.dataset.name||'';$('.frame',tv).replaceChildren(f);root.style.overflow='hidden';tv.showModal()});
// 表單
const form=$('form.ask-form');
if(form){const api=form.dataset.api,err=$('.err',form),btn=$('button[type=submit]',form),q=new URLSearchParams(location.search),K='gj-src';
 let src={};try{src=JSON.parse(sessionStorage.getItem(K)||'{}')}catch{}
 if(!src.landing||q.has('fbclid')||[...q.keys()].some(k=>k.startsWith('utm_'))){src={landing:location.pathname,ref:document.referrer.startsWith(location.origin)?'':document.referrer,fbclid:q.has('fbclid')?'是':''};for(const k of['source','medium','campaign','content'])src['utm_'+k]=q.get('utm_'+k)||'';try{sessionStorage.setItem(K,JSON.stringify(src))}catch{}}
 if(q.get('plan')&&form.plan){const o=[...form.plan.options].find(o=>o.value.includes(q.get('plan')));if(o)form.plan.value=o.value}
 const id=crypto.randomUUID?.()||Date.now()+'-'+Math.random();
 form.addEventListener('input',e=>{e.target.classList?.remove('bad');err.textContent=''});
 form.addEventListener('submit',async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(form));
  const miss=[['name','稱呼'],['contact','聯絡方式']].filter(([k])=>!(v[k]||'').trim());miss.forEach(([k])=>form[k].classList.add('bad'));
  const need=miss.map(x=>x[1]);if(!v.use)need.push('這首歌要用在哪裡');if(need.length){err.textContent='還少填了：'+need.join('、')+'。';(miss[0]?form[miss[0][0]]:$('[name=use]',form)).focus();return}
  if(!form.agree.checked){err.textContent='請勾選同意隱私權政策，我們才能和你聯絡。';form.agree.focus();return}
  if(!api){err.textContent='表單還沒開放，請先加 LINE 和我們聯絡。';return}
  btn.disabled=true;btn.textContent='送出中…';
  try{const r=await fetch(api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...v,...src,id,page:location.pathname})}),j=await r.json();if(!j.ok)throw Error(j.error);
   form.hidden=true;const d=$('.done');d.hidden=false;d.focus();d.scrollIntoView({block:'center'});window.dataLayer?.push({event:'lead_form'});window.fbq?.('track','Lead')}
  catch(x){err.textContent='沒有送出成功，你填的內容還在。請再按一次，或直接加 LINE 告訴我們。';btn.disabled=false;btn.textContent='送出'}})}
}
