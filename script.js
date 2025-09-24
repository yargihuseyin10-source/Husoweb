/* Full JS: products, cart, modal, huso chatbot, gallery, countdown, admin demo */
const inMemory = {}; function safeSet(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){ inMemory[k]=v; } } function safeGet(k,f){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):f; }catch(e){ return inMemory[k]??f; } }

let PRODUCTS = safeGet('prod_demo_v2', null);
if(!PRODUCTS){ PRODUCTS = [{id:1,name:"iPhone 12 - 64GB",brand:"iPhone",price:8500,desc:"Garantili, temiz ikinci el.",new:true,stock:3},{id:2,name:"Samsung S21 - 128GB",brand:"Samsung",price:7200,desc:"Performant Samsung S21.",new:false,stock:5},{id:3,name:"Xiaomi Mi 11 - 128GB",brand:"Xiaomi",price:6000,desc:"Uygun fiyat performans",new:false,stock:2},{id:4,name:"iPhone 11 - 64GB",brand:"iPhone",price:6500,desc:"Bakımlı iPhone 11.",new:false,stock:4},{id:5,name:"Samsung A52 - 128GB",brand:"Samsung",price:4200,desc:"Günlük kullanım için ideal.",new:false,stock:6},{id:6,name:"Huawei P40 - 128GB",brand:"Huawei",price:5200,desc:"İyi durumda, test edildi.",new:false,stock:3},{id:7,name:"OnePlus 9 - 128GB",brand:"OnePlus",price:8200,desc:"Hızlı performans, temiz.",new:true,stock:2},{id:8,name:"Google Pixel 5 - 128GB",brand:"Google",price:7600,desc:"Temiz, garantili.",new:false,stock:4}]; safeSet('prod_demo_v2', PRODUCTS); }

