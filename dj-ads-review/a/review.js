{
// 好約翰官網審核工具：點字修改、點圖留意見、9 頁合在一起送出。草稿存在這支手機／電腦的瀏覽器。
const C=window.RV_CONFIG,KEY='gj-review:'+C.rev,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const blank={items:{},qs:{},all:'',who:'',go:'',seen:{},intro:0,sent:[]};
let st;try{st=Object.assign(structuredClone(blank),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{st=structuredClone(blank)}
// 換新一輪時，把上一輪還沒送出的修改和名字帶過來（送出過的不帶）
try{if(C.prev&&!localStorage.getItem(KEY)){const o=JSON.parse(localStorage.getItem('gj-review:'+C.prev)||'null');if(o){st.who=o.who||'';for(const[id,i]of Object.entries(o.items||{}))if(i.t>(i.sent||0))st.items[id]={...i,sent:0};localStorage.setItem(KEY,JSON.stringify(st))}}}catch{}
let canSave=true;const save=()=>{if(Object.values(st.items).some(i=>i.path===page[0]))st.seen[page[0]]=1;try{localStorage.setItem(KEY,JSON.stringify(st))}catch{canSave=false}bar()};
const page=C.pages.find(p=>location.pathname.replace(/index\.html$/,'')===C.base+p[0])||C.pages[0];
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n==='on')for(const[x,f]of Object.entries(v))e.addEventListener(x,f);else if(n in e&&typeof v!=='string')e[n]=v;else if(v!=null)e.setAttribute(n,v)}e.append(...k.filter(x=>x!=null));return e};
// ---- 找出可以改的文字與圖片
const LINE='.l,.tale>span,.tate>span';
const textOf=e=>{const c=e.cloneNode(true);$$('time',c).forEach(x=>x.remove());$$('br',c).forEach(x=>x.replaceWith('\n'));$$('.l',c).forEach(x=>x.append('\n'));if(e.matches('.tale,.tate'))[...c.children].forEach(x=>x.matches('.l')||x.append('\n'));return c.textContent.split('\n').map(s=>s.replace(/[ \t]+/g,' ').trim()).filter(Boolean).join('\n')};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
const SEL='h1,h2,h3,p,li,summary,legend,.f>label,.still b,.still small,th,td,a.more,a.plain,.else>span,.reach>span,.steps span',NO='.err,.done,.trap,.chips,.agree,.reach a,time';
const blocks=$$(SEL.split(',').map(s=>'main '+s).join(',')).filter(e=>!e.closest(NO)&&!$(SEL,e)&&textOf(e));
for(const e of blocks){e._o=textOf(e);e._h=e.innerHTML;e.dataset.rv='t'+hash(e._o)}
const pics=$$('main img');for(const i of pics)i.dataset.rvi='p'+(i.getAttribute('src')||'').split('/').pop().replace(/\.\w+$/,'');
const put=(e,t)=>{e.textContent='';const L=t.split('\n');L.forEach((s,n)=>{if(L.length>1||e.matches('.tate'))e.append(el('span',{class:e.matches('.tate')?null:'l'},s));else e.append(s)})};
const paint=()=>{for(const e of blocks){const i=st.items[e.dataset.rv],c=i&&i.now!=null&&i.now!==i.orig;if(c)put(e,i.now||'（刪掉這段）');else if(e._p)e.innerHTML=e._h;e._p=c;e.classList.toggle('rv-c',!!c);e.classList.toggle('rv-n',!!(i&&!c&&i.note))}for(const p of pics)p.classList.toggle('rv-n',!!st.items[p.dataset.rvi])};
// ---- 介面
const root=el('div',{id:'rv'}),shade=el('div',{class:'sh',hidden:true}),panel=el('section',{class:'pn',hidden:true,role:'dialog','aria-label':'審核工具'}),barEl=el('div',{class:'bar'});root.append(shade,panel,barEl);document.body.append(root);document.body.classList.add('rv');
let on=false,onClose=null;
const list=()=>Object.entries(st.items),fresh=()=>list().filter(([,i])=>i.t>(i.sent||0));
const setOn=v=>{on=v;document.body.classList.toggle('rv-on',v);try{sessionStorage.setItem('gj-rv-on',v?'1':'')}catch{}if(v)$$('details').forEach(d=>d.open=true);bar()};
function bar(){const n=list().length;barEl.replaceChildren(el('button',{class:'sw',role:'switch','aria-checked':String(on),on:{click:()=>setOn(!on)}},el('i'),el('span',{},on?'點字就能改':'只是看看')),el('button',{class:'g',on:{click:showList}},n?`已改 ${n} 處`:'修改清單'),el('button',{class:'k',on:{click:showSend}},'送出'))}
const close=()=>{const f=onClose;onClose=null;panel.hidden=shade.hidden=true;$$('.rv-at').forEach(x=>x.classList.remove('rv-at'));f&&f()};
const open=(title,kids,o={})=>{if(!panel.hidden)close();panel.className='pn'+(o.wide?' w':'');shade.className='sh'+(o.wide?' w':'');panel.replaceChildren(el('div',{class:'hd'},el('h4',{},title),el('button',{class:'x',on:{click:close}},'關閉')),...kids);panel.hidden=shade.hidden=false;panel.scrollTop=0;onClose=o.onClose||null};
shade.addEventListener('click',close);addEventListener('keydown',e=>e.key==='Escape'&&!panel.hidden&&close());
const grow=t=>{t.style.height='auto';t.style.height=Math.min(t.scrollHeight+4,innerHeight*.4)+'px'};
function editText(e){const id=e.dataset.rv,old=st.items[id],same=blocks.filter(b=>b.dataset.rv===id);let done=false;
 const ta=el('textarea',{'aria-label':'改成'});ta.value=old?.now??e._o;const note=el('input',{type:'text',placeholder:'例：這個日期不對、想再溫柔一點'});note.value=old?.note||'';
 const live=()=>{grow(ta);const v=ta.value.trim();same.forEach(b=>{if(v===b._o)b.innerHTML=b._h;else put(b,v||'（刪掉這段）');b.classList.toggle('rv-c',v!==b._o);b._p=v!==b._o})};ta.addEventListener('input',live);
 const ok=()=>{done=true;const v=ta.value.trim().replace(/\n{2,}/g,'\n'),n=note.value.trim();if(v===e._o&&!n)delete st.items[id];else st.items[id]={k:'文字',page:page[1],path:page[0],orig:e._o,now:v,note:n,t:Date.now(),sent:old?.sent};save();close()};
 open('改這段文字',[el('p',{class:'m'},'原本'),el('div',{class:'was'},e._o),el('label',{},'改成',ta),el('label',{},'想說明的話（可以不填）',note),el('div',{class:'row'},el('button',{class:'k',on:{click:ok}},'存起來'),el('button',{on:{click:()=>{done=true;delete st.items[id];save();close()}}},'恢復原本'))],{onClose:()=>paint()});
 same.forEach(b=>b.classList.add('rv-at'));grow(ta);if(innerWidth>900)ta.focus();else e.scrollIntoView({block:'start'})}
