const pages = ['home','tool','stats','contacts','about'];
const drawer = document.getElementById('navDrawer'), scrim = document.getElementById('scrim');
const topbar = document.getElementById('topbar');
let lastY = window.scrollY, hideTimer, touchStart = null;
const store = {views:Number(localStorage.getItem('as_views')||0), copied:Number(localStorage.getItem('as_copied')||0), activity:JSON.parse(localStorage.getItem('as_activity')||'[]')};
function save(){localStorage.setItem('as_views',store.views);localStorage.setItem('as_copied',store.copied);localStorage.setItem('as_activity',JSON.stringify(store.activity.slice(0,12)))}
function log(text){store.activity.unshift({text,time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})});store.activity=store.activity.slice(0,12);save();renderStats()}
function openMenu(){drawer.classList.add('open');scrim.classList.add('show');drawer.setAttribute('aria-hidden','false')}
function closeMenu(){drawer.classList.remove('open');scrim.classList.remove('show');drawer.setAttribute('aria-hidden','true')}
function go(page){if(!pages.includes(page))return;pages.forEach(p=>document.getElementById('page-'+p).classList.toggle('active',p===page));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));closeMenu();window.scrollTo({top:0,behavior:'smooth'});store.views++;save();renderStats();log('membuka halaman '+page);history.replaceState(null,'','#'+page)}
document.getElementById('homeToggle').addEventListener('click',openMenu);
document.getElementById('closeMenu').addEventListener('click',closeMenu);scrim.addEventListener('click',closeMenu);
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
window.addEventListener('scroll',()=>{const y=window.scrollY;if(y>lastY&&y>100){topbar.classList.add('hidden');topbar.classList.remove('compact')}else if(y<lastY){topbar.classList.remove('hidden');topbar.classList.toggle('compact',y>30)}lastY=y});
const message=document.getElementById('message'), charCount=document.getElementById('charCount'), feedback=document.getElementById('toolFeedback');
message.addEventListener('input',()=>charCount.textContent=message.value.length+' / 500');
document.getElementById('copyMessage').addEventListener('click',async()=>{if(!message.value.trim()){feedback.textContent='tulis pesan terlebih dahulu.';return}try{await navigator.clipboard.writeText(message.value.trim());store.copied++;save();log('menyalin pesan');feedback.textContent='pesan berhasil disalin. kirim secara manual melalui NGL.'}catch(e){message.select();feedback.textContent='tekan lama teks lalu pilih salin.'}});
document.getElementById('openNgl').addEventListener('click',()=>{const raw=document.getElementById('nglUrl').value.trim();try{const u=new URL(raw);if(u.protocol!=='https:'||u.hostname!=='ngl.link'||!u.pathname.split('/').filter(Boolean)[0])throw Error();window.open(u.href,'_blank','noopener');log('membuka tautan NGL')}catch(e){feedback.textContent='masukkan tautan https://ngl.link/username yang valid.'}});
function renderStats(){document.getElementById('pageViews').textContent=store.views;document.getElementById('copiedCount').textContent=store.copied;const list=document.getElementById('activityList');list.innerHTML=store.activity.length?store.activity.map(a=>`<div class="activity-item"><span>${escapeHtml(a.text)}</span><time>${a.time}</time></div>`).join(''):'<p class="empty-state">belum ada aktivitas. mulai jelajahi website ini.</p>'}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.getElementById('resetStats').addEventListener('click',()=>{store.views=0;store.copied=0;store.activity=[];save();renderStats()});
let seconds=0;setInterval(()=>{seconds++;document.getElementById('sessionTime').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')},1000);
renderStats();
const initial=location.hash.slice(1);if(pages.includes(initial))go(initial);
// Hold a menu tile, then drag across tiles to preview/select a destination.
const hint=document.getElementById('dragHint');let holdTimer=null, dragging=false, currentTile=null;
document.querySelectorAll('.nav-item').forEach(tile=>{
 tile.addEventListener('pointerdown',e=>{currentTile=tile;holdTimer=setTimeout(()=>{dragging=true;hint.classList.add('show');tile.classList.add('selected');try{tile.setPointerCapture(e.pointerId)}catch(_){}},420)});
 tile.addEventListener('pointermove',e=>{if(!dragging)return;const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.nav-item');if(el){document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('selected'));el.classList.add('selected');currentTile=el}});
 tile.addEventListener('pointerup',()=>{clearTimeout(holdTimer);if(dragging&&currentTile){const target=currentTile.dataset.page;dragging=false;hint.classList.remove('show');go(target)}});
 tile.addEventListener('pointercancel',()=>{clearTimeout(holdTimer);dragging=false;hint.classList.remove('show')});
});
