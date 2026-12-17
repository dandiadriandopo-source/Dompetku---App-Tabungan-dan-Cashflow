const $=s=>document.querySelector(s);
const KEY='dompetku-v1';
const DEF=[['Makan & minum','#2563eb'],['Transportasi','#0b3d91'],['Tagihan','#3b78f0'],['Belanja','#6e9af2'],['Hiburan','#e8747c'],['Lainnya','#a9c4e6']].map(([name,color],i)=>({id:'c'+i,name,color}));
const fresh=()=>({cats:structuredClone(DEF),tx:[]});
let db=fresh();
// Penyimpanan: IndexedDB. Data lama di localStorage dipindahkan otomatis saat pertama buka.
let idb=null, queue=Promise.resolve();
function openDB(){return new Promise((ok,no)=>{const r=indexedDB.open('dompetku',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function idbGet(){return new Promise((ok,no)=>{const r=idb.transaction('kv').objectStore('kv').get(KEY);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function idbPut(v){return new Promise((ok,no)=>{const t=idb.transaction('kv','readwrite');t.objectStore('kv').put(v,KEY);t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}
async function load(){
 try{idb=await openDB();let s=await idbGet();
  if(s===undefined){try{const o=JSON.parse(localStorage.getItem(KEY));if(valid(o)){await idbPut(o);s=o}}catch{}}
  if(s!==undefined){if(!valid(s))throw new Error('data rusak');db=s}
  navigator.storage?.persist?.();return true;
 }catch(e){document.body.innerHTML='<p style="padding:30px;text-align:center">Database tidak bisa dibuka. Tutup lalu buka lagi aplikasinya. Data kamu tidak diubah.</p>';return false}
}
function valid(s){return s&&Array.isArray(s.cats)&&s.cats.length&&Array.isArray(s.tx)
 &&s.cats.every(c=>(c.kw===undefined||typeof c.kw=='string')&&/^[\w-]+$/.test(c.id)&&typeof c.name=='string'&&/^#[0-9a-f]{6}$/i.test(c.color))
 &&(s.rem===undefined||(Array.isArray(s.rem)&&s.rem.every(x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x))))&&s.tx.every(t=>/^[\w-]+$/.test(t.id)&&t.type in TYPES()&&Number.isSafeInteger(t.amt)&&t.amt>0&&/^\d{4}-\d{2}-\d{2}$/.test(t.date))}
function TYPES(){return{expense:'Pengeluaran',income:'Gaji / masuk',save:'Nabung',withdraw:'Tarik'}}
function persist(){const snap=structuredClone(db);queue=queue.then(()=>idbPut(snap)).catch(()=>alert('Data gagal disimpan. Cek sisa penyimpanan HP kamu.'))}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>(n<0?'-':'')+'Rp'+Math.abs(n).toLocaleString('id-ID');
const now=new Date(), p2=n=>String(n).padStart(2,'0');
const today=`${now.getFullYear()}-${p2(now.getMonth()+1)}-${p2(now.getDate())}`;
let month=today.slice(0,7), view='home', filter='', editing=null, type='expense';
const VIEWS={home:'Dashboard',tx:'Transaksi',save:'Tabungan',set:'Kategori',pref:'Setelan'};
const TITLES={...VIEWS,about:'Tentang aplikasi'};
const inMonth=()=>db.tx.filter(t=>t.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date));
const sum=(l,k)=>l.reduce((s,t)=>s+(t.type==k?t.amt:0),0);
const catOf=id=>db.cats.find(c=>c.id==id)||{name:'Tanpa kategori',color:'#a9c4e6'};
const card=(t,body,extra='',cls='')=>`<section class="c ${cls}"><div class="h"><h2>${t}</h2>${extra}</div>${body}</section>`;
function rows(l){return l.length?l.map(t=>{const plus=t.type=='income'||t.type=='withdraw';return`<div class="row"><div class="d"><b>${esc(t.type=='expense'?catOf(t.cat).name:TYPES()[t.type])}</b><span>${t.date.split('-').reverse().join('/')}${t.note?' · '+esc(t.note):''}</span></div><span class="a ${plus?'pos':'neg'}">${plus?'+':'-'}${rp(t.amt)}</span><button data-edit="${t.id}" aria-label="Ubah">✎</button><button data-del="${t.id}" aria-label="Hapus">✕</button></div>`}).join(''):'<div class="empty">Belum ada catatan.<br><button class="primary" data-add>+ Catat sekarang</button></div>'}
function home(){const l=inMonth(),inc=sum(l,'income'),exp=sum(l,'expense'),sv=sum(l,'save')-sum(l,'withdraw');
 const by={};l.forEach(t=>{if(t.type=='expense')by[t.cat]=(by[t.cat]||0)+t.amt});
 const cs=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 const k=(n,v,c='')=>`<div class="c ${c}"><small>${n}</small><b class="n">${rp(v)}</b></div>`;
 return`<div class="grid"><div class="kpis">${k('Sisa cash flow',inc-exp-sv,'hero')}${k('Pemasukan',inc)}${k('Pengeluaran',exp)}${k('Nabung bersih',sv)}</div>
 ${card('Cash flow bulan ini','<div class="lg"><span><i style="background:#2563eb"></i>Saldo berjalan</span><span><i style="background:#e8747c"></i>Pengeluaran harian</span></div><svg class="chart" id="chart" role="img" aria-label="Grafik cash flow harian"></svg><div class="tip" id="tip">Sentuh grafik untuk lihat detail per tanggal</div>')}
 ${card('Pengeluaran per kategori',cs.length?`<div class="top-cat"><span>Paling banyak di</span><b>${esc(catOf(cs[0][0]).name)}</b><span>${rp(cs[0][1])} (${Math.round(cs[0][1]/exp*100)}% dari pengeluaran)</span></div>`+cs.map(([id,v])=>`<div class="cat"><div><span>${esc(catOf(id).name)}</span><b>${rp(v)}</b></div><div class="track"><i style="width:${v/cs[0][1]*100}%;background:${catOf(id).color}"></i></div></div>`).join(''):'<div class="empty">Belum ada pengeluaran bulan ini</div>')}
 ${card('Transaksi terbaru',rows(l.slice(0,5)),'','wide')}</div>`}
function chart(){const s=$('#chart');if(!s)return;const l=inMonth(),[y,m]=month.split('-').map(Number),n=new Date(y,m,0).getDate();
 const bal=[],ex=Array(n).fill(0),d=Array(n).fill(0);
 l.forEach(t=>{const i=+t.date.slice(8)-1;if(i<0||i>=n)return;d[i]+=(t.type=='income'||t.type=='withdraw'?1:-1)*t.amt;if(t.type=='expense')ex[i]+=t.amt});
 d.reduce((a,v,i)=>bal[i]=a+v,0);
 const W=s.clientWidth,T=10,B=180,L=4,lo=Math.min(0,...bal),hi=Math.max(1,...bal,...ex),Y=v=>B-(v-lo)/(hi-lo)*(B-T),w=(W-2*L)/n,X=i=>L+(i+.5)*w;
 let h='<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#2563eb" stop-opacity=".14"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></linearGradient></defs>';
 h+=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--p)"/>`;
 ex.forEach((v,i)=>{if(v)h+=`<rect x="${X(i)-w*.3}" y="${Y(v)}" width="${w*.6}" height="${Y(0)-Y(v)}" rx="${Math.min(5,w*.3)}" fill="#e8747c" opacity=".75"/>`});
 const path=bal.reduce((a,v,i)=>{if(!i)return`M${X(0)},${Y(v)}`;const c=(X(i-1)+X(i))/2;return a+`C${c},${Y(bal[i-1])} ${c},${Y(v)} ${X(i)},${Y(v)}`},'');
 h+=`<path d="${path}L${X(n-1)},${Y(0)}L${X(0)},${Y(0)}Z" fill="url(#g)"/><path d="${path}" fill="none" stroke="#2563eb" stroke-width="1.8"/>`;
 [0,Math.floor(n/2),n-1].forEach(i=>h+=`<text x="${X(i)}" y="203" font-size="11" fill="var(--m)" text-anchor="${i?i==n-1?'end':'middle':'start'}">${i+1}</text>`);
 s.innerHTML=h+'<g id="cur"></g>';
 s.onpointermove=s.onpointerdown=e=>{const i=Math.max(0,Math.min(n-1,Math.floor((e.clientX-s.getBoundingClientRect().left-L)/w)));
  $('#cur').innerHTML=`<line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${B}" stroke="var(--t)" stroke-dasharray="2 3"/><circle cx="${X(i)}" cy="${Y(bal[i])}" r="4.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>`;
  $('#tip').textContent=`Tanggal ${i+1}: saldo ${rp(bal[i])}, pengeluaran ${rp(ex[i])}`}}
function txView(){const l=inMonth().filter(t=>!filter||t.type==filter);
 return card('Semua transaksi',`<div class="seg" style="overflow-x:auto">${[['','Semua'],...Object.entries(TYPES())].map(([k,v])=>`<button data-filter="${k}" class="${filter==k?'on':''}">${v}</button>`).join('')}</div>${rows(l)}`)}
function saveView(){const all=sum(db.tx,'save')-sum(db.tx,'withdraw'),l=inMonth().filter(t=>t.type=='save'||t.type=='withdraw');
 return`<div class="grid"><div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="c hero"><small>Total tabungan (semua bulan)</small><b class="n">${rp(all)}</b></div><div class="c"><small>Nabung bersih bulan ini</small><b class="n">${rp(sum(l,'save')-sum(l,'withdraw'))}</b></div></div>
 ${card('Riwayat tabungan bulan ini',rows(l),'<div class="acts"><button class="soft" data-add="withdraw">Tarik</button><button class="add" data-add="save">+ Nabung</button></div>','wide')}</div>`}
function setView(){return`<div class="stack">${card('Kategori pengeluaran',`<form class="inline" id="catform"><input type="color" id="ccolor" value="#2563eb" aria-label="Warna kategori"><input id="cname" placeholder="Nama kategori baru" maxlength="40" aria-label="Nama kategori baru" required><button class="add">Tambah</button></form>${db.cats.map(c=>`<div class="row"><div class="d"><b><i class="dot" style="background:${c.color}"></i>${esc(c.name)}</b></div><button data-kw="${c.id}">Kata kunci</button><button data-ren="${c.id}" aria-label="Ubah nama">✎</button><button data-delcat="${c.id}" aria-label="Hapus kategori">✕</button></div>`).join('')}`)}</div>`}
function prefView(){const t=themePref(),r=db.rem||[];return`<div class="stack">
 ${card('Tampilan',`<div class="seg theme">${[['system','Ikut HP'],['light','Terang'],['dark','Gelap']].map(([k,v])=>`<button data-theme-set="${k}" class="${t==k?'on':''}">${v}</button>`).join('')}</div>`)}
 ${card('Pengingat catat keuangan',`<form class="inline" id="remform"><input type="time" id="remtime" value="20:00" aria-label="Jam pengingat" required><button class="add">Tambah</button></form>${r.map(x=>`<div class="row"><div class="d"><b>${x}</b><span>Setiap hari</span></div><button data-remdel="${x}" aria-label="Hapus pengingat ${x}">✕</button></div>`).join('')||'<p class="muted">Belum ada pengingat.</p>'}${native()?'<div class="acts" style="margin-top:12px"><button class="soft" id="remtest">Tes notifikasi</button></div>':'<p class="muted">Notifikasi hanya muncul di aplikasi Android.</p>'}`)}
 ${card('Backup data',`<p class="muted">Data tersimpan di perangkat ini saja. Backup rutin supaya aman kalau ganti HP atau data browser terhapus.</p><div class="acts"><button class="soft" id="export">Unduh backup</button><button class="soft" id="import">Pulihkan backup</button><input type="file" id="file" accept=".json,application/json" hidden></div><div class="h" style="margin:22px 0 4px"><h2>Coba aplikasinya</h2></div><p class="muted">Isi data contoh di bulan ini, atau hapus semua untuk mulai dari nol.</p><div class="acts"><button class="soft" id="demo">Isi data contoh</button><button class="soft neg" id="wipe">Hapus semua data</button></div>`)}
 ${card('Lainnya','<div class="acts"><button class="soft" data-view="about">Tentang aplikasi</button></div>')}</div>`}
function aboutView(){return`<div class="stack"><section class="c about"><img src="logo.png" alt="Logo Mizan" width="96" height="96"><h3>Mizan</h3><small>Versi 1.1</small>
 <p>Mizan berarti timbangan atau keseimbangan. Aplikasi ini membantu kamu mencatat pemasukan, pengeluaran, dan tabungan, termasuk dari scan bukti bayar. Semua data tersimpan di HP kamu.</p>
 <p>Developer</p><a class="add" href="https://instagram.com/dedaneevaca" target="_blank" rel="noopener">Instagram @dedaneevaca</a>
 <div class="acts" style="justify-content:center;margin-top:16px"><button class="soft" data-view="pref">Kembali</button></div></section></div>`}
const native=()=>!!window.Capacitor?.isNativePlatform?.();
function themePref(){try{const t=localStorage.getItem('mizan-theme');return['light','dark'].includes(t)?t:'system'}catch{return'system'}}
const darkMq=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(t=themePref()){const d=t=='dark'||(t=='system'&&darkMq.matches);
 document.documentElement.dataset.theme=d?'dark':'light';
 document.querySelector('meta[name=theme-color]').content=d?'#0f1115':'#f4f5f8';
 if(native())window.Capacitor.nativePromise('SystemBars','setStyle',{style:d?'DARK':'LIGHT'}).catch(()=>{})}
darkMq.addEventListener('change',()=>applyTheme());
const LN=(m,o={})=>window.Capacitor.nativePromise('LocalNotifications',m,o);
async function allowNotif(){let p=await LN('checkPermissions');if(p.display!='granted')p=await LN('requestPermissions');
 if(p.display!='granted'){alert('Izin notifikasi belum aktif. Nyalakan di Pengaturan HP > Aplikasi > Mizan > Notifikasi.');return false}return true}
let remQueue=Promise.resolve();
function syncReminders(){if(!native())return;remQueue=remQueue.then(async()=>{
 const p=await LN('getPending');const old=p.notifications.filter(n=>n.id>=1000&&n.id<2500);
 if(old.length)await LN('cancel',{notifications:old.map(n=>({id:n.id}))});
 const r=db.rem||[];if(!r.length||!await allowNotif())return;
 await LN('schedule',{notifications:r.map(x=>{const[h,m]=x.split(':').map(Number);return{id:1000+h*60+m,title:'Waktunya catat keuangan',body:'Ada pengeluaran atau pemasukan hari ini? Catat di Mizan yuk.',schedule:{on:{hour:h,minute:m},allowWhileIdle:true}}})});
}).catch(e=>alert('Pengingat gagal dipasang: '+(e?.message||e)))}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.themeSet){try{localStorage.setItem('mizan-theme',b.dataset.themeSet)}catch{}applyTheme(b.dataset.themeSet);render();
  document.querySelectorAll('[data-theme-set]').forEach(x=>x.classList.toggle('on',x==document.querySelector(`[data-theme-set="${b.dataset.themeSet}"]`)))}
 else if(b.dataset.remdel){db.rem=db.rem.filter(x=>x!=b.dataset.remdel);persist();render();syncReminders()}
 else if(b.id=='remtest'){try{if(await allowNotif())await LN('schedule',{notifications:[{id:999,title:'Tes pengingat Mizan',body:'Notifikasi sudah jalan.'}]})}catch(x){alert('Tes gagal: '+(x?.message||x))}}
});
function render(){$('#month').value=month;$('#title').textContent=TITLES[view];
 $('#cta').hidden=!['home','tx','save'].includes(view);
 document.querySelector('.month').hidden=!['home','tx','save'].includes(view);
 $('#nav').innerHTML=Object.entries(VIEWS).map(([k,v])=>`<button data-view="${k}" class="${view==k||(view=='about'&&k=='pref')?'on':''}">${v}</button>`).join('');
 $('#view').innerHTML={home,tx:txView,save:saveView,set:setView,pref:prefView,about:aboutView}[view]();chart()}
function drawTypes(){$('#types').innerHTML=Object.entries(TYPES()).map(([k,v])=>`<button type="button" data-type="${k}" class="${type==k?'on':''}">${v}</button>`).join('');$('#catwrap').hidden=type!='expense'}
function open_(t,k='expense'){clearScan();editing=t?t.id:null;type=t?t.type:k;$('#ftitle').textContent=t?'Ubah catatan':'Catat baru';
 $('#amt').value=t?t.amt.toLocaleString('id-ID'):'';$('#note').value=t?.note||'';$('#date').value=t?t.date:(month==today.slice(0,7)?today:month+'-01');
 $('#cat').innerHTML=db.cats.map(c=>`<option value="${c.id}" ${t?.cat==c.id?'selected':''}>${esc(c.name)}</option>`).join('');
 $('#err').textContent='';drawTypes();$('#dlg').showModal()}
let previewUrl=null, scanId=0;
function clearScan(){$('#scaninfo').hidden=true;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null}
async function scan(file){const id=++scanId;$('#busy').showModal();let r=null;
 try{const text=await Promise.race([readReceipt(file),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),90000))]);r=parseReceipt(text,db.cats,today)}catch(e){console.warn(e)}
 if(id!=scanId)return;
 $('#busy').close();showResult(file,r)}
function showResult(file,r){open_(null,'expense');
 previewUrl=URL.createObjectURL(file);$('#preview').src=previewUrl;$('#scaninfo').hidden=false;
 $('#cat').insertAdjacentHTML('afterbegin','<option value="">Pilih kategori</option>');$('#cat').value=r?.cat||'';
 $('#amt').value=r?.amt?r.amt.toLocaleString('id-ID'):'';$('#date').value=r?.date||'';$('#note').value=r?.note||'';
 const miss=[];if(!r?.amt)miss.push('nominal');if(!r?.cat)miss.push('kategori');if(!r?.date)miss.push('tanggal');
 $('#scanmsg').textContent=!r?'Bukti bayar tidak bisa dibaca. Silakan isi sendiri.':miss.length?'Aku belum yakin soal '+miss.join(', ')+'. Tolong isi sendiri ya, dan cek yang lainnya.':'Semua terbaca. Cek dulu sebelum simpan.';}
$('#cancel').onclick=()=>{scanId++;$('#busy').close();open_(null,'expense')};
$('#busy').addEventListener('cancel',()=>scanId++);
function demo(){const a=(type,amt,day,note,cat)=>db.tx.push({id:uid(),type,amt,date:`${month}-${p2(day)}`,note,cat});
 a('income',7500000,1,'Gaji bulanan');a('save',1500000,2,'Dana darurat');a('expense',1200000,3,'Kos','c2');a('expense',85000,4,'Makan siang','c0');a('expense',350000,6,'Bensin','c1');a('expense',640000,8,'Belanja bulanan','c3');a('expense',920000,10,'Makan 1 minggu','c0');a('expense',180000,12,'Nonton','c4');a('expense',760000,15,'Makan & kopi','c0');a('income',800000,16,'Freelance');a('expense',275000,17,'Internet','c2')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if('add' in D)open_(null,D.add||'expense');
 else if('close' in D)$('#dlg').close();
 else if(D.type){type=D.type;drawTypes()}
 else if(D.view){view=D.view;render();scrollTo(0,0)}
 else if(D.month){const[y,m]=month.split('-').map(Number),d=new Date(y,m-1+ +D.month,1);month=`${d.getFullYear()}-${p2(d.getMonth()+1)}`;render()}
 else if('filter' in D){filter=D.filter;render()}
 else if(D.edit)open_(db.tx.find(t=>t.id==D.edit));
 else if(D.del){if(confirm('Hapus catatan ini?')){db.tx=db.tx.filter(t=>t.id!=D.del);persist();render()}}
 else if(D.ren){const c=db.cats.find(c=>c.id==D.ren),n=prompt('Nama kategori',c.name)?.trim();if(n){c.name=n;persist();render()}}
 else if('scan' in D){$('#scanfile').value='';$('#scanfile').click()}
 else if(D.kw){const c=db.cats.find(c=>c.id==D.kw),n=prompt('Kata kunci untuk scan otomatis, pisahkan dengan koma.\nMisal: ayam gepuk, kopi kenangan',c.kw??KW[c.id]??'');if(n!==null){c.kw=n;persist();render()}}
 else if(D.delcat){if(db.cats.length<2)return alert('Minimal harus ada satu kategori.');if(db.tx.some(t=>t.type=='expense'&&t.cat==D.delcat))return alert('Kategori ini masih dipakai di transaksi. Pindahkan atau hapus transaksinya dulu.');if(confirm('Hapus kategori ini?')){db.cats=db.cats.filter(c=>c.id!=D.delcat);persist();render()}}
 else if(b.id=='export'){if(window.Capacitor?.isNativePlatform?.())return nativeExport();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download=`mizan-backup-${today}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 else if(b.id=='import')$('#file').click();
 else if(b.id=='demo'){if(!inMonth().length||confirm('Bulan ini sudah ada data. Tetap tambahkan data contoh?')){demo();persist();view='home';render()}}
 else if(b.id=='wipe'){if(confirm('Hapus SEMUA data? Ini tidak bisa dibatalkan.')){db=fresh();persist();render();syncReminders()}}
});
document.addEventListener('change',async e=>{
 if(e.target.id=='scanfile'&&e.target.files[0])return scan(e.target.files[0]);
 if(e.target.id=='month'&&e.target.value){month=e.target.value;render()}
 if(e.target.id=='file'&&e.target.files[0]){try{const s=JSON.parse(await e.target.files[0].text());if(!valid(s))throw 0;if(confirm('Data sekarang akan diganti dengan isi backup. Lanjut?')){db=s;persist();render();syncReminders()}}catch{alert('File backup tidak valid.')}}
});
document.addEventListener('input',e=>{if(e.target.id=='amt'){const n=e.target.value.replace(/\D/g,'').slice(0,13);e.target.value=n?(+n).toLocaleString('id-ID'):''}});
document.addEventListener('submit',e=>{e.preventDefault();
 if(e.target.id=='remform'){const v=$('#remtime').value.slice(0,5);if(!v)return;db.rem=[...new Set([...(db.rem||[]),v])].sort();persist();render();syncReminders();return}
 if(e.target.id=='catform'){const n=$('#cname').value.trim();if(!n)return;db.cats.push({id:uid(),name:n,color:$('#ccolor').value});persist();render();return}
 const amt=+$('#amt').value.replace(/\D/g,''),date=$('#date').value;
 if(!amt)return $('#err').textContent='Nominal harus lebih dari 0.';
 if(type=='expense'&&!$('#cat').value)return $('#err').textContent='Pilih kategori dulu.';
 const t={id:editing||uid(),type,amt,date,note:$('#note').value.trim()};if(type=='expense')t.cat=$('#cat').value;
 db.tx=db.tx.filter(x=>x.id!=t.id).concat(t);persist();month=date.slice(0,7);$('#dlg').close();render()});
async function nativeExport(){try{const C=window.Capacitor,r=await C.nativePromise('Filesystem','writeFile',{path:`mizan-backup-${today}.json`,data:JSON.stringify(db),directory:'CACHE',encoding:'utf8'});await C.nativePromise('Share','share',{title:'Backup Mizan',files:[r.uri]})}catch(e){if(!/cancel/i.test(e?.message||''))alert('Backup gagal: '+(e?.message||e))}}
addEventListener('resize',chart);
applyTheme();
load().then(ok=>{if(ok){render();if(db.rem?.length)syncReminders()}setTimeout(()=>$('#splash')?.classList.add('gone'),ok?1400:0)});
if('serviceWorker' in navigator&&!window.Capacitor?.isNativePlatform?.()&&location.protocol!='file:')navigator.serviceWorker.register('sw.js');