function editPic(p){const id=p.dataset.rvi,old=st.items[id],a=p.closest('[data-yt]'),what=a?'影片〈'+(a.dataset.name||'').split('　')[0]+'〉':'照片：'+(p.alt||'');let pick=old?.now||'';
 const note=el('textarea',{placeholder:a?'例：換成這一支（貼上 YouTube 連結）':'例：換成雲端資料夾裡的哪一張'});note.value=old?.note||'';const opts=a?['拿掉這支','換一支','歌名或人名有錯']:['換一張','不要這張','裁切調整'];
 const ch=el('div',{class:'row ch'});opts.forEach(o=>ch.append(el('button',{type:'button','aria-pressed':String(o===pick),on:{click:ev=>{pick=pick===o?'':o;$$('button',ch).forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===pick)))}}},o)));
 open(a?'這支影片':'這張照片',[el('img',{class:'th',src:p.currentSrc||p.src,alt:''}),el('p',{class:'m'},what),ch,el('label',{},'想怎麼改',note),el('div',{class:'row'},el('button',{class:'k',on:{click:()=>{const n=note.value.trim();if(pick||n)st.items[id]={k:a?'影片':'照片',page:page[1],path:page[0],orig:what+(a?'（'+a.dataset.yt+'）':''),now:pick,note:n,t:Date.now(),sent:old?.sent};else delete st.items[id];save();paint();close()}}},'存起來'),old?el('button',{on:{click:()=>{delete st.items[id];save();paint();close()}}},'不改了'):null)])}
