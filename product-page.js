const $=s=>document.querySelector(s);
const money=n=>`${Number(n).toLocaleString('tr-TR')} TL`;
const wa=message=>`https://wa.me/905518873623?text=${encodeURIComponent(message)}`;
const products=window.FUTUREPRINT_PRODUCTS;
let cart=[];try{cart=JSON.parse(localStorage.getItem('futureprint-cart')||'[]')}catch{cart=[]}
cart=cart.filter(item=>products.some(p=>p.id===item.id));
const id=new URLSearchParams(location.search).get('id')||'yilbasi-clicker';
const p=products.find(x=>x.id===id);
function formatTime(m){const h=Math.floor(m/60),r=m%60;return h?`${h} sa ${r} dk`:`${r} dk`}
function imgTag(p){return `<img src="${p.photo||`images/${p.art}.svg`}" alt="${p.name}" onerror="this.onerror=null;this.src='images/${p.art}.svg'">`}
function render(){
 if(!p){$('#standaloneProduct').innerHTML='<h1>Ürün bulunamadı.</h1><p>Aradığın ürün katalogda yer almıyor.</p>';return}
 document.title=`${p.name} | FuturePrint`;
 const discount=p.oldPrice?Math.round((1-p.price/p.oldPrice)*100):0;
 $('#standaloneProduct').innerHTML=`<div class="standalone-layout"><div class="standalone-image">${imgTag(p)}<span class="image-caption">FUTUREPRINT · ÜRÜN FOTOĞRAFI</span></div><section class="standalone-content"><span class="product-category">${p.categoryLabel}</span><h1>${p.name}</h1><p class="detail-desc">${p.detail}</p><div class="standalone-prices">${p.oldPrice?`<del>${money(p.oldPrice)}</del><span class="sale-tag">%${discount} indirim</span>`:''}<strong>${money(p.price)}</strong><small>/ adet · kargo hariç</small></div><div class="specs"><div class="spec"><span>Ölçüler</span><b>${p.dimensions}</b></div><div class="spec"><span>Tahmini filament</span><b>~${p.grams} g PLA</b></div><div class="spec"><span>Tahmini baskı süresi</span><b>~${formatTime(p.minutes)}</b></div><div class="spec"><span>Üretim</span><b>Bambu Lab P1S</b></div></div><div class="option-row"><div class="field"><label for="colorChoice">Filament rengi</label><select id="colorChoice"><option>Beyaz</option><option>Siyah</option><option>Kırmızı</option><option>Mavi</option><option>Mor</option><option>Yeşil</option><option>Pembe</option><option>Renk geçişli (uygunluk sor)</option></select></div><div class="field"><label for="detailQty">Adet</label><div class="quantity-control"><button type="button" id="qtyMinus">−</button><input id="detailQty" type="number" min="1" max="99" value="1"><button type="button" id="qtyPlus">+</button></div></div></div><div class="detail-actions"><button class="btn primary" id="addToCart">Sepete ekle · ${money(p.price)}</button><button class="btn secondary" id="quickWhatsApp">WhatsApp ile sor ↗</button></div><p class="estimate-note">Gramaj ve baskı süresi tahminidir; model ve dilimleme ayarlarına göre değişebilir. Fiyat kargo hariçtir.</p></section></div>`;
 const qty=()=>Math.max(1,Math.min(99,+$('#detailQty').value||1));
 const update=()=>$('#addToCart').textContent=`Sepete ekle · ${money(p.price*qty())}`;
 $('#qtyMinus').onclick=()=>{$('#detailQty').value=Math.max(1,qty()-1);update()};
 $('#qtyPlus').onclick=()=>{$('#detailQty').value=Math.min(99,qty()+1);update()};
 $('#detailQty').oninput=update;
 $('#quickWhatsApp').onclick=()=>window.open(wa(`Merhaba FuturePrint, ${p.name} için bilgi almak istiyorum.\nAdet: ${qty()}\nRenk: ${$('#colorChoice').value}\nBirim fiyat: ${money(p.price)} (kargo hariç)`),'_blank','noopener,noreferrer');
 $('#addToCart').onclick=()=>{const color=$('#colorChoice').value,key=[p.id,color,''].join('|'),old=cart.find(x=>x.key===key);if(old)old.qty=Math.min(99,old.qty+qty());else cart.push({key,id:p.id,color,custom:'',qty:qty(),price:p.price});saveCart();openCart()};
}
function saveCart(){localStorage.setItem('futureprint-cart',JSON.stringify(cart));renderCart()}
function renderCart(){const count=cart.reduce((s,x)=>s+x.qty,0);$('#cartCount').textContent=count;$('#cartItems').innerHTML=cart.length?cart.map(item=>{const product=products.find(x=>x.id===item.id);return `<div class="cart-row"><div><h3>${product?.name||'Ürün'}</h3><p>${item.color||''}</p><strong>${money(item.price*item.qty)}</strong></div><div class="cart-row-actions"><button data-minus="${item.key}">−</button><span>${item.qty}</span><button data-plus="${item.key}">+</button><button data-remove="${item.key}">×</button></div></div>`}).join(''):'<div class="cart-empty">Sepetin henüz boş.</div>';$('#cartTotal').textContent=money(cart.reduce((s,x)=>s+x.price*x.qty,0));$('#checkoutButton').disabled=!cart.length}
function openCart(){$('#cartDrawer').classList.add('open');$('#cartScrim').hidden=false;document.body.classList.add('locked')}
function closeCart(){$('#cartDrawer').classList.remove('open');$('#cartScrim').hidden=true;document.body.classList.remove('locked')}
$('#openCart').onclick=openCart;$('#closeCart').onclick=closeCart;$('#cartScrim').onclick=closeCart;
$('#cartItems').onclick=e=>{const key=e.target.dataset.minus||e.target.dataset.plus||e.target.dataset.remove;if(!key)return;const item=cart.find(x=>x.key===key);if(!item)return;if(e.target.dataset.remove)cart=cart.filter(x=>x.key!==key);else if(e.target.dataset.minus)item.qty=Math.max(1,item.qty-1);else item.qty=Math.min(99,item.qty+1);saveCart()};
$('#checkoutButton').onclick=()=>{if(!cart.length)return;const lines=cart.map(x=>`${products.find(y=>y.id===x.id)?.name||'Ürün'} | ${x.qty} adet | ${money(x.price*x.qty)}`);const total=cart.reduce((s,x)=>s+x.price*x.qty,0);window.open(wa(`Merhaba FuturePrint, sipariş vermek istiyorum:\n${lines.join('\n')}\nAra toplam: ${money(total)}\nKargo hariçtir.`),'_blank','noopener,noreferrer')};
$('#year').textContent=new Date().getFullYear();render();renderCart();