let REVIEWS = safeGet('rev_demo_v2', null) || [{id:1,name:"Ahmet Y",text:"Telefonum aynı gün tamir edildi, çok memnun kaldım.",rating:5},{id:2,name:"Elif K",text:"Parçalar orijinal gibiydi, servis hızlı.",rating:5},{id:3,name:"Murat D",text:"İkinci el cihazım tertemiz geldi.",rating:4}];
let POSTS = safeGet('posts_demo_v2', null) || [{id:1,title:"Batarya Ömrünü Uzatma",excerpt:"Basit alışkanlıklarla batarya sağlığınızı koruyun."},{id:2,title:"Ekran Koruma Rehberi",excerpt:"Hangi koruyucu tercihi daha iyi?"},{id:3,title:"Yedek Parça Kalitesi",excerpt:"Orijinal ve OEM farkları."}];
let CART = safeGet('cart_demo_v2', []);
let lang = safeGet('lang_demo_v2','tr'); let themeLight = safeGet('theme_demo_v2', false);
let productsPage = 1; const pageSize = 8;
const $ = id => document.getElementById(id);
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function currency(n){ const parts = Number(n).toFixed(2).split('.'); let int = parts[0], dec = parts[1]; let out=''; for(let i=int.length-1,c=0;i>=0;i--){ out=int[i]+out; c++; if(c===3 && i!==0){ out='.'+out; c=0; } } return out+','+dec+' ₺'; }
function toast(msg,ms=2200){ const t=$('toast'); t.innerText=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',ms); }

function populateFilters(){ const sel=$('filterBrand'); sel.innerHTML='<option value="">Tümü</option>'; Array.from(new Set(PRODUCTS.map(p=>p.brand))).forEach(b=>{ const o=document.createElement('option'); o.value=b; o.textContent=b; sel.appendChild(o); }); }
function highlight(text, query){ if(!query) return escapeHtml(text); const regex = new RegExp('('+query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'); return escapeHtml(text).replace(regex, '<mark>$1</mark>'); }

function renderProducts(page=1){
  const grid = $('productsGrid'); grid.innerHTML='';
  let list = PRODUCTS.slice();
  const q = ($('filterSearch') && $('filterSearch').value || '').trim().toLowerCase();
  const brand = $('filterBrand')? $('filterBrand').value : '';
  const sort = $('sortBy')? $('sortBy').value : 'new';
  if(q) list = list.filter(p => (p.name + ' ' + p.brand + ' ' + p.desc).toLowerCase().includes(q));
  if(brand) list = list.filter(p => p.brand === brand);
  if(sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
  if(sort === 'price-desc') list.sort((a,b)=>b.price-a.price);
  if(sort === 'new') list.sort((a,b)=> (b.new?1:0) - (a.new?1:0) );
  const end = page * pageSize; const pageList = list.slice(0,end);
  pageList.forEach(p=>{
    const card = document.createElement('div'); card.className='product';
    const disabled = p.stock<=0 ? 'disabled' : '';
    const stockText = p.stock>0 ? `<div class="small-muted">Stok: ${p.stock}</div>` : `<div class="badge-new" style="background:#b91c1c">TÜKENDİ</div>`;
    card.innerHTML = `
      <div class="product-media"><img src="https://via.placeholder.com/300x200?text=${encodeURIComponent(p.brand)}" alt="${escapeHtml(p.name)}" style="width:100%;height:100%;object-fit:cover;border-radius:6px;"></div>
      <div class="product-body">
        <div style="display:flex;justify-content:space-between;align-items:start">
          <div>
            <div class="product-title">${highlight(p.name,q)}</div>
            <div class="small-muted" style="margin-top:6px">${highlight(p.brand,q)} · ${highlight(p.desc,q)}</div>
            ${stockText}
          </div>
          <div style="text-align:right">
            <div class="price">${currency(p.price)}</div>
            ${p.new?'<div style="margin-top:6px"><span class="badge-new">YENİ</span></div>':''}
          </div>
        </div>
        <div class="product-actions" style="margin-top:12px">
          <button class="btn btn-ghost" onclick="openProduct(${p.id})">Detay</button>
          <button class="btn btn-primary" onclick="addToCart(${p.id})" ${disabled}>Sepete Ekle</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
  const loadBtn = $('loadMoreBtn'); if(loadBtn) loadBtn.style.display = PRODUCTS.length > end ? 'inline-block' : 'none';
}

function openProduct(id){ const p = PRODUCTS.find(x=>x.id===id); if(!p){ toast('Ürün bulunamadı'); return; } const html = `
  <div style="display:flex;gap:12px;flex-wrap:wrap">
    <div style="flex:1;min-width:220px"><img src="https://via.placeholder.com/420x300?text=${encodeURIComponent(p.name)}" style="width:100%;border-radius:8px"></div>
    <div style="flex:1;min-width:220px">
      <h3 style="margin:0">${escapeHtml(p.name)}</h3>
      <p class="small-muted">${escapeHtml(p.desc)}</p>
      <p style="color:var(--accent);font-weight:900">${currency(p.price)}</p>
      <div style="margin-top:12px;display:flex;gap:8px"><button class="btn btn-primary" onclick="addToCart(${p.id}); closeModal();">Sepete Ekle</button><button class="btn btn-ghost" onclick="closeModal()">Kapat</button></div>
    </div>
  </div>
`; openModal('Ürün Detayı', html); }

function saveCart(){ safeSet('cart_demo_v2', CART); }
function updateFab(){ $('fabCount').innerText = CART.reduce((s,i)=>s+i.qty,0); }
function addToCart(productId){ const p = PRODUCTS.find(x=>x.id===productId); if(!p){ toast('Ürün bulunamadı'); return; } const ex = CART.find(c=>c.id===p.id); if(ex) ex.qty++; else CART.push({id:p.id,name:p.name,price:p.price,qty:1}); saveCart(); renderCartPanel(); updateFab(); toast(p.name+' sepete eklendi'); openCartPanel(); }
function removeFromCart(index){ CART.splice(index,1); saveCart(); renderCartPanel(); updateFab(); }
function changeQty(index,delta){ if(!CART[index]) return; CART[index].qty = Math.max(1, CART[index].qty + delta); saveCart(); renderCartPanel(); updateFab(); }
function cartSum(){ return CART.reduce((s,it)=> s + it.price * it.qty, 0); }

function renderCartPanel(){ const panel=$('cart-panel'); panel.innerHTML=''; panel.style.display='block'; const h=document.createElement('h4'); h.style.color='#fff'; h.textContent = 'Sepetiniz ('+CART.length+')'; panel.appendChild(h); if(CART.length===0){ panel.innerHTML += '<div class="small-muted">Sepetiniz boş</div>'; panel.innerHTML += '<div style="margin-top:12px"><button class="btn btn-primary" onclick="closeCartPanel()">Kapat</button></div>'; return; } CART.forEach((it,idx)=>{ const row=document.createElement('div'); row.className='cart-item'; row.innerHTML = `<div style="flex:1"><strong>${escapeHtml(it.name)}</strong><div class="small-muted">${currency(it.price)} x ${it.qty} = ${currency(it.price*it.qty)}</div></div><div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><div class="qty"><button class="btn btn-ghost" onclick="changeQty(${idx},-1)">-</button><div style="padding:6px 8px;background:rgba(255,255,255,0.02);border-radius:6px">${it.qty}</div><button class="btn btn-ghost" onclick="changeQty(${idx},1)">+</button></div><button class="btn btn-ghost" style="color:var(--danger)" onclick="removeFromCart(${idx})">Sil</button></div>`; panel.appendChild(row); }); const foot=document.createElement('div'); foot.style.marginTop='12px'; foot.innerHTML = `<div style="display:flex;justify-content:space-between"><div class="small-muted">Toplam</div><div style="color:var(--accent);font-weight:900">${currency(cartSum())}</div></div><div style="margin-top:12px;display:flex;gap:8px"><button class="btn btn-primary" onclick="openPaymentDemo()">Ödeme (Demo)</button><button class="btn btn-ghost" onclick="closeCartPanel()">Kapat</button></div>`; panel.appendChild(foot); }

function openCartPanel(){ renderCartPanel(); }
function closeCartPanel(){ const p=$('cart-panel'); if(p) p.style.display='none'; }
function toggleCartPanel(){ const p=$('cart-panel'); if(p.style.display==='block') closeCartPanel(); else openCartPanel(); }

function openPaymentDemo(){ if(CART.length===0){ toast('Sepet boş'); return; } $('demoTotal').innerText = currency(cartSum()); $('paymentDemo').style.display='flex'; }
function closePaymentDemo(){ $('paymentDemo').style.display='none'; }
function simulateCheckout(){ toast('Demo ödeme başarılı'); CART = []; saveCart(); renderCartPanel(); updateFab(); closePaymentDemo(); }

function openModal(title, html){ $('modalTitle').innerText = title; $('modalBody').innerHTML = html; $('modal').style.display = 'flex'; }
function closeModal(){ $('modal').style.display = 'none'; }

function openAdmin(){ const html = `<div style="display:flex;gap:12px;flex-wrap:wrap"><div style="flex:1"><h4>Yeni Ürün Ekle</h4><input id="adm_name" placeholder="Ürün adı"><input id="adm_brand" placeholder="Marka"><input id="adm_price" placeholder="Fiyat"><textarea id="adm_desc" placeholder="Açıklama"></textarea><div style="display:flex;gap:8px"><button class="btn btn-primary" onclick="adminAddProduct()">Ekle</button><button class="btn btn-ghost" onclick="closeModal()">Kapat</button></div></div><div style="flex:1"><h4>Mevcut</h4><div id="adminList" style="max-height:360px;overflow:auto"></div></div></div>`; openModal('Admin (Demo)', html); renderAdminList(); }
function adminAddProduct(){ const name = $('adm_name').value.trim(), brand = $('adm_brand').value.trim(), price = Number($('adm_price').value), desc = $('adm_desc').value.trim(); if(!name || !brand || !price){ toast('Geçerli alan girin'); return; } const id = PRODUCTS.length ? Math.max(...PRODUCTS.map(p=>p.id)) + 1 : 1; PRODUCTS.unshift({id,name,brand,price,desc,new:true,stock:5}); safeSet('prod_demo_v2', PRODUCTS); renderProducts(productsPage); renderAdminList(); closeModal(); toast('Ürün eklendi'); }
function renderAdminList(){ const c = $('adminList'); c.innerHTML = ''; PRODUCTS.slice(0,50).forEach(p=>{ const d = document.createElement('div'); d.style.padding='8px 0'; d.innerHTML = `<div style="display:flex;justify-content:space-between"><div><strong>${escapeHtml(p.name)}</strong><div class="small-muted">${escapeHtml(p.brand)} · ${currency(p.price)}</div></div><div><button class="btn btn-ghost" onclick="adminRemove(${p.id})">Sil</button></div></div>`; c.appendChild(d); }); }
function adminRemove(id){ PRODUCTS = PRODUCTS.filter(x=>x.id!==id); safeSet('prod_demo_v2', PRODUCTS); renderProducts(productsPage); renderAdminList(); toast('Ürün silindi'); }

function renderReviews(){ const wrap = $('testiWrap'); wrap.innerHTML = ''; REVIEWS.forEach(r=>{ const d=document.createElement('div'); d.className='testimonial'; d.innerHTML = `<div style="font-weight:800">${escapeHtml(r.name)}</div><div class="rating">${'★'.repeat(r.rating)}</div><p style="margin-top:6px">${escapeHtml(r.text)}</p>`; wrap.appendChild(d); }); if(REVIEWS.length===0) wrap.innerHTML = '<div class="small-muted">Yorum yok</div>'; }
function renderBlog(){ const b = $('blogGrid'); b.innerHTML = ''; POSTS.forEach(p=>{ const d = document.createElement('div'); d.className='card'; d.innerHTML = `<h4>${escapeHtml(p.title)}</h4><p class="small-muted">${escapeHtml(p.excerpt)}</p><div style="margin-top:8px"><button class="btn btn-ghost" onclick="openPost(${p.id})">Oku</button></div>`; b.appendChild(d); }); }
function openPost(id){ const p = POSTS.find(x=>x.id===id); if(!p) return; openModal(p.title, `<p class="small-muted">${escapeHtml(p.excerpt)}</p><p>Detaylı demo içerik.</p>`); }
function renderGallery(){ const g = $('galleryGrid'); g.innerHTML = ''; PRODUCTS.slice(0,8).forEach((p,i)=>{ const div = document.createElement('div'); div.className = 'tile'; div.innerHTML = `<div class="label">ÖNCE</div><img src="https://via.placeholder.com/420x300?text=Once+${encodeURIComponent(p.name)}" alt="">`; div.addEventListener('click', ()=> openLightbox(p)); g.appendChild(div); const div2 = document.createElement('div'); div2.className='tile'; div2.innerHTML = `<div class="label">SONRA</div><img src="https://via.placeholder.com/420x300?text=Sonra+${encodeURIComponent(p.name)}" alt="">`; div2.addEventListener('click', ()=> openLightbox(p)); g.appendChild(div2); }); }

function toggleFaq(el){ const a = el.nextElementSibling; a.style.display = (a.style.display==='block') ? 'none' : 'block'; }

function openQuick(){ openModal('Hızlı Teklif', `<div style="padding:8px"><input id="q_model" placeholder="Model" style="width:100%;padding:8px;margin-bottom:8px"><select id="q_srv" style="width:100%;padding:8px;margin-bottom:8px"><option>Ekran Değişimi</option><option>Batarya</option></select><div style="display:flex;gap:8px"><button class="btn btn-primary" onclick="submitQuick()">Gönder</button><button class="btn btn-ghost" onclick="closeModal()">Kapat</button></div></div>`); }
function submitQuick(){ const model = $('q_model').value || 'Belirtilmedi'; const srv = $('q_srv').value || 'Belirtilmedi'; toast(`${srv} talebiniz alındı: ${model}`); closeModal(); }
function initContact(){ const f = $('contactForm'); if(!f) return; f.addEventListener('submit', e=>{ e.preventDefault(); toast('Mesaj alındı'); f.reset(); }); }

function openLightbox(item){ const lb = $('lightbox'); const img = $('lightImage'); img.src = 'https://via.placeholder.com/900x600?text='+encodeURIComponent(item.name); lb.style.display = 'flex'; }
function closeLightbox(){ const lb=$('lightbox'); lb.style.display='none'; }

$('filterSearch') && $('filterSearch').addEventListener('input', ()=> renderProducts(productsPage));
$('filterBrand') && $('filterBrand').addEventListener('change', ()=> renderProducts(productsPage));
$('sortBy') && $('sortBy').addEventListener('change', ()=> renderProducts(productsPage));
$('globalSearch') && $('globalSearch').addEventListener('input', (e)=>{ $('filterSearch').value = e.target.value; renderProducts(productsPage); });

function initCountdown(endTs){ function tick(){ const now = Date.now(); const diff = endTs - now; if(diff <=0){ document.getElementById('countdown').innerHTML = '<div class="small-muted">Kampanya sona erdi</div>'; return; } const days = Math.floor(diff/(1000*60*60*24)); const hours = Math.floor((diff%(1000*60*60*24))/(1000*60*60)); const mins = Math.floor((diff%(1000*60*60))/(1000*60)); const secs = Math.floor((diff%(1000*60))/1000); $('cdDays').innerText = days; $('cdHours').innerText = hours; $('cdMins').innerText = mins; $('cdSecs').innerText = secs; } tick(); setInterval(tick,1000); }

function applyTheme(){ if(themeLight) document.body.classList.add('light'); else document.body.classList.remove('light'); safeSet('theme_demo_v2', themeLight); }
$('themeBtn') && $('themeBtn').addEventListener('click', ()=>{ themeLight = !themeLight; applyTheme(); toast(themeLight ? 'Aydınlık tema' : 'Karanlık tema'); });
$('langBtn') && $('langBtn').addEventListener('click', ()=>{ lang = (lang==='tr'?'en':'tr'); safeSet('lang_demo_v2', lang); $('langBtn').innerText = (lang==='tr'?'TR':'EN'); toast(lang==='tr'?'Türkçe':'English'); });

const HUSO_RULES = [
  {q:/^(merhaba|selam|sa(ya)?l[ai]k)/i, a:'Merhaba! Ben Hüso, size nasıl yardımcı olabilirim? 🤖'},
  {q:/fiyat|ücret|ne kadar/i, a:'Fiyatlar ürüne göre değişir. Ürün sayfasından detaylı fiyat bilgisi alabilirsiniz.'},
  {q:/kargo|teslimat|ne kadar sür/i, a:'Kargo genelde 2-3 iş günü içinde teslim edilir.'},
  {q:/garanti/i, a:'Evet, işlemlerimize 3-12 ay arasında garanti veriyoruz.'},
  {q:/iletişim|telefon|whatsapp/i, a:'Bize WhatsApp üzerinden ulaşabilirsiniz: +90 534 488 37 46.'},
  {q:/nasıl sipariş|sipariş/i, a:'Ürünü sepete ekleyip ödeme adımına ilerleyerek sipariş oluşturabilirsiniz.'}
];

function toggleHuso(){ const panel = $('husoPanel'); if(!panel) return; panel.style.display = panel.style.display==='block' ? 'none' : 'block'; }
function sendHuso(){ const inp = $('husoInput'); const text = inp.value.trim(); if(!text) return; const wrap = $('husoMessages'); const userDiv = document.createElement('div'); userDiv.className = 'huso-msg user'; userDiv.textContent = text; wrap.appendChild(userDiv); inp.value=''; let matched = false; for(const r of HUSO_RULES){ if(r.q.test(text)){ const bot = document.createElement('div'); bot.className='huso-msg'; bot.textContent = r.a; wrap.appendChild(bot); matched = true; break; } } if(!matched){ const bot = document.createElement('div'); bot.className = 'huso-msg'; bot.textContent = 'Üzgünüm, bunu anlayamadım. Başka bir şey sorabilir misiniz?'; wrap.appendChild(bot); } wrap.scrollTop = wrap.scrollHeight; }

function init(){ $('year') && ($('year').textContent = new Date().getFullYear()); populateFilters(); renderProducts(productsPage); renderReviews(); renderBlog(); renderGallery(); initContact(); updateFab(); initCountdown(Date.now()+3*24*60*60*1000); document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ closeModal(); closeLightbox(); closeCartPanel(); closePaymentDemo(); } }); $('husoBtn') && $('husoBtn').addEventListener('click', toggleHuso); }

init();