const url=(p,id)=>C.base+p+(id?'#rv='+id:'');
function pages(){const g=el('div',{class:'pg'});for(const p of C.pages){const n=list().filter(([,i])=>i.path===p[0]).length;g.append(el('a',{href:url(p[0]),class:st.seen[p[0]]?'ok':null,'aria-current':p===page?'page':null},p[1],el('small',{},n?`改了 ${n} 處`:st.seen[p[0]]?'看過了':'還沒看')))}return g}
function items(){return list().sort((a,b)=>a[1].t-b[1].t).map(([id,i])=>el('div',{class:'it'},el('span',{class:'m'},i.page+'・'+i.k+(i.t<=(i.sent||0)?'・已送出':'')),el('del',{},i.orig),i.now!==i.orig?el('ins',{},i.now||(i.k==='文字'?'（刪掉這段）':'')):null,i.note?el('span',{},'說明：'+i.note):null,el('div',{class:'row'},el('button',{on:{click:()=>go(i.path,id)}},'去看這裡'),el('button',{class:'t',on:{click:()=>{delete st.items[id];save();paint();showList()}}},'不改了'))))}
const go=(path,id)=>{if(path===page[0]){close();jump(id)}else location.href=url(path,id)};
function showList(){const n=list().length;open('修改清單',[pages(),n?el('h4',{},`改了 ${n} 處`):el('p',{class:'m'},'還沒有修改。打開左下角的「點字就能改」，再點文章上的文字。'),...items()])}
function textAll(only){const o=['【好約翰 × D&J 合作心得文・修改單】'+(st.who||'')];for(const[q,v]of Object.entries(st.qs))if(v.a||v.n)o.push('・'+C.qs[q][0]+' → '+[v.a,v.n].filter(Boolean).join('：'));for(const[,i]of only)o.push(`\n[${i.page}・${i.k}]\n原本：${i.orig}`+(i.now!==i.orig?`\n改成：${i.now||'（刪掉）'}`:'')+(i.note?`\n說明：${i.note}`:''));if(st.all)o.push('\n整體意見：'+st.all);if(st.go)o.push('\n'+st.go);return o.join('\n')}
function showSend(){const err=el('p',{class:'e',role:'alert'}),who=el('input',{type:'text',autocomplete:'name'});who.value=st.who;who.oninput=()=>{st.who=who.value.trim();save()};const all=el('textarea',{placeholder:'整體感覺、想加的內容，都可以寫在這裡'});all.value=st.all;all.oninput=()=>{st.all=all.value.trim();save()};
 const qs=C.qs.map(([q,opts,path,anchor,must],n)=>{const v=st.qs[n]||(st.qs[n]={}),note=el('input',{type:'text',placeholder:'哪裡要調整？'}),row=el('div',{class:'row ch'});note.value=v.n||'';note.hidden=!must||!v.a||v.a===opts[0];note.oninput=()=>{v.n=note.value.trim();v.t=Date.now();save()};
  opts.forEach(o=>row.append(el('button',{type:'button','aria-pressed':String(v.a===o),on:{click:()=>{v.a=o;v.t=Date.now();if(o===opts[0])v.n='';note.value=v.n||'';note.hidden=!must||o===opts[0];$$('button[aria-pressed]',row).forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===o)));save()}}},o)));row.append(el('button',{class:'t',type:'button',on:{click:()=>{location.href=C.base+path+anchor;if(path===page[0])close()}}},'看這一段'));return el('div',{class:'q'},el('p',{},`${n+1}. ${q}`),row,note)});
 const gog=el('div',{class:'row ch'});['改完就可以發佈','改完想再看一次'].forEach(o=>gog.append(el('button',{type:'button','aria-pressed':String(st.go===o),on:{click:()=>{st.go=o;save();$$('button',gog).forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===o)))}}},o)));
 const btn=el('button',{class:'k',on:{click:()=>send(btn,err)}},'送出給 D&J'),copy=el('button',{class:'t',on:{click:async()=>{const t=textAll(list());try{await navigator.clipboard.writeText(t);copy.textContent='已複製，可以貼到 LINE'}catch{open('長按全選，再複製',[Object.assign(el('textarea',{readonly:''}),{value:t,style:'min-height:50svh'})])}}}},'改用複製文字');
 const left=C.pages.filter(p=>!st.seen[p[0]]&&p!==page).map(p=>p[1]);
 open('送出修改',[el('p',{class:'m'},list().length?`你改了 ${list().length} 處。`:'你還沒有改任何地方，沒有要改也可以直接送出。'),left.length?el('p',{class:'m'},'還沒看的頁面：'+left.join('、')):null,el('h4',{},'請幫我們確認'),...qs,el('label',{},'整體意見（可以不填）',all),el('label',{},'你的名字',who),el('p',{style:'font-weight:500'},'改完之後'),gog,err,el('div',{class:'row'},btn),copy])}
async function send(btn,err){const miss=[];C.qs.forEach((q,n)=>{const v=st.qs[n]||{};if(!v.a)miss.push(`第 ${n+1} 題`);else if(v.a!==q[1][0]&&!v.n&&q[3+1])miss.push(`第 ${n+1} 題要調整的地方`)});if(!st.who)miss.push('你的名字');if(!st.go)miss.push('改完之後要不要再看一次');if(miss.length){err.textContent='還差：'+miss.join('、');err.scrollIntoView({block:'center'});return}
 const f=fresh(),now=Date.now(),rows=[...f.map(([id,i])=>({page:i.page,kind:i.k,orig:i.orig,now:i.now===i.orig?'':(i.now||(i.k==='文字'?'（刪掉這段）':'')),note:i.note,id})),...C.qs.map((q,n)=>({page:'確認事項',kind:'第 '+(n+1)+' 題',orig:q[0],now:st.qs[n].a,note:st.qs[n].n||'',id:'q'+(n+1)})),{page:'整體',kind:'意見',orig:'',now:'',note:st.all||'（沒有）',id:'all'}];
 btn.disabled=true;btn.textContent='送出中…';err.textContent='';
 try{const r=await fetch(C.api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({kind:'review',rev:C.rev,who:st.who,go:st.go,id:C.rev+'-'+now.toString(36)+Math.random().toString(36).slice(2,6),items:rows})}),j=await r.json();if(!j.ok)throw Error(j.error);
  f.forEach(([id])=>{if(st.items[id])st.items[id].sent=now});st.sent.push([now,f.length]);save();open('收到了，謝謝你',[el('p',{},`已經送出 ${f.length} 處修改和確認事項。`),el('p',{class:'m'},'之後還想改，回到這個網址繼續改、再送一次就好。'),el('button',{class:'k',on:{click:close}},'好')],{wide:true})}
 catch(x){btn.disabled=false;btn.textContent='再送一次';err.textContent='沒有送出成功，你改的內容都還在。請再按一次，或按「改用複製文字」貼到 LINE 給我們。'}}
// ---- 點擊：修改模式時攔在最前面，不會跳頁或播放
addEventListener('click',e=>{if(!on||root.contains(e.target))return;const t=e.target.closest?.('[data-rv]');let p=e.target.closest?.('[data-rvi]');if(!t&&!p){const pic=e.target.closest?.('.pic,.hero');p=pic&&$('[data-rvi]',pic)}if(!t&&!p){if(e.target.closest?.('main a,main button,main label,main summary')){e.preventDefault();e.stopImmediatePropagation()}return}e.preventDefault();e.stopImmediatePropagation();t?editText(t):editPic(p)},true);
addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();open('這裡是審核版',[el('p',{},'表單在審核版不會真的送出，正式上線後才會開放。')],{wide:true})},true);
addEventListener('scroll',()=>{if(!st.seen[page[0]]&&scrollY+innerHeight>document.documentElement.scrollHeight*.72){st.seen[page[0]]=1;save()}},{passive:true});
const jump=id=>{const e=$(`[data-rv="${CSS.escape(id)}"],[data-rvi="${CSS.escape(id)}"]`);if(!e)return;const d=e.closest('details');if(d)d.open=true;setTimeout(()=>{e.scrollIntoView({block:'center'});e.classList.add('rv-at');setTimeout(()=>e.classList.remove('rv-at'),2600)},250)};
paint();let was='';try{was=sessionStorage.getItem('gj-rv-on')}catch{}setOn(was==='1');if(location.hash.startsWith('#rv='))jump(decodeURIComponent(location.hash.slice(4)));
if(!st.intro)open('合作心得文・審核版',[el('p',{},'已經照你送出的修改更新好了，這是文章放上官網後的樣子。還想改哪裡，直接點那裡就好：'),el('p',{},'・點文字：直接改字，馬上看到結果'),el('p',{},'・想整段拿掉：把字清空再存起來'),el('p',{},'・全部看完，按右下角「送出」'),el('p',{class:'m'},'改到一半可以先離開，用同一支手機或電腦回來會接著改。'),el('div',{class:'row'},el('button',{class:'k',on:{click:()=>{st.intro=1;save();close();setOn(true)}}},'開始改'),el('button',{on:{click:()=>{st.intro=1;save();close()}}},'先看看'))],{wide:true});
if(!canSave)barEl.prepend(el('span',{class:'e'},'這個瀏覽器不能存草稿，請用一般模式開啟'));
}
