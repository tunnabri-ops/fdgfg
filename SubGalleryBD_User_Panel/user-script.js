/*
  SubGalleryBD script.js
  Cleaned from the previous single-file build.
  Notes:
  - localStorage data flow is intentionally kept for temporary testing.
  - Customer panel only: admin login and admin dashboard are disabled in this bundle.
*/

'use strict';
const rawData={"Streaming Service":"Netflix Premium|350, Amazon Prime Video|150, YouTube Premium|99, HBO Max Premium|250, SonyLIV Premium|120, Hoichoi Premium|99, Chorki Premium|99, Bongo Premium|50, Crunchyroll Premium|120, Disney+ Premium|180, Apple TV+|200, Hulu Premium|220, JioHotstar Premium|150, ZEE5 Premium|100, AMC+|180, Ullu Premium|120","AI ProductivityTools":"ChatGPT Plus|2450, Gemini Pro|2200, Perplexity Premium|2000, Super Grok AI|1800, Grammarly Premium|250, LinkedIn Premium|800, Zoom Pro|1200, QuillBot Premium|200, Telegram Premium|350, Truecaller Premium|150","Editing Tools":"Adobe Creative Cloud|1200, Photoshop Pro|600, Lightroom Pro|500, Canva Pro|99, CapCut Pro|250, PhotoRoom Pro|200, Picsart Pro|150, Remini Pro|180, Camscanner Premium|150, Acrobat Reader|200","Cloud Storage":"Google One Storage|150, Apple One|500, iCloud Storage|120","Music service":"Spotify Premium|250, Apple Music|200, YouTube Music Premium|150, Amazon Music|180, TIDAL|300, Deezer Premium|150","Software & PC Key":"Microsoft 365 (Personal / Family)|550, Microsoft Office (2021 / 2024)|800, Windows Activation (Windows 10 / 11 Pro)|450, IDM Lifetime License|1200","VPN Services":"NordVPN Premium|150, ExpressVPN|200, Surfshark VPN|120, Proton VPN|150, CyberGhost VPN|130, IPVanish VPN|140, PureVPN|100, Panda VPN|99, Hotspot Shield Premium|120"};
const imgMap={"Netflix Premium":"https://i.postimg.cc/VNqLMHQh/Picsart-26-04-21-20-36-39-383.jpg","Amazon Prime Video":"https://i.postimg.cc/YS6qgyKD/Picsart-26-04-21-20-38-58-893.jpg","YouTube Premium":"https://i.postimg.cc/W4GbrfLf/Picsart-26-04-21-20-33-57-439-(1).jpg","ChatGPT Plus":"https://i.postimg.cc/xC9jPy9J/Picsart-26-04-21-23-46-52-391.jpg","Canva Pro":"https://i.postimg.cc/gjJYCzwC/Picsart-26-04-22-00-26-14-436.jpg","Spotify Premium":"https://i.postimg.cc/bJqYRHqJ/Picsart-26-04-21-23-43-11-353.jpg","NordVPN Premium":"https://i.postimg.cc/D0M2F9Lk/Picsart-26-04-22-13-10-40-334.jpg"};
let appCategories=["Streaming Service","AI ProductivityTools","Cloud Storage","Music service","Software & PC Key","VPN Services","Editing Tools"],categoryData={},allProducts=[],idCounter=1,cart=[],currentUser=null,isLoggedIn=false,isAdminLoggedIn=false,currentView='home',previousView='home',searchQuery='',currentShopFilter='All',authMode='login',adminTab='dashboard',adminTabsScroll=0,slideTimer=null,helpOpen=false,viewProd=null,viewDuration='1 Month',viewPrice=0,selectedPaymentId=null,selectedPaymentMethod='',currentScreenshotBase64=null,checkoutDraft={},formVariants=[],editProductId=null,currentAdminOrderFilter='All',currentAdminSearchTerm='',adminModalSave=null;
let adminOrders=[],appCustomers=[],paymentGateways=[{id:1,name:'Bkash Merchant',type:'Bkash',number:'01346532735',active:true},{id:2,name:'Bkash Personal',type:'Bkash',number:'01837322393',active:true},{id:3,name:'Nagad Personal',type:'Nagad',number:'01842538012',active:true},{id:4,name:'Rocket Personal',type:'Rocket',number:'01842538012',active:true},{id:5,name:'Bank Transfer',type:'Bank',number:'Name: MOST ROKSNA BEGUM<br>Account: 3431580012622<br>Branch: Dhap Branch',active:true},{id:6,name:'Binance',type:'Binance',number:'918631777',active:true}],appSliders=[{id:1,imgUrl:'https://i.postimg.cc/yYqJJGGk/Picsart-26-05-03-03-58-47-328.jpg',title:'Slider 1'},{id:2,imgUrl:'https://i.postimg.cc/ZKk99QQ9/IMG-20260506-040715-642file-0000000003e87209b59beaf641437949.png',title:'Slider 2'}],appConfig={theme:'light',adminEmail:'',adminPassword:'',plugins:{call:{name:'Call Support',active:true,link:'tel:+8801837322393',icon:'fas fa-phone-alt',color:'bg-teal-500'},whatsapp:{name:'WhatsApp',active:true,link:'https://wa.me/8801837322393',icon:'fab fa-whatsapp',color:'bg-green-500'},messenger:{name:'Messenger',active:true,link:'https://m.me/SubGalleryBD01',icon:'fab fa-facebook-messenger',color:'bg-blue-500'},telegram:{name:'Telegram',active:true,link:'https://t.me/SubGallery_BD',icon:'fab fa-telegram-plane',color:'bg-sky-500'}}};
const themes=[['light','Light Purple','fas fa-sun'],['dark','Soft Dark','fas fa-moon'],['red','Ruby Red','fas fa-fire'],['ocean','Ocean Blue','fas fa-water'],['emerald','Emerald Green','fas fa-leaf'],['gold','Golden Yellow','fas fa-coins']];
const app=document.getElementById('app-content');
function esc(v){return String(v??'').replace(/[&<>'"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m]))}
function attr(v){return esc(v).replace(/`/g,'&#96;')}function safe(k,f){try{let v=localStorage.getItem(k);return v?JSON.parse(v):f}catch(e){return f}}function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function toast(m,t='success'){let c=document.getElementById('toast-container'),d=document.createElement('div'),ic=t==='error'?'fa-circle-xmark':t==='info'?'fa-circle-info':'fa-circle-check';d.className='toast '+t;d.innerHTML=`<i class="fas ${ic}"></i><span>${esc(m)}</span>`;c.appendChild(d);requestAnimationFrame(()=>d.classList.add('show'));setTimeout(()=>{d.classList.remove('show');setTimeout(()=>d.remove(),250)},2500)}function err(m){toast(m,'error')}
function buildDefaults(){for(const cat in rawData){categoryData[cat]=categoryData[cat]||{name:cat,img:''};rawData[cat].split(', ').forEach(item=>{let [name,price]=item.split('|');price=+price||0;let img=Object.entries(imgMap).find(([k])=>name.includes(k))?.[1]||`https://placehold.co/500x500/f3e8ff/9b2cfa?text=${encodeURIComponent(name.slice(0,12))}`;allProducts.push({id:idCounter++,cat,name,price,originalPrice:Math.floor(price*1.3),imgUrl:img,stockStatus:'stock',description:'',variants:[{duration:'1 Month',price},{duration:'3 Month',price:Math.floor(price*2.7)},{duration:'6 Month',price:Math.floor(price*5.1)},{duration:'1 Year',price:Math.floor(price*9)}]})})}}buildDefaults();
function normalize(){allProducts.forEach(p=>{p.id=+p.id||Date.now()+Math.random();p.name=String(p.name||'Untitled Product');p.cat=String(p.cat||appCategories[0]||'General');p.price=+p.price||0;p.originalPrice=+p.originalPrice||0;p.imgUrl=String(p.imgUrl||'https://placehold.co/500x500/f3e8ff/9b2cfa?text=Image');p.description=String(p.description||'');p.stockStatus=p.stockStatus==='soldout'?'soldout':'stock';if(!Array.isArray(p.variants)||!p.variants.length)p.variants=[{duration:'1 Month',price:p.price}];p.variants=p.variants.map(v=>({duration:String(v.duration||'Package'),price:+v.price||0})).filter(v=>v.duration)});cart=(cart||[]).map(i=>{let q=Math.min(Math.max(+i.qty||1,1),10),u=+i.unitPrice||+i.price||0;return {...i,qty:q,unitPrice:u,totalLinePrice:q*u}}).filter(i=>i.id&&i.name)}
function loadAll(){let p=safe('userpanel_sg_products',null);if(Array.isArray(p)&&p.length){allProducts=p;idCounter=Math.max(...allProducts.map(x=>+x.id||0))+1}let c=safe('userpanel_sg_categories',null);if(Array.isArray(c)&&c.length)appCategories=c.map(String);let cd=safe('userpanel_sg_categoryData',null);if(cd)categoryData=cd;let pay=safe('userpanel_sg_payments',null);if(Array.isArray(pay)&&pay.length)paymentGateways=pay;let sl=safe('userpanel_sg_sliders',null);if(Array.isArray(sl))appSliders=sl;let conf=safe('userpanel_sg_config',null);if(conf)appConfig={...appConfig,...conf,plugins:{...appConfig.plugins,...(conf.plugins||{})}};let o=safe('userpanel_sg_orders',null);if(Array.isArray(o))adminOrders=o;let cu=safe('userpanel_sg_customers',null);if(Array.isArray(cu))appCustomers=cu;cart=safe('userpanel_sg_cart',[]);currentUser=safe('userpanel_sg_user',null);isLoggedIn=!!currentUser;let au=+localStorage.getItem('userpanel_sg_admin_until')||0;if(au&&Date.now()<au)isAdminLoggedIn=true;else if(au)localStorage.removeItem('userpanel_sg_admin_until');adminOrders=(adminOrders||[]).filter(o=>!(+o.id===1001&&String(o.customerName||'').toLowerCase()==='test user'));appCustomers=(appCustomers||[]).filter(c=>!(String(c.email||'').toLowerCase()==='user@subgallerybd.com'||+c.id===1));if(!localStorage.getItem('userpanel_sg_v3_description_reset_done')){allProducts.forEach(p=>p.description='');localStorage.setItem('userpanel_sg_v3_description_reset_done','1')}normalize();try{saveAll();saveCart()}catch(e){}}
function saveAll(){localStorage.setItem('userpanel_sg_products',JSON.stringify(allProducts));localStorage.setItem('userpanel_sg_categories',JSON.stringify(appCategories));localStorage.setItem('userpanel_sg_categoryData',JSON.stringify(categoryData));localStorage.setItem('userpanel_sg_payments',JSON.stringify(paymentGateways));localStorage.setItem('userpanel_sg_sliders',JSON.stringify(appSliders));localStorage.setItem('userpanel_sg_config',JSON.stringify(appConfig));localStorage.setItem('userpanel_sg_orders',JSON.stringify(adminOrders));localStorage.setItem('userpanel_sg_customers',JSON.stringify(appCustomers))}
function saveCart(){localStorage.setItem('userpanel_sg_cart',JSON.stringify(cart));updateBadges()}
function icon(cat){cat=String(cat);if(cat.includes('Streaming'))return'fas fa-play-circle';if(cat.includes('AI'))return'fas fa-robot';if(cat.includes('Cloud'))return'fas fa-cloud';if(cat.includes('Music'))return'fas fa-music';if(cat.includes('Software'))return'fas fa-key';if(cat.includes('VPN'))return'fas fa-shield-alt';if(cat.includes('Editing'))return'fas fa-pen-nib';return'fas fa-th-large'}
function stockText(p){return p?.stockStatus==='soldout'?'Sold Out':'In Stock'}function stockClass(p){return p?.stockStatus==='soldout'?'soldout':'stock'}function stockBadge(p){return `<span class="stock-badge ${stockClass(p)}"><i class="fas ${p?.stockStatus==='soldout'?'fa-circle-xmark':'fa-circle-check'}"></i> ${stockText(p)}</span>`}
function reveal(){requestAnimationFrame(()=>document.querySelectorAll('.reveal-card').forEach((el,i)=>setTimeout(()=>el.classList.add('show'),Math.min(i*35,600))))}
function setApp(h){
  app.style.overflowY='auto';
  app.style.scrollBehavior='auto';
  app.innerHTML=h;
  app.scrollTo(0,0);
  setTimeout(()=>app.scrollTo(0,0),20);
  reveal();
}
function applyConfig(){document.body.className='flex justify-center w-full text-[#333]';if(appConfig.theme&&appConfig.theme!=='light')document.body.classList.add('theme-'+appConfig.theme);let h='';Object.values(appConfig.plugins||{}).forEach(p=>{if(p.active)h+=`<a href="${attr(p.link)}" target="_blank" rel="noopener noreferrer" class="widget-icon w-12 h-12 rounded-full ${attr(p.color||'bg-gray-500')} text-white flex items-center justify-center text-xl shadow-lg"><i class="${attr(p.icon||'fas fa-link')}"></i></a>`});document.getElementById('help-menu').innerHTML=h;document.getElementById('help-widget-container').style.display=Object.values(appConfig.plugins||{}).some(p=>p.active)?'flex':'none'}
function toggleHelpMenu(){helpOpen=!helpOpen;document.getElementById('help-widget-container').classList.toggle('widget-open',helpOpen);document.getElementById('help-btn-icon').className=helpOpen?'fas fa-times text-2xl md:text-3xl':'fas fa-headset text-2xl md:text-3xl'}function goToCategory(i){
  toggleSidebar();
  searchQuery='';
  let input=document.getElementById('main-search-input'); if(input) input.value='';
  currentShopFilter = i<0 ? 'All' : (appCategories[i]||'All');
  navigate('shop');
  setTimeout(()=>{let el=document.getElementById('shop-products-section'); if(el){app.style.scrollBehavior='smooth'; el.scrollIntoView({behavior:'smooth',block:'start'}); setTimeout(()=>app.style.scrollBehavior='auto',500);}},120);
}
function productCard(p){let prices=(p.variants||[]).map(v=>+v.price).filter(Boolean),min=prices.length?Math.min(...prices):p.price,max=prices.length?Math.max(...prices):p.price,range=min===max?`৳${min}`:`৳${min} - ৳${max}`,disc=p.originalPrice>p.price?`<div class="absolute top-2 right-2 bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full z-20">-${Math.round((p.originalPrice-p.price)/p.originalPrice*100)}%</div>`:'';return `<div onclick="renderProduct(${+p.id})" class="reveal-card bg-white rounded-xl shadow border border-gray-100 overflow-hidden cursor-pointer flex flex-col relative hover:scale-[1.02] transition">${disc}<div class="bg-gray-100 h-40 md:h-48 overflow-hidden border-b relative"><img src="${attr(p.imgUrl)}" class="w-full h-full object-cover" loading="lazy" alt="${attr(p.name)}"></div><div class="p-3 md:p-4 flex flex-col flex-1"><h3 class="text-sm md:text-base font-bold text-gray-800 mb-2 leading-tight">${esc(p.name)}</h3><p class="text-primary font-bold mt-auto text-[13px] md:text-lg">${esc(range)}</p></div></div>`}
function renderHome(){let searched=!!searchQuery;if(searched){let ps=allProducts.filter(p=>p.name.toLowerCase().includes(searchQuery)||p.cat.toLowerCase().includes(searchQuery));setApp(`<div class="p-4 md:p-8 bg-white min-h-full"><h1 class="text-xl md:text-3xl font-bold text-center text-gray-800 mb-6">Search Results</h1><div class="flex items-center justify-between mb-4 border-b pb-2"><h2 class="font-bold md:text-xl text-gray-700"><i class="fas fa-search text-primary mr-2"></i>Products</h2><span class="text-xs md:text-sm font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">${ps.length} items</span></div><div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6 pb-6">${ps.map(productCard).join('')||'<div class="col-span-full py-16 text-center text-gray-400 font-bold">No product found.</div>'}</div></div>`+footer());return}let slides=appSliders.map((s,i)=>`<div class="w-full h-full flex-shrink-0"><img src="${attr(s.imgUrl)}" alt="${attr(s.title||'Slider')}" class="w-full h-full object-cover" loading="${i?'lazy':'eager'}"></div>`).join('');let h=`<div class="relative w-full overflow-hidden h-40 md:h-[420px] bg-gray-200"><div id="slider-track" class="flex h-full transition-transform duration-500">${slides}</div></div>`;appCategories.forEach(c=>{let ps=allProducts.filter(p=>p.cat===c);if(!ps.length)return;h+=`<section id="cat-${slug(c)}" class="scroll-mt-24"><div class="px-4 md:px-8 mt-8 md:mt-10 mb-4 flex items-center justify-between border-b pb-2"><div class="flex items-center"><i class="${icon(c)} text-primary text-xl md:text-2xl mr-2 md:mr-3"></i><h2 class="text-lg md:text-2xl font-bold text-gray-800">${esc(c)}</h2></div><span class="text-xs md:text-sm font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full">${ps.length} items</span></div><div class="px-4 md:px-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6 mb-6">${ps.map(productCard).join('')}</div></section>`});setApp(h+footer());initSlider()}
function initSlider(){clearInterval(slideTimer);let t=document.getElementById('slider-track');if(!t||appSliders.length<2)return;let i=0;slideTimer=setInterval(()=>{i=(i+1)%appSliders.length;t.style.transform=`translateX(-${i*100}%)`},3000)}
function renderShop(){clearInterval(slideTimer);let ps=currentShopFilter==='All'?allProducts:allProducts.filter(p=>p.cat===currentShopFilter);if(searchQuery)ps=ps.filter(p=>p.name.toLowerCase().includes(searchQuery)||p.cat.toLowerCase().includes(searchQuery));let tabs='';if(!searchQuery)tabs=`<div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4 mb-8"><div onclick="filterShop('All')" class="${currentShopFilter==='All'?'border-primary bg-purple-50 border-2':'border-gray-200 bg-white'} border rounded-xl p-3 md:p-5 text-center cursor-pointer shadow-sm"><i class="fas fa-layer-group text-2xl md:text-4xl text-primary mb-2"></i><div class="text-gray-700 text-xs md:text-sm font-bold">All Products</div></div>${appCategories.map((c,i)=>`<div onclick="filterShopByIndex(${i})" class="${currentShopFilter===c?'border-primary bg-purple-50 border-2':'border-gray-200 bg-white'} border rounded-xl p-3 md:p-5 text-center cursor-pointer shadow-sm"><i class="${icon(c)} text-2xl md:text-4xl text-primary mb-2"></i><div class="text-gray-700 text-xs md:text-sm font-bold leading-tight">${esc(c)}</div></div>`).join('')}</div>`;let headIcon=currentShopFilter==='All'?'fas fa-layer-group':icon(currentShopFilter);setApp(`<div class="page-zoom p-4 md:p-8 bg-white min-h-full"><h1 class="text-xl md:text-3xl font-bold text-center text-gray-800 mb-6 md:mb-10">${searchQuery?'Search Results':'Shop Categories'}</h1>${tabs}<div id="shop-products-section" class="flex items-center justify-between mb-4 border-b pb-2 pt-2"><h2 class="font-bold md:text-xl text-gray-700"><i class="${headIcon} text-primary mr-2"></i>${esc(currentShopFilter==='All'?'Products':currentShopFilter)}</h2><span class="text-xs md:text-sm font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">${ps.length} items</span></div><div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-6 pb-6">${ps.map(productCard).join('')||'<div class="col-span-full py-16 text-center text-gray-400 font-bold">No product found.</div>'}</div></div>`+footer())}
function filterShop(c){currentShopFilter=c;searchQuery='';let inp=document.getElementById('main-search-input');if(inp)inp.value='';renderShop();setTimeout(()=>{let el=document.getElementById('shop-products-section');if(el){app.style.scrollBehavior='smooth';el.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>app.style.scrollBehavior='auto',500);}},80)}function filterShopByIndex(i){filterShop(appCategories[i]||'All')}
function handleSearch(v){clearTimeout(window.searchTimer);window.searchTimer=setTimeout(()=>{searchQuery=String(v||'').toLowerCase().trim();currentShopFilter='All';if(!['home','shop'].includes(currentView)){currentView='home';setupLayout('home')}currentView==='shop'?renderShop():renderHome()},180)}
function waInfo(){let raw=appConfig.plugins?.whatsapp?.link||'https://wa.me/8801837322393',m=raw.match(/wa\.me\/(\d+)/),num=m?m[1]:'8801837322393',msg=encodeURIComponent(`হ্যালো সাবগ্যালারি, আমি আপনার ওয়েবসাইট থেকে *${viewProd?.name||''}* অর্ডার করতে চাই।\nপ্যাক: ${viewDuration}\nমূল্য: ৳${viewPrice}`);return{num,msg}}
function renderProduct(id){clearInterval(slideTimer);let p=allProducts.find(x=>+x.id===+id);if(!p)return navigate('shop');previousView=currentView;currentView='product';setupLayout('product');viewProd=p;viewDuration=p.variants?.[0]?.duration||'1 Month';viewPrice=p.variants?.[0]?.price||p.price;updateProduct()}
function productBack(){let target=(previousView==='product'?'home':previousView)||'home',page=app.querySelector('.page-zoom');if(page){page.classList.add('page-zoom-out');setTimeout(()=>navigate(target),190)}else navigate(target)}
function versionBtn(v){let active=viewDuration===v.duration;return `<button type="button" onclick='selectVersion(${JSON.stringify(v.duration)},${+v.price})' data-duration="${attr(v.duration)}" class="pkg package-option ${active?'border-primary bg-purple-50 border-2 shadow-md':'border-gray-200 bg-white'} border text-center"><span class="text-[11px] text-gray-600 font-medium">${esc(v.duration)}</span><span class="text-primary font-bold">৳${+v.price}</span></button>`}
function selectVersion(d,p){viewDuration=String(d);viewPrice=+p||0;let orig=viewProd?.originalPrice?Math.floor(viewPrice*(viewProd.originalPrice/(viewProd.price||viewPrice||1))):0,price=document.getElementById('prod-price'),dur=document.getElementById('prod-duration'),wa=document.getElementById('wa-order-link');if(price)price.innerHTML=`৳${viewPrice} ${orig>viewPrice?`<span class="text-xs text-gray-400 line-through">৳${orig}</span>`:''}`;if(dur)dur.textContent=viewDuration;document.querySelectorAll('.package-option').forEach(b=>{let on=b.dataset.duration===viewDuration;b.classList.toggle('border-primary',on);b.classList.toggle('bg-purple-50',on);b.classList.toggle('border-2',on);b.classList.toggle('shadow-md',on);b.classList.toggle('border-gray-200',!on);b.classList.toggle('bg-white',!on)});if(wa&&viewProd?.stockStatus!=='soldout'){let wi=waInfo();wa.href=`https://wa.me/${wi.num}?text=${wi.msg}`}}
function addToCart(go){if(!viewProd)return;if(viewProd.stockStatus==='soldout')return err('This product is currently sold out.');cart=cart.filter(i=>!(+i.id===+viewProd.id&&i.duration===viewDuration));cart.push({...viewProd,duration:viewDuration,qty:1,unitPrice:viewPrice,totalLinePrice:viewPrice});normalize();saveCart();go?navigate('cart'):toast('Product added to cart!')}
function normalizePhone(p){return String(p||'').trim().replace(/[\s\-()]/g,'')}function validPhone(p){return /^(?:\+?88)?01[3-9]\d{8}$/.test(normalizePhone(p))}function validName(n){return String(n||'').trim().length>=2&&/^[A-Za-zÀ-ÖØ-öø-ÿ\u0980-\u09FF .'-]+$/.test(n)}function validEmail(e){e=String(e||'').trim();return !e||e==='N/A'||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)}
function validateStock(){let bad=cart.find(i=>{let p=allProducts.find(x=>+x.id===+i.id);return !p||p.stockStatus==='soldout'});if(bad){err(`${bad.name} is currently sold out. Please remove it from cart.`);return false}return true}
function renderItems(editable){return cart.map((i,idx)=>`<div class="sum-row"><div class="flex items-center gap-3 min-w-0"><img src="${attr(i.imgUrl)}" loading="lazy" alt="${attr(i.name)}"><div class="min-w-0"><p class="text-sm font-bold text-gray-800 truncate">${esc(i.name)}</p><p class="text-[10px] text-gray-500 mb-1">${esc(i.duration)} | Unit: ৳${+i.unitPrice}</p>${editable?`<div class="flex items-center gap-2"><button onclick="qty(${idx},-1)" class="qty-btn">-</button><span id="cart-qty-${idx}" class="text-xs font-bold w-5 text-center">${i.qty}</span><button onclick="qty(${idx},1)" class="qty-btn">+</button></div>`:`<p class="text-[11px] font-bold text-gray-500">Qty: ${i.qty}</p>`}</div></div><div class="text-right shrink-0">${editable?`<button onclick="removeCart(${idx})" class="del-btn mb-1"><i class="fas fa-trash"></i></button>`:''}<div id="cart-line-${idx}" class="text-primary font-bold text-sm">৳${i.totalLinePrice}</div></div></div>`).join('')}
function qty(i,d){if(!cart[i])return;let n=(+cart[i].qty||1)+d;if(n<1)n=1;if(n>10){n=10;err('সর্বোচ্চ ১০টি পর্যন্ত অর্ডার করা যাবে।')}cart[i].qty=n;cart[i].totalLinePrice=n*cart[i].unitPrice;saveCart();let total=cart.reduce((s,x)=>s+x.totalLinePrice,0);document.getElementById(`cart-qty-${i}`)&&(document.getElementById(`cart-qty-${i}`).textContent=n);document.getElementById(`cart-line-${i}`)&&(document.getElementById(`cart-line-${i}`).textContent='৳'+cart[i].totalLinePrice);document.querySelectorAll('.grand-total,#cart-total').forEach(x=>x.textContent='৳'+total);let a=document.getElementById('checkout-amount');if(a)a.value=total;let b=document.getElementById('order-form-btn');if(b)b.innerHTML=`<i class="fas fa-credit-card mr-2"></i> Place Order - ৳${total}`}
function removeCart(i){cart.splice(i,1);saveCart();renderCart()}
function saveDraft(){let n=document.getElementById('checkout-name'),p=document.getElementById('checkout-phone'),e=document.getElementById('checkout-email');if(n||p||e)checkoutDraft={name:n?.value.trim()||checkoutDraft.name||'',phone:p?.value.trim()||checkoutDraft.phone||'',email:e?.value.trim()||checkoutDraft.email||''}}
function validateCustomer(){saveDraft();if(!validName(checkoutDraft.name)){err('Please enter a valid full name.');return false}if(!validPhone(checkoutDraft.phone)){err('Please enter a valid WhatsApp number, for example 01837322393.');return false}if(checkoutDraft.email&&checkoutDraft.email!=='N/A'&&!validEmail(checkoutDraft.email)){err('Please enter a valid email address.');return false}checkoutDraft.phone=normalizePhone(checkoutDraft.phone);checkoutDraft.email=checkoutDraft.email||'N/A';return true}
function goToPaymentPage(){if(!validateCustomer()||!validateStock())return;renderPaymentPage()}
function cleanPayNumber(raw){let s=String(raw||'').replace(/<br\s*\/?>/gi,'\n'),m=s.match(/[0-9]{5,}/);return m?m[0]:s.trim()}
function renderPaymentPage(){let total=cart.reduce((s,i)=>s+i.totalLinePrice,0),cards=paymentGateways.filter(p=>p.active).map(p=>{let m=paymentMeta(p);return `<button onclick="openPaymentModal(${+p.id})" class="pay-card"><img src="${attr(m.logo)}" alt="${attr(p.name)}"><span class="font-black text-sm">${esc(p.name)}</span></button>`}).join('');setApp(`<div class="page-zoom checkout p-4 md:p-8 pb-10"><div class="shell"><div class="cardx"><div class="font-black mb-3 flex justify-between"><span><i class="fas fa-receipt text-primary"></i> Order Summary</span><button onclick="renderCart()" class="w-8 h-8 rounded-full bg-gray-100"><i class="fa-solid fa-xmark"></i></button></div>${renderItems(false)}<div class="flex justify-between items-center font-extrabold text-gray-800 text-lg md:text-2xl border-t pt-3 mt-2 px-1"><span>Total Amount</span><span class="text-primary grand-total">৳${total}</span></div></div><div class="cardx"><div class="font-black mb-3"><i class="fas fa-money-check-alt text-primary"></i> Select Payment Method</div><div class="pay-grid">${cards||'<p class="col-span-2 text-center text-red-500 text-sm font-bold">No active payment method found.</p>'}</div></div></div><div id="payment-modal" class="modal hidden"><div class="modal-box"><div class="flex items-center justify-between mb-4"><div class="flex items-center gap-3"><img id="pay-logo" src="" style="height:72px;width:72px;object-fit:contain;mix-blend-mode:multiply" alt="Payment"><div><div id="pay-name" class="font-extrabold text-gray-800"></div><div id="pay-sub" class="text-blue-500 text-xs font-bold"></div></div></div><button onclick="closePaymentModal()" class="w-10 h-10 rounded-full bg-gray-100"><i class="fa-solid fa-xmark"></i></button></div><div class="copy-box"><div><label id="pay-label" class="text-xs font-black uppercase text-gray-500">Receiver Number</label><div id="pay-number" class="text-blue-500 font-black font-mono break-all"></div></div><button onclick="copyPayNumber(event)" class="copy-btn bg-blue-500 text-white rounded-lg px-3 py-2 text-xs font-black"><i class="fa-regular fa-copy"></i> Copy</button></div><div class="grid grid-cols-2 gap-3 mb-3"><div><label id="pay-amount-label" class="text-xs font-black text-gray-500">Amount (BDT)</label><input type="number" id="checkout-amount" value="${total}" class="inputx font-mono"></div><div><label class="text-xs font-black text-gray-500">Transaction ID</label><input type="text" id="checkout-trxid" class="inputx font-mono uppercase" placeholder="TXN ID" oninput="this.value=this.value.toUpperCase().replace(/\s/g,'')"></div></div><div class="mb-4"><label class="text-xs font-black text-gray-500">Payment Screenshot</label><div id="file-box" class="file-box"><input type="file" accept="image/*" onchange="readShot(this)"><div id="upload-empty"><i class="fa-solid fa-cloud-arrow-up text-blue-500 text-2xl"></i><div class="text-xs font-bold text-gray-500">Tap to upload screenshot</div></div><div id="upload-ready" class="hidden text-green-600 font-extrabold text-sm"><i class="fa-solid fa-circle-check text-2xl"></i><br><span id="upload-file-name"></span></div></div></div><button onclick="placeOrder()" id="place-order-btn" class="main-btn"><span id="place-normal">Order Place</span><span id="place-loading" class="hidden"><i class="fa-solid fa-spinner fa-spin mr-2"></i> Processing...</span></button><div class="bg-gray-50 border rounded-xl p-3 mt-3"><div id="pay-inst" class="text-xs text-gray-600 leading-relaxed"></div></div></div></div></div>`+footer())}
function openPaymentModal(id){selectedPaymentId=id;let p=paymentGateways.find(x=>+x.id===+id);if(!p)return err('Payment method not found.');let m=paymentMeta(p),total=cart.reduce((s,i)=>s+i.totalLinePrice,0);selectedPaymentMethod=p.name;currentScreenshotBase64=null;document.getElementById('pay-logo').src=m.logo;document.getElementById('pay-name').textContent=p.name;document.getElementById('pay-sub').textContent=m.sub;document.getElementById('pay-label').textContent=m.label;document.getElementById('pay-number').textContent=m.num;document.getElementById('pay-amount-label').textContent=m.amountLabel||'Amount (BDT)';let amount=document.getElementById('checkout-amount');if(amount){amount.value=m.amountCurrency==='USD'?'':total;amount.placeholder=m.amountCurrency==='USD'?'Amount in USD':String(total)}document.getElementById('pay-inst').innerHTML=m.inst.map((x,i)=>i===0?`<div class="font-black text-gray-800 mb-1">${esc(x)}</div>`:`<div class="flex gap-2"><b>${i}.</b><span>${esc(x)}</span></div>`).join('');document.getElementById('payment-modal').classList.remove('hidden');}
function closePaymentModal(){document.getElementById('payment-modal')?.classList.add('hidden');app.style.overflowY='auto'}function fallbackCopyText(text){let ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.left='-9999px';ta.style.top='0';document.body.appendChild(ta);ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();return ok}
function copyPayNumber(e){let num=document.getElementById('pay-number')?.innerText||'',btn=e.target.closest('button'),old=btn.innerHTML,done=()=>{if(btn){btn.innerHTML='<i class="fa-solid fa-check"></i> Copied';setTimeout(()=>btn.innerHTML=old,1200)}toast('Copied','info')};if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(num).then(done).catch(()=>{fallbackCopyText(num);done()})}else{fallbackCopyText(num);done()}}
function readShot(input){let f=input.files&&input.files[0];if(!f)return;if(!f.type.startsWith('image/'))return err('Please upload a valid image screenshot.');let r=new FileReader();r.onload=e=>{let img=new Image();img.onload=()=>{let canvas=document.createElement('canvas'),max=650,w=img.width,h=img.height;if(w>h&&w>max){h*=max/w;w=max}else if(h>w&&h>max){w*=max/h;h=max}else if(w>max){h*=max/w;w=max}canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0,w,h);currentScreenshotBase64=canvas.toDataURL('image/jpeg',.62);document.getElementById('file-box').classList.add('ready');document.getElementById('upload-empty').classList.add('hidden');document.getElementById('upload-ready').classList.remove('hidden');document.getElementById('upload-file-name').textContent=f.name;toast('Screenshot uploaded')};img.src=e.target.result};r.readAsDataURL(f)}
function txnRule(p){let n=String(p?.name||selectedPaymentMethod||'').toLowerCase(),t=String(p?.type||'').toLowerCase();if(n.includes('binance')||t.includes('binance'))return{r:/^[A-Z0-9]{6,40}$/,m:'Invalid Binance transaction/order ID. Use 6 to 40 letters or numbers.'};return{r:/^[A-Z0-9]{4,40}$/,m:'Invalid Transaction ID. Use 4 to 40 letters or numbers, no spaces or symbols.'}}
function placeOrder(){
  if(!validateCustomer()||!validateStock())return;
  let total=cart.reduce((s,i)=>s+i.totalLinePrice,0),amountEl=document.getElementById('checkout-amount'),trxEl=document.getElementById('checkout-trxid'),amount=+(amountEl?.value||0),trx=(trxEl?.value||'').trim().toUpperCase().replace(/\s/g,''),pay=paymentGateways.find(p=>+p.id===+selectedPaymentId),rule=txnRule(pay),meta=paymentMeta(pay||{}),isBinance=(meta.amountCurrency==='USD');
  if(!selectedPaymentMethod)return err('Please select a payment method.');
  if(!amount||amount<=0)return err(isBinance?'Please enter the paid USD amount.':'Please enter the paid amount.');
  if(!isBinance && amount!==total)return err(`Paid amount must match total amount: ৳${total}.`);
  if(!trx)return err('Please enter the Transaction ID.');
  if(!rule.r.test(trx))return err(rule.m);
  if(!currentScreenshotBase64)return err('Please upload the payment screenshot.');
  let btn=document.getElementById('place-order-btn');if(btn)btn.disabled=true;document.getElementById('place-normal')?.classList.add('hidden');document.getElementById('place-loading')?.classList.remove('hidden');
  let order={id:Date.now(),customerName:checkoutDraft.name,email:checkoutDraft.email||'N/A',phone:checkoutDraft.phone,items:[...cart],total,status:'Pending',date:new Date().toLocaleDateString(),paymentMethod:selectedPaymentMethod,trxId:trx,screenshot:currentScreenshotBase64,userEmail:currentUser?.email||checkoutDraft.email||'N/A',userPhone:currentUser?.phone||checkoutDraft.phone,paidAmount:amount,paidCurrency:isBinance?'USD':'BDT'};
  adminOrders.unshift(order);
  try{let local=safe('userpanel_myLocalOrders',[]);local.unshift(order);localStorage.setItem('userpanel_myLocalOrders',JSON.stringify(local))}catch(e){}
  cart=[];
  try{saveCart();saveAll()}catch(e){adminOrders[0].screenshot='Screenshot received but not stored due to browser storage limit';saveCart();saveAll()}
  closePaymentModal();toast('Order submitted successfully.');renderSuccess(order)
}
function renderSuccess(o){let wa=buildWa(o);setApp(`<div class="page-zoom checkout min-h-full p-5 flex items-center justify-center"><div class="bg-white border rounded-3xl shadow-xl p-6 text-center max-w-xl"><div class="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center text-5xl mx-auto mb-5 border"><i class="fas fa-check"></i></div><h2 class="text-2xl md:text-3xl font-extrabold text-gray-800 mb-4">Ordar Successfully Submitted</h2><p class="text-sm md:text-base text-gray-600 leading-relaxed mb-4">ধন্যবাদ আপনার অর্ডারটি সফলভাবে সাবমিট হয়েছে। আপনার পেমেন্টের তথ্য সঠিক থাকলে 3 থেকে 5 মিনিটের মধ্যেই আপনার দেওয়া হোয়াটসঅ্যাপ নাম্বারে যোগাযোগ করে আপনার কাঙ্খিত সাবস্ক্রিপশনটি প্রদান করা হবে।</p><p class="text-sm md:text-base font-bold text-gray-700 mb-6">সাবস্ক্রিপশনটি সফল ভাবে বুঝে পেতে দয়া করে হোয়াটসঅ্যাপ এ মেসেজ করুন।</p><a href="${attr(wa)}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 bg-[#25D366] text-white rounded-full py-3.5 font-black mb-3"><i class="fab fa-whatsapp text-xl"></i> WhatsApp এ মেসেজ করুন</a><button onclick="navigate('home')" class="main-btn"><i class="fas fa-store"></i> নতুন করে শপিং করুন</button></div></div>`)}function buildWa(o){let raw=appConfig.plugins?.whatsapp?.link||'https://wa.me/8801837322393',m=raw.match(/wa\.me\/(\d+)/),num=m?m[1]:'8801837322393',products=o.items.map(i=>`- ${i.name} (${i.duration}) x${i.qty} = ৳${i.totalLinePrice}`).join('\n'),paid=o.paidCurrency==='USD'?'$'+o.paidAmount:'৳'+o.paidAmount,msg=`আমি এই সাবস্ক্রিপশনটি অর্ডার করেছি, আমার পেমেন্টের তথ্য যাচাই করে দ্রুত সাবস্ক্রিপশনটি প্রদান করুন।

Order ID: #${o.id}
Name: ${o.customerName}
WhatsApp: ${o.phone}

Products:
${products}

Total: ৳${o.total}
Paid Amount: ${paid}
Payment Method: ${o.paymentMethod}
Transaction ID: ${o.trxId}`;return`https://wa.me/${num}?text=${encodeURIComponent(msg)}`}
function switchAuthMode(m){authMode=m;renderAuth()}
function processRegister(){let n=document.getElementById('reg-name').value.trim(),p=normalizePhone(document.getElementById('reg-phone').value.trim()),e=document.getElementById('reg-email').value.trim(),pw=document.getElementById('reg-pass').value.trim();if(!validName(n))return err('Please enter a valid full name.');if(!validPhone(p))return err('Please enter a valid WhatsApp number.');if(!validEmail(e)||!e)return err('Please enter a valid email.');if(pw.length<6)return err('Password must be at least 6 characters.');if(e===appConfig.adminEmail)return err('This email is reserved for admin.');if(appCustomers.find(c=>c.email===e||c.phone===p))return err('Email or phone already exists.');let u={id:Date.now(),name:n,phone:p,email:e,isEditing:false};appCustomers.push(u);currentUser=u;isLoggedIn=true;localStorage.setItem('userpanel_sg_user',JSON.stringify(u));saveAll();toast('Account created successfully');renderAuth()}function logout(){isLoggedIn=false;currentUser=null;localStorage.removeItem('userpanel_sg_user');toast('Logged out successfully');renderAuth()}function adminLogout(){isAdminLoggedIn=false;localStorage.removeItem('userpanel_sg_admin_until');toast('Admin logged out');navigate('auth')}function adminBack(){navigate('home')}
function adminBtn(t,l){return `<button onclick="switchAdminTab('${t}')" class="px-4 py-3 text-xs md:text-sm font-bold whitespace-nowrap border-b-2 transition ${adminTab===t?'border-primary text-primary bg-purple-50/50':'border-transparent text-gray-500 hover:text-gray-800'}">${esc(l)}</button>`}function stat(label,value,onClick,bg){return `<div onclick="${onClick}" class="stat" style="background:${bg}"><div class="stat-label">${esc(label)}</div><div class="stat-value">${esc(value)}</div></div>`}
function adminOrdersHTML(){let h=`<div class="bg-white p-4 rounded-2xl shadow-sm border mb-5"><div class="flex flex-col md:flex-row gap-3"><input placeholder="Search by name, phone, email, ID..." class="flex-1 border p-3 rounded-xl" value="${attr(currentAdminSearchTerm)}" oninput="currentAdminSearchTerm=this.value;renderAdmin()"><select class="border p-3 rounded-xl font-bold" onchange="currentAdminOrderFilter=this.value;renderAdmin()">${['All','Pending','Processing','Delivered','Cancelled','Fake'].map(s=>`<option ${currentAdminOrderFilter===s?'selected':''}>${s}</option>`).join('')}</select></div></div>`;let orders=adminOrders;if(currentAdminOrderFilter!=='All')orders=orders.filter(o=>o.status===currentAdminOrderFilter);if(currentAdminSearchTerm){let q=currentAdminSearchTerm.toLowerCase();orders=orders.filter(o=>String(o.customerName||'').toLowerCase().includes(q)||String(o.email||'').toLowerCase().includes(q)||String(o.phone||'').includes(q)||String(o.id).includes(q))}if(!orders.length)return h+'<div class="bg-white p-10 rounded-2xl text-center font-bold text-gray-400">No Orders Found</div>';h+='<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';orders.forEach(o=>{let items=(o.items||[]).map(i=>`<div class="bg-white border rounded p-2 mb-1 flex justify-between text-xs"><b>${esc(i.name)} <span class="text-gray-500">${esc(i.duration)}</span> x${+i.qty||1}</b><b class="text-primary">৳${+i.totalLinePrice||0}</b></div>`).join(''),shot=String(o.screenshot||'').startsWith('data:image/')?`<img src="${attr(o.screenshot)}" class="mt-3 w-full h-40 object-cover rounded-lg border cursor-pointer" onclick="viewScreenshot(${+o.id})">`:`<div class="text-xs text-red-500 font-bold mt-2 bg-red-50 p-2 rounded">${esc(o.screenshot&&o.screenshot!=='None'?o.screenshot:'No Screenshot Uploaded')}</div>`,wa=formatWa(o.phone);h+=`<div class="bg-white p-4 rounded-2xl shadow-sm border flex flex-col"><div class="flex justify-between border-b pb-3 mb-3"><b>Order #${esc(o.id)}</b><span class="text-[10px] font-bold px-3 py-1 rounded-full bg-yellow-100 text-yellow-700">${esc(o.status)}</span></div><div class="text-xs bg-gray-50 p-3 rounded-xl border mb-3"><div><b>Name:</b> ${esc(o.customerName)}</div><div><b>WhatsApp:</b> ${esc(o.phone)} <a href="https://wa.me/${attr(wa)}" target="_blank" rel="noopener noreferrer" class="text-green-600 font-bold">Chat</a></div><div><b>Email:</b> ${esc(o.email)}</div></div><div class="bg-purple-50 p-3 rounded-xl mb-3 border"><b class="text-xs text-primary">Payment Proof</b><div class="text-xs mt-2"><b>Method:</b> ${esc(o.paymentMethod||'N/A')}<br><b>TrxID:</b> <span class="font-mono">${esc(o.trxId||'N/A')}</span><br><b>Paid:</b> ${o.paidCurrency==='USD'?'$':'৳'}${+o.paidAmount||+o.total||0}</div>${shot}</div><div class="bg-gray-50 p-3 rounded-xl mb-3 flex-1">${items}<div class="text-right font-black pt-2 border-t">Total: <span class="text-primary">৳${+o.total||0}</span></div></div><div class="flex gap-2 mt-auto"><select class="border rounded-lg p-2 font-bold flex-1" onchange="changeOrderStatus(${+o.id},this.value)"><option value="" disabled selected>Update Status</option>${['Pending','Processing','Delivered','Cancelled','Fake'].map(s=>`<option>${s}</option>`).join('')}</select><button onclick="deleteOrder(${+o.id})" class="bg-red-50 text-red-600 p-2 rounded-lg px-4 border"><i class="fas fa-trash"></i></button></div></div>`});return h+'</div>'}
function formatWa(p){p=normalizePhone(p).replace(/^\+/,'');if(p.startsWith('880'))return p;if(p.startsWith('01'))return '88'+p;return p}function viewScreenshot(id){let o=adminOrders.find(x=>+x.id===+id);if(!o||!String(o.screenshot).startsWith('data:image/'))return;let d=document.createElement('div');d.className='absolute inset-0 bg-black/90 z-[95] flex items-center justify-center p-4';d.innerHTML=`<button onclick="this.parentElement.remove()" class="absolute top-4 right-4 w-10 h-10 bg-white/10 text-white rounded-full"><i class="fas fa-times"></i></button><img src="${attr(o.screenshot)}" class="max-w-full max-h-[90vh] object-contain rounded shadow-2xl">`;document.getElementById('app-wrapper').appendChild(d)}function changeOrderStatus(id,s){let o=adminOrders.find(x=>+x.id===+id);if(o){o.status=s;saveAll();toast('Order status updated');renderAdmin()}}function deleteOrder(id){if(confirm('Delete this order completely?')){adminOrders=adminOrders.filter(o=>+o.id!==+id);saveAll();toast('Order deleted');renderAdmin()}}
function openProductForm(id=null){editProductId=id;if(id!==null){let p=allProducts.find(x=>+x.id===+id);formVariants=p?.variants?JSON.parse(JSON.stringify(p.variants)):[]}else formVariants=[{duration:'1 Month',price:0},{duration:'3 Month',price:0},{duration:'6 Month',price:0},{duration:'1 Year',price:0}];switchAdminTab('product_form')}
function fillProductForm(){let p=allProducts.find(x=>+x.id===+editProductId);if(!p)return;document.getElementById('frm-name').value=p.name;document.getElementById('frm-img').value=p.imgUrl;document.getElementById('frm-orig').value=p.originalPrice||'';document.getElementById('frm-price').value=p.price||'';document.getElementById('frm-cat').value=p.cat;document.getElementById('frm-desc').value=p.description||'';document.getElementById('frm-stock').value=p.stockStatus||'stock'}function syncVars(){formVariants=formVariants.map((v,i)=>({duration:document.getElementById(`v-dur-${i}`)?.value.trim()||'',price:+(document.getElementById(`v-pri-${i}`)?.value||0)})).filter(v=>v.duration&&v.price>=0)}function addVariant(){syncVars();formVariants.push({duration:'',price:0});renderAdmin()}function removeVariant(i){syncVars();formVariants.splice(i,1);renderAdmin()}function saveProduct(){syncVars();let name=document.getElementById('frm-name').value.trim(),sale=+document.getElementById('frm-price').value||formVariants[0]?.price||0;if(!name)return err('Product name is required.');if(sale<0)return err('Sale price cannot be negative.');if(!formVariants.length)return err('At least one package is required.');let obj={id:editProductId||idCounter++,name,imgUrl:document.getElementById('frm-img').value.trim()||'https://placehold.co/500x500/f3e8ff/9b2cfa?text=Image',cat:document.getElementById('frm-cat').value,stockStatus:document.getElementById('frm-stock').value,price:sale,originalPrice:+document.getElementById('frm-orig').value||0,description:document.getElementById('frm-desc').value.trim(),variants:formVariants};if(editProductId){let i=allProducts.findIndex(x=>+x.id===+editProductId);if(i>-1)allProducts[i]={...allProducts[i],...obj};toast('Product updated successfully')}else{allProducts.unshift(obj);toast('Product added successfully')}normalize();saveAll();switchAdminTab('products')}
function addCustomer(){openAdminModal('Add New Customer',`<input id="mdl-cust-name" placeholder="Customer Name" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-phone" placeholder="WhatsApp Number" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-email" placeholder="Email Address" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-pass" placeholder="Password" class="w-full border p-2.5 rounded">`,()=>{let n=document.getElementById('mdl-cust-name').value.trim(),p=normalizePhone(document.getElementById('mdl-cust-phone').value.trim()),e=document.getElementById('mdl-cust-email').value.trim(),pa=document.getElementById('mdl-cust-pass').value.trim();if(!validName(n)||!validPhone(p)||!validEmail(e))return err('Please fill valid customer information.');if(appCustomers.find(c=>c.email===e||c.phone===p))return err('Email or phone already exists.');appCustomers.push({id:Date.now(),name:n,phone:p,email:e,isEditing:false});saveAll();closeAdminModal();toast('Customer added');renderAdmin()})}function editCustomer(id){let c=appCustomers.find(x=>+x.id===+id);if(c)c.isEditing=true;renderAdmin()}function saveCustomer(id){let c=appCustomers.find(x=>+x.id===+id);if(!c)return;c.name=document.getElementById(`cust-name-${id}`).value.trim();c.phone=normalizePhone(document.getElementById(`cust-phone-${id}`).value.trim());c.email=document.getElementById(`cust-email-${id}`).value.trim();if(!validName(c.name)||!validPhone(c.phone)||!validEmail(c.email))return err('Please fill valid customer information.');c.isEditing=false;saveAll();toast('Customer updated');renderAdmin()}function deleteCustomer(id){if(confirm('Delete this customer permanently?')){appCustomers=appCustomers.filter(x=>+x.id!==+id);saveAll();toast('Customer deleted');renderAdmin()}}
function addPayment(){openAdminModal('Add Payment Method',`<input id="mdl-pay-name" placeholder="Method Name" class="w-full border p-2.5 mb-3 rounded"><textarea id="mdl-pay-num" rows="3" placeholder="Account Number or Info" class="w-full border p-2.5 rounded"></textarea>`,()=>{let n=document.getElementById('mdl-pay-name').value.trim(),num=document.getElementById('mdl-pay-num').value.trim();if(!n||!num)return err('Please fill all fields.');paymentGateways.push({id:Date.now(),name:n,type:n.split(' ')[0]||'Misc',number:num.replace(/\n/g,'<br>'),active:true,isEditing:false});saveAll();closeAdminModal();toast('Payment method added');renderAdmin()})}
function addPlugin(){openAdminModal('Add Float Plugin',`<input id="mdl-plug-name" placeholder="Plugin Name" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-plug-link" placeholder="Link / URL" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-plug-icon" placeholder="Icon Class" class="w-full border p-2.5 rounded">`,()=>{let n=document.getElementById('mdl-plug-name').value.trim(),l=document.getElementById('mdl-plug-link').value.trim(),ic=document.getElementById('mdl-plug-icon').value.trim()||'fas fa-link';if(!n||!l)return err('Name and link are required.');let k=n.toLowerCase().replace(/[^a-z0-9]/g,'')||('plugin'+Date.now());appConfig.plugins[k]={name:n,link:l,icon:ic,color:'bg-gray-500',active:true,isEditing:false};saveAll();closeAdminModal();applyConfig();toast('Plugin added');renderAdmin()})}function addSlider(){openAdminModal('Add New Slider',`<input id="mdl-slider-title" placeholder="Slider Title" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-slider-url" placeholder="Image URL" class="w-full border p-2.5 rounded">`,()=>{let title=document.getElementById('mdl-slider-title').value.trim()||'New Slider',url=document.getElementById('mdl-slider-url').value.trim();if(!url)return err('Image URL is required.');appSliders.push({id:Date.now(),title,imgUrl:url});saveAll();closeAdminModal();toast('Slider added');renderAdmin()})}function deleteSlider(id){if(confirm('Delete this slide?')){appSliders=appSliders.filter(x=>+x.id!==+id);saveAll();toast('Slider deleted');renderAdmin()}}function saveAdminLogin(){let e=document.getElementById('admin-email').value.trim(),p=document.getElementById('admin-pass').value.trim();if(!e||!p)return err('Email and password required.');appConfig.adminEmail=e;appConfig.adminPassword=p;saveAll();toast('Admin login updated');renderAdmin()}
function openAdminModal(title,body,saveFn){adminModalSave=saveFn;document.getElementById('admin-dynamic-modal')?.remove();let d=document.createElement('div');d.id='admin-dynamic-modal';d.className='absolute inset-0 bg-black/70 z-[90] flex items-center justify-center px-4';d.innerHTML=`<div class="bg-white p-6 rounded-xl w-full max-w-sm shadow-2xl"><h3 class="font-bold text-lg mb-4 text-gray-800 border-b pb-2">${esc(title)}</h3>${body}<div class="flex gap-3 mt-5"><button onclick="closeAdminModal()" class="flex-1 bg-gray-100 text-gray-600 font-bold py-2.5 rounded">Cancel</button><button onclick="saveAdminModal()" class="flex-1 bg-primary text-white font-bold py-2.5 rounded shadow-lg">Save</button></div></div>`;document.getElementById('app-wrapper').appendChild(d)}function closeAdminModal(){document.getElementById('admin-dynamic-modal')?.remove();adminModalSave=null}function saveAdminModal(){if(adminModalSave)adminModalSave()}
function initSortable(){let el=document.getElementById('admin-product-list');if(el&&window.Sortable)new Sortable(el,{handle:'.drag-handle',animation:120,ghostClass:'sortable-ghost',onEnd:e=>{let m=allProducts.splice(e.oldIndex,1)[0];allProducts.splice(e.newIndex,0,m);saveAll()}});let cat=document.getElementById('admin-category-list');if(cat&&window.Sortable)new Sortable(cat,{handle:'.drag-handle',animation:120,ghostClass:'sortable-ghost',onEnd:e=>{let m=appCategories.splice(e.oldIndex,1)[0];appCategories.splice(e.newIndex,0,m);saveAll();updateSidebarCategories();renderAdmin()}})}
function navigate(v){if(v==='auth'&&isAdminLoggedIn)v='admin';if(v==='admin'&&!isAdminLoggedIn){authMode='login';currentView='auth';setupLayout('auth');renderAuth();err('Please login.');return}if(v!==currentView)previousView=currentView;if(!['shop','home'].includes(v)){searchQuery='';let s=document.getElementById('main-search-input');if(s)s.value=''}currentView=v;setupLayout(v);if(v==='home')renderHome();else if(v==='shop')renderShop();else if(v==='cart')renderCart();else if(v==='auth')renderAuth();else if(v==='admin')renderAdmin();document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));document.querySelectorAll(`[data-nav="${v}"]`).forEach(x=>x.classList.add('active'));app.scrollTo(0,0)}
function adminSectionWrap(title,icon,body,parent){
  parent = parent || adminParentForTab(adminTab);
  return `<div class="admin-section-head"><h2><i class="${icon} text-primary mr-2"></i>${esc(title)}</h2><button onclick="switchAdminTab('${parent}')" class="admin-close-btn" aria-label="Back"><i class="fas fa-times"></i></button></div>${body}`;
}



/* ================= V5 ADMIN + STORE CONTROL OVERRIDES ================= */
(function(){
  const css = `
    #main-header img{height:3.9rem!important;max-height:3.9rem!important}@media(min-width:768px){#main-header img{height:6rem!important;max-height:6rem!important}}
    .admin-logo-head{height:44px;max-width:210px;object-fit:contain}.admin-add-btn{background:#111827!important;color:#fff!important;font-weight:900!important;border-radius:14px!important;padding:12px 18px!important;box-shadow:0 10px 24px rgba(15,23,42,.16)!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;white-space:nowrap!important}.admin-add-btn:hover{background:#000!important}.admin-icon-delete{width:38px;height:38px;border-radius:12px;border:1px solid #fecaca;background:#fff1f2;color:#dc2626;display:flex;align-items:center;justify-content:center;flex-shrink:0}.admin-mini-card{border:1px solid #e5e7eb;background:#f8fafc;border-radius:16px;padding:14px}.admin-control-card{background:#fff;border:1px solid #eef2f7;border-radius:18px;padding:16px;box-shadow:0 8px 24px rgba(15,23,42,.055)}.footer-editor-card{border:1px solid #e5e7eb;background:#f8fafc;border-radius:16px;padding:14px}.footer-policy-body{white-space:pre-wrap;word-break:break-word}.admin-filter-pill{display:inline-flex;align-items:center;gap:6px;border:1px solid #e5e7eb;border-radius:999px;padding:6px 10px;font-size:11px;font-weight:900;color:#64748b;background:#fff;margin-bottom:12px}.site-desc-footer{white-space:pre-wrap;word-break:break-word}.category-name-full{font-weight:900;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;display:block}.one-line-grid{display:grid;grid-template-columns:minmax(0,1fr) 42px;align-items:center;gap:10px}.checkout .order-top-title{display:none!important}.admin-payment-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  `;
  let style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
})();

let currentProductFilterV5 = 'all';
function ensureSiteConfig(){
  appConfig.site = appConfig.site || {};
  appConfig.site.name = appConfig.site.name || 'SubGallery BD';
  appConfig.site.logo = appConfig.site.logo || 'https://i.postimg.cc/ZqsVzjBp/Picsart-26-05-08-01-35-20-373.png';
  appConfig.site.footerLogo = appConfig.site.footerLogo || appConfig.site.logo || 'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
  appConfig.site.description = appConfig.site.description || '';
  appConfig.footerInfo = appConfig.footerInfo || {};
  appConfig.footerInfo.address = (appConfig.footerInfo.address ?? 'Mirpur 10, Road No: 12, House No: 12, Dhaka, Bangladesh, 1216');
  appConfig.footerInfo.policies = appConfig.footerInfo.policies || {
    delivery:{title:'Delivery Information',body:'আমাদের সকল সাবস্ক্রিপশন এবং অ্যাকাউন্ট ডিজিটাল প্রোডাক্ট। অর্ডার কনফার্ম হওয়ার সাথে সাথে ৫-১০ মিনিটের মধ্যে আপনার প্রদান করা ইমেইল অথবা হোয়াটসঅ্যাপ নম্বরে অ্যাকাউন্টের লগইন ডিটেইলস পাঠিয়ে দেওয়া হবে। কোনো ফিজিক্যাল শিপিং করা হয় না।',active:true},
    privacy:{title:'Privacy Policy',body:'SubGallery BD আপনার গোপনীয়তা রক্ষায় বদ্ধপরিকর। অর্ডার প্রসেস করার জন্য আমরা শুধুমাত্র আপনার নাম, ইমেইল ও ফোন নম্বর সংগ্রহ করি। আপনার দেওয়া কোনো তথ্য থার্ড-পার্টি কারো সাথে শেয়ার করা হয় না।',active:true},
    terms:{title:'Terms & Condition',body:'অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করা কঠোরভাবে নিষেধ। নিয়ম ভঙ্গ করলে অ্যাকাউন্টের ওয়ারেন্টি বাতিল হয়ে যাবে।',active:true},
    return:{title:'Order & Return',body:'ডিজিটাল প্রোডাক্ট হওয়ায় ডেলিভারির পর সাধারণ কারণে রিফান্ড করা হয় না। তবে অ্যাকাউন্ট কাজ না করলে এবং আমরা ২৪-৪৮ ঘণ্টার মধ্যে রিপ্লেসমেন্ট দিতে ব্যর্থ হলে রিফান্ড দেওয়া হবে।',active:true}
  };
}
const oldApplyConfigV5 = applyConfig;
applyConfig = function(){
  ensureSiteConfig();
  oldApplyConfigV5();
  document.querySelectorAll('#main-header img').forEach(img=>{img.src=appConfig.site.logo;img.alt=appConfig.site.name;});
  document.title=appConfig.site.name || 'SubGallery BD';
};
const oldSaveAllV5 = saveAll;
saveAll = function(){ensureSiteConfig(); oldSaveAllV5();};
const oldLoadAllV5 = loadAll;
loadAll = function(){oldLoadAllV5(); ensureSiteConfig();};
function setProductFilterV5(filter){currentProductFilterV5=filter;adminTab='products';renderAdmin();}
function dashboardAdminHTML(){
  let totalO=adminOrders.length,pending=adminOrders.filter(o=>o.status==='Pending').length,processing=adminOrders.filter(o=>o.status==='Processing').length,delivered=adminOrders.filter(o=>o.status==='Delivered').length,cancelled=adminOrders.filter(o=>o.status==='Cancelled').length,fake=adminOrders.filter(o=>o.status==='Fake').length;
  let stock=allProducts.filter(p=>p.stockStatus==='stock').length,sold=allProducts.filter(p=>p.stockStatus==='soldout').length;
  return `<div class="admin-card"><div class="admin-title"><i class="fas fa-receipt text-primary"></i> Order Information</div><div class="admin-grid">${stat('Total Order',totalO,"filterOrders('All')",'linear-gradient(135deg,#eff6ff,#dbeafe)')}${stat('Pending Order',pending,"filterOrders('Pending')",'linear-gradient(135deg,#fffbeb,#fef3c7)')}${stat('Processing Order',processing,"filterOrders('Processing')",'linear-gradient(135deg,#eef2ff,#e0e7ff)')}${stat('Delivered Order',delivered,"filterOrders('Delivered')",'linear-gradient(135deg,#ecfdf5,#d1fae5)')}${stat('Cancel Order',cancelled,"filterOrders('Cancelled')",'linear-gradient(135deg,#f8fafc,#e2e8f0)')}${stat('Fake Order',fake,"filterOrders('Fake')",'linear-gradient(135deg,#fff1f2,#fee2e2)')}</div></div><div class="admin-card"><div class="admin-title"><i class="fas fa-box text-primary"></i> Product Information</div><div class="admin-grid">${stat('Total Product',allProducts.length,"setProductFilterV5('all')",'linear-gradient(135deg,#faf5ff,#f3e8ff)')}${stat('Stock Product',stock,"setProductFilterV5('stock')",'linear-gradient(135deg,#ecfdf5,#d1fae5)')}${stat('Sold Out Product',sold,"setProductFilterV5('soldout')",'linear-gradient(135deg,#fff1f2,#fee2e2)')}${stat('Categories',appCategories.length,"switchAdminTab('categories')",'linear-gradient(135deg,#eef2ff,#dbeafe)')}</div></div>`;
}
function saveFooterAddress(){ensureSiteConfig();appConfig.footerInfo.address=document.getElementById('footer-address').value.trim();saveAll();toast('Address updated');renderAdmin();}
function editFooterPolicy(k){ensureSiteConfig();if(appConfig.footerInfo.policies[k])appConfig.footerInfo.policies[k].isEditing=true;renderAdmin();}
function saveFooterPolicy(k){ensureSiteConfig();let p=appConfig.footerInfo.policies[k];if(!p)return;p.title=document.getElementById('foot-title-'+k).value.trim()||'Footer Info';p.body=document.getElementById('foot-body-'+k).value;p.isEditing=false;saveAll();toast('Footer information updated');renderAdmin();}
function deleteFooterPolicy(k){ensureSiteConfig();if(confirm('Delete this footer information?')){delete appConfig.footerInfo.policies[k];saveAll();toast('Footer information deleted');renderAdmin();}}
function toggleFooterPolicy(k){ensureSiteConfig();let p=appConfig.footerInfo.policies[k];if(!p)return;p.active=p.active===false;saveAll();renderAdmin();}
function addFooterPolicy(){openAdminModal('Add Footer Information',`<input id="mdl-foot-title" placeholder="Title" class="w-full border p-2.5 mb-3 rounded"><textarea id="mdl-foot-body" rows="5" placeholder="Information" class="w-full border p-2.5 rounded"></textarea>`,()=>{ensureSiteConfig();let t=document.getElementById('mdl-foot-title').value.trim(),b=document.getElementById('mdl-foot-body').value;if(!t)return err('Title required.');let k='custom_'+Date.now();appConfig.footerInfo.policies[k]={title:t,body:b,active:true};saveAll();closeAdminModal();toast('Footer information added');renderAdmin();});}
function renderCart(){
  clearInterval(slideTimer);selectedPaymentId=null;selectedPaymentMethod='';currentScreenshotBase64=null;if(!cart.length){setApp(`<div class="flex flex-col items-center justify-center min-h-[70vh] bg-white text-center px-5"><i class="fas fa-shopping-basket text-7xl md:text-9xl text-gray-200 mb-6"></i><h2 class="text-xl md:text-2xl font-bold text-gray-700">Cart is Empty!</h2><button onclick="navigate('home')" class="mt-8 bg-primary text-white px-8 py-3 rounded-full font-bold shadow-lg">Shop Now</button></div>`+footer());return}normalize();saveCart();let total=cart.reduce((s,i)=>s+i.totalLinePrice,0);checkoutDraft={name:checkoutDraft.name||currentUser?.name||'',phone:checkoutDraft.phone||currentUser?.phone||'',email:checkoutDraft.email||currentUser?.email||''};setApp(`<div class="page-zoom checkout p-4 md:p-8 pb-10"><div class="shell"><div class="cardx"><div class="font-black mb-3"><i class="fas fa-user text-primary"></i> Customer Information</div><div class="grid md:grid-cols-2 gap-3"><input id="checkout-name" value="${attr(checkoutDraft.name)}" placeholder="Full Name (Required)" class="inputx"><input id="checkout-phone" value="${attr(checkoutDraft.phone)}" placeholder="WhatsApp Number (Required)" class="inputx"><input id="checkout-email" value="${attr(checkoutDraft.email)}" placeholder="Email Address (Optional)" class="inputx md:col-span-2"></div></div><div class="cardx"><div class="font-black mb-3"><i class="fas fa-box-open text-primary"></i> Selected Product Details</div>${renderItems(true)}<div class="flex justify-between items-center font-extrabold text-gray-800 text-lg md:text-2xl border-t pt-3 mt-2 px-1"><span>Total Amount</span><span class="text-primary grand-total">৳${total}</span></div></div><button onclick="goToPaymentPage()" id="order-form-btn" class="main-btn"><i class="fas fa-credit-card mr-2"></i> Place Order - ৳${total}</button></div></div>`+footer());
}


/* ================= V6 FINAL OVERRIDES ================= */
const LOGO_V6 = 'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
const DEFAULT_CONTACTS_V6 = [
  {id:1,type:'call',label:'Call',value:'+8809638575827'},
  {id:2,type:'whatsapp',label:'Whatsapp',value:'01837322393'},
  {id:3,type:'facebook',label:'Facebook',value:'https://www.facebook.com/SubGalleryBD02'},
  {id:4,type:'email',label:'Email',value:'subgallerybd@gmail.com'},
  {id:5,type:'telegram',label:'Telegram',value:'https://t.me/SubGallery_BD'}
];
const PRODUCT_IMAGES_V6 = {
  'Netflix Premium':'https://i.postimg.cc/VNqLMHQh/Picsart-26-04-21-20-36-39-383.jpg',
  'Amazon Prime Video':'https://i.postimg.cc/YS6qgyKD/Picsart-26-04-21-20-38-58-893.jpg',
  'YouTube Premium':'https://i.postimg.cc/W4GbrfLf/Picsart-26-04-21-20-33-57-439-(1).jpg',
  'HBO Max Premium':'https://i.postimg.cc/JnR7QcMF/Picsart-26-04-21-20-57-09-465.jpg',
  'SonyLIV Premium':'https://i.postimg.cc/XJnNgc4m/Picsart-26-04-30-14-07-03-389.jpg',
  'Hoichoi Premium':'https://i.postimg.cc/vBG8vLGF/Picsart-26-04-21-21-16-30-157.jpg',
  'Chorki Premium':'https://i.postimg.cc/Kzmc5rm2/Picsart-26-04-21-21-23-14-120.jpg',
  'Bongo Premium':'https://i.postimg.cc/TwT2cqTP/Picsart-26-04-21-21-25-25-608.jpg',
  'Crunchyroll Premium':'https://i.postimg.cc/63B6hLBs/Picsart-26-04-21-21-11-13-024.jpg',
  'Disney+ Premium':'https://i.postimg.cc/Zq8K3DtM/Picsart-26-04-21-20-41-42-329.jpg',
  'Apple TV+':'https://i.postimg.cc/C1wM4HwV/Picsart-26-04-21-21-13-46-483.jpg',
  'Hulu Premium':'https://i.postimg.cc/QMQx5nZL/Picsart-26-04-21-21-02-23-535.jpg',
  'JioHotstar Premium':'https://i.postimg.cc/mDTZSNB5/Picsart-26-04-21-21-06-58-759.jpg',
  'ZEE5 Premium':'https://i.postimg.cc/d02tdSPb/Picsart-26-04-21-20-51-40-525.jpg',
  'AMC+':'https://i.postimg.cc/85TkbBTG/Picsart-26-04-21-23-41-46-032.jpg',
  'Ullu Premium':'https://i.postimg.cc/hjK40bck/Picsart-26-04-21-21-09-14-151.jpg',
  'ChatGPT Plus':'https://i.postimg.cc/xC9jPy9J/Picsart-26-04-21-23-46-52-391.jpg',
  'Gemini Pro':'https://i.postimg.cc/3R98f4wx/Picsart-26-04-21-23-48-46-380.jpg',
  'Perplexity Premium':'https://i.postimg.cc/j5vx3wj2/Picsart-26-04-21-23-51-04-746.jpg',
  'Super Grok AI':'https://i.postimg.cc/bJLyVDvv/Picsart-26-04-21-23-50-33-980.jpg',
  'Grammarly Premium':'https://i.postimg.cc/26CjxFCW/Picsart-26-04-22-00-03-14-511.jpg',
  'QuillBot Premium':'https://i.postimg.cc/nzTFSjLB/Picsart-26-04-22-00-07-59-087.jpg',
  'LinkedIn Premium':'https://i.postimg.cc/B6NS7LvK/Picsart-26-04-22-00-09-49-694.jpg',
  'Zoom Pro':'https://i.postimg.cc/cHTxkgJ3/Picsart-26-04-22-00-10-31-424.jpg',
  'Telegram Premium':'https://i.postimg.cc/rmgVZ0p1/Picsart-26-04-22-00-11-30-118.jpg',
  'Truecaller Premium':'https://i.postimg.cc/JnKrYDhT/Picsart-26-04-22-00-12-52-560.jpg',
  'Adobe Creative Cloud':'https://i.postimg.cc/qqRkPJtj/Picsart-26-04-22-00-13-31-297.jpg',
  'Photoshop Pro':'https://i.postimg.cc/4ydJDfKP/Picsart-26-04-22-00-17-41-190.jpg',
  'Lightroom Pro':'https://i.postimg.cc/3R98f4wn/Picsart-26-04-22-00-15-59-808.jpg',
  'Canva Pro':'https://i.postimg.cc/gjJYCzwC/Picsart-26-04-22-00-26-14-436.jpg',
  'CapCut Pro':'https://i.postimg.cc/8c512pJQ/Picsart-26-04-22-00-26-46-499.jpg',
  'PhotoRoom Pro':'https://i.postimg.cc/FzR9Mrfx/Picsart-26-04-22-00-21-36-416.jpg',
  'Picsart Pro':'https://i.postimg.cc/tTDqvZgM/Picsart-26-04-22-00-22-20-754.jpg',
  'Remini Pro':'https://i.postimg.cc/d31qbs7W/Picsart-26-04-22-00-25-17-348.jpg',
  'Camscanner Premium':'https://i.postimg.cc/Vkd237YD/Picsart-26-04-29-20-05-29-533.jpg',
  'Acrobat Reader':'https://i.postimg.cc/9M1mgRf8/Picsart-26-04-22-00-14-51-033.jpg',
  'Google One Storage':'https://i.postimg.cc/yxbVBMcq/Picsart-26-04-22-00-28-54-225.jpg',
  'Apple One':'https://i.postimg.cc/cCHspxg1/Picsart-26-04-22-00-28-20-739.jpg',
  'iCloud Storage':'https://i.postimg.cc/D0Z29vJ3/Picsart-26-04-22-00-27-42-208.jpg',
  'Spotify Premium':'https://i.postimg.cc/bJqYRHqJ/Picsart-26-04-21-23-43-11-353.jpg',
  'Apple Music':'https://i.postimg.cc/50f9mqfy/Picsart-26-04-21-23-43-56-575.jpg',
  'YouTube Music Premium':'https://i.postimg.cc/xC9jPy9f/Picsart-26-04-21-23-42-33-954.jpg',
  'Amazon Music':'https://i.postimg.cc/bJqYRHqZ/Picsart-26-04-21-23-44-52-262.jpg',
  'Deezer Premium':'https://i.postimg.cc/LXm4VBmn/Picsart-26-04-21-23-45-29-908.jpg',
  'TIDAL':'https://i.postimg.cc/7LPwG1D0/file-000000003d0472099db8c036997b564c.png',
  'Microsoft 365':'https://i.postimg.cc/jjH3byPq/Picsart-26-04-25-11-23-37-871.jpg',
  'Microsoft Office':'https://i.postimg.cc/xdvp2LM0/Picsart-26-04-25-11-26-28-254.jpg',
  'Windows Activation':'https://i.postimg.cc/25Q9Dnh8/Picsart-26-04-25-11-13-46-024.jpg',
  'IDM Lifetime License':'https://i.postimg.cc/QMQY3c18/Picsart-26-04-25-10-29-09-023.jpg',
  'NordVPN Premium':'https://i.postimg.cc/D0M2F9Lk/Picsart-26-04-22-13-10-40-334.jpg',
  'ExpressVPN':'https://i.postimg.cc/sf4zcZLj/Picsart-26-04-22-13-14-00-544.webp',
  'Surfshark VPN':'https://i.postimg.cc/MZmwDjLW/Picsart-26-04-22-13-14-41-221.webp',
  'Proton VPN':'https://i.postimg.cc/5yRx1hLt/Picsart-26-04-22-13-18-28-326.webp',
  'CyberGhost VPN':'https://i.postimg.cc/C5QFY3kB/Picsart-26-04-22-13-15-54-816.jpg',
  'IPVanish VPN':'https://i.postimg.cc/C5QFY3kp/Picsart-26-04-22-13-15-20-268.jpg',
  'PureVPN':'https://i.postimg.cc/SRvyqBCY/Picsart-26-04-22-13-17-59-608.webp',
  'Panda VPN':'https://i.postimg.cc/90nWV6ZQ/Picsart-26-04-22-13-17-25-294.jpg',
  'Hotspot Shield':'https://i.postimg.cc/D0M2F9L7/Picsart-26-04-22-13-16-50-030.jpg'
};
function restoreV6Assets(){
  ensureSiteConfig();
  let migrated = localStorage.getItem('userpanel_sg_v6_assets_restored') === '1';
  allProducts.forEach(p=>{
    let pair = Object.entries(PRODUCT_IMAGES_V6).find(([k]) => String(p.name||'').includes(k) || k.includes(String(p.name||'')));
    let img = pair ? pair[1] : '';
    if(img && (!migrated || !p.imgUrl || String(p.imgUrl).includes('placehold.co'))) p.imgUrl = img;
    if(p.name === 'Google One Storage') p.imgUrl = PRODUCT_IMAGES_V6['Google One Storage'];
  });
  if(!migrated || !appConfig.site.logo || String(appConfig.site.logo).includes('placehold.co')){
    appConfig.site.logo = LOGO_V6;
    appConfig.site.footerLogo = LOGO_V6;
  }
  if(!appConfig.footerInfo.contacts || !Array.isArray(appConfig.footerInfo.contacts) || !appConfig.footerInfo.contacts.length){
    appConfig.footerInfo.contacts = JSON.parse(JSON.stringify(DEFAULT_CONTACTS_V6));
  }
  localStorage.setItem('userpanel_sg_v6_assets_restored','1');
}
const oldLoadAllV6 = loadAll;
loadAll = function(){oldLoadAllV6(); restoreV6Assets(); normalize(); try{saveAll();}catch(e){}};
const oldSaveAllV6 = saveAll;
saveAll = function(){ensureSiteConfig(); if(!appConfig.footerInfo.contacts) appConfig.footerInfo.contacts=[]; oldSaveAllV6();};
function contactHrefV6(c){
  let type=String(c.type||'').toLowerCase(),v=String(c.value||'').trim();
  if(type==='call') return 'tel:'+v.replace(/\s/g,'');
  if(type==='whatsapp') return 'https://wa.me/88'+v.replace(/[^0-9]/g,'').replace(/^88/,'');
  if(type==='email') return 'mailto:'+v;
  return v;
}
function contactIconV6(type){
  type=String(type||'').toLowerCase();
  if(type==='call')return 'fas fa-phone-alt';
  if(type==='whatsapp')return 'fab fa-whatsapp';
  if(type==='facebook')return 'fab fa-facebook-f';
  if(type==='email')return 'fas fa-envelope';
  if(type==='telegram')return 'fab fa-telegram-plane';
  return 'fas fa-link';
}
function footerContactTypeOptionsV6(selected){return ['call','whatsapp','facebook','email','telegram','link'].map(t=>`<option value="${t}" ${selected===t?'selected':''}>${t}</option>`).join('')}
function footerContactRowV6(c){
  if(c.isEditing) return `<div class="footer-contact-card border-primary bg-purple-50"><div class="grid gap-3"><select id="contact-type-${+c.id}" class="border p-2.5 rounded">${footerContactTypeOptionsV6(c.type)}</select><input id="contact-label-${+c.id}" value="${attr(c.label)}" class="border p-2.5 rounded" placeholder="Label"><input id="contact-value-${+c.id}" value="${attr(c.value)}" class="border p-2.5 rounded" placeholder="Value / Link"><button onclick="saveFooterContact(${+c.id})" class="admin-add-btn w-full">Save Contact</button></div></div>`;
  return `<div class="footer-contact-card"><div class="footer-contact-view"><div class="min-w-0"><div class="footer-contact-label"><i class="${contactIconV6(c.type)} text-primary mr-1"></i>${esc(c.label)}</div><div class="footer-contact-value">${esc(c.value)}</div></div><div class="admin-actions-right"><button onclick="editFooterContact(${+c.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterContact(${+c.id})" class="admin-text-btn delete">Delete</button></div></div></div>`;
}



/* ================= V7 REQUEST FIXES ================= */
const MAIN_LOGO_V7 = 'https://i.postimg.cc/ZqsVzjBp/Picsart-26-05-08-01-35-20-373.png';
const FOOTER_ADMIN_LOGO_V7 = 'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
const DEFAULT_SLIDERS_V7 = [
  {id:1,imgUrl:'https://i.postimg.cc/yYqJJGGk/Picsart-26-05-03-03-58-47-328.jpg',title:'Slider 1'},
  {id:2,imgUrl:'https://i.postimg.cc/ZKk99QQ9/IMG-20260506-040715-642file-0000000003e87209b59beaf641437949.png',title:'Slider 2'},
  {id:3,imgUrl:'https://i.postimg.cc/X7MZZPPG/IMG-20260506-040715-716file-0000000092787209a0d75d5e3af20576.png',title:'Slider 3'},
  {id:4,imgUrl:'https://i.postimg.cc/pXN99SSr/file-00000000478c7207a419293a3fbfc2c0.webp',title:'Slider 4'}
];
function v7RestoreImportantAssets(){
  ensureSiteConfig();
  appConfig.site.logo = MAIN_LOGO_V7;
  appConfig.site.footerLogo = FOOTER_ADMIN_LOGO_V7;
  let existing = Array.isArray(appSliders) ? appSliders : [];
  let byUrl = new Set(existing.map(s=>String(s.imgUrl||'')));
  DEFAULT_SLIDERS_V7.forEach(s=>{ if(!byUrl.has(s.imgUrl)) existing.push({...s}); });
  if(existing.length < 4) existing = DEFAULT_SLIDERS_V7.map(s=>({...s}));
  appSliders = existing;
}
const v7OldLoadAll = loadAll;
loadAll = function(){
  v7OldLoadAll();
  v7RestoreImportantAssets();
  normalize();
  try{ saveAll(); }catch(e){}
};
const v7OldApplyConfig = applyConfig;
applyConfig = function(){
  v7RestoreImportantAssets();
  v7OldApplyConfig();
  document.querySelectorAll('#main-header img').forEach(img=>{ img.src=MAIN_LOGO_V7; img.alt=appConfig.site.name||'SubGallery BD'; });
};

(function(){
  const css = document.createElement('style');
  css.textContent = `
    #main-header img{height:4.4rem!important;max-height:4.4rem!important;object-fit:contain!important;}
    @media(min-width:768px){#main-header img{height:6.4rem!important;max-height:6.4rem!important;}}
    .admin-logo-head{height:56px!important;max-height:56px!important;max-width:240px!important;object-fit:contain!important;}
    .admin-add-wrap,.product-list-top,.admin-form-action-row{display:flex!important;justify-content:center!important;align-items:center!important;text-align:center!important;width:100%!important;}
    .admin-add-btn{margin-left:auto!important;margin-right:auto!important;align-self:center!important;text-align:center!important;justify-content:center!important;}
    .admin-actions-right{margin-left:auto!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;flex-shrink:0!important;}
    .admin-row-flex{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;}
    .admin-one-line{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;min-width:0!important;display:block!important;}
    @media(max-width:767px){.admin-panel #admin-product-list .stock-badge{display:none!important;}}
  `;
  document.head.appendChild(css);
})();
function slidersHTML(){
  v7RestoreImportantAssets();
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addSlider()" class="admin-add-btn"><i class="fas fa-plus"></i> Add New Slide</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${appSliders.length?appSliders.map(s=>`<div class="border p-3 rounded-xl flex items-center justify-between bg-gray-50 gap-3"><div class="flex items-center gap-4 min-w-0"><img src="${attr(s.imgUrl)}" class="w-24 h-14 md:w-32 md:h-20 object-cover rounded-lg border shrink-0"><b class="truncate">${esc(s.title)}</b></div><button onclick="deleteSlider(${+s.id})" class="admin-icon-delete"><i class="fas fa-trash"></i></button></div>`).join(''):'<p class="text-sm text-gray-500 text-center col-span-2 bg-gray-50 p-8 rounded-xl border border-dashed">No sliders found.</p>'}</div></div>`;
}
function customersHTML(){
  let h=`<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addCustomer()" class="admin-add-btn"><i class="fas fa-plus"></i> Add User</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;
  appCustomers.forEach(c=>{if(c.isEditing)h+=`<div class="border p-4 rounded-xl border-primary bg-purple-50 flex flex-col gap-3 shadow-md"><input id="cust-name-${+c.id}" value="${attr(c.name)}" class="border p-2.5 text-sm rounded"><input id="cust-phone-${+c.id}" value="${attr(c.phone)}" class="border p-2.5 text-sm rounded"><input id="cust-email-${+c.id}" value="${attr(c.email)}" class="border p-2.5 text-sm rounded"><input id="cust-pass-${+c.id}" value="${attr(c.password)}" class="border p-2.5 text-sm rounded"><div class="admin-form-action-row"><button onclick="saveCustomer(${+c.id})" class="admin-add-btn">Save Changes</button></div></div>`;else h+=`<div class="border p-4 rounded-xl bg-gray-50"><div class="flex justify-between border-b pb-2 mb-2 gap-3"><b class="truncate">${esc(c.name)}</b><div class="admin-actions-right"><button onclick="editCustomer(${+c.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteCustomer(${+c.id})" class="admin-text-btn delete">Delete</button></div></div><div class="text-xs bg-white p-3 border rounded-lg grid gap-2"><div><b>Phone:</b> ${esc(c.phone)}</div><div><b>Email:</b> ${esc(c.email)}</div><div><b>Pass:</b> <span class="font-mono">${esc(c.password)}</span></div></div></div>`});
  return h+'</div></div>';
}



/* ================= V8 REQUEST FIXES =================
   - Mobile header height equals logo height, no extra blank space.
   - Footer Info now opens three separate controls: Contact Information, Footer Information, Address.
*/
(function(){
  const css = `
    @media (max-width:767px){
      #main-header{height:56px!important;min-height:56px!important;max-height:56px!important;overflow:hidden!important;}
      #main-header>div{height:56px!important;min-height:56px!important;max-height:56px!important;padding-top:0!important;padding-bottom:0!important;padding-left:10px!important;padding-right:10px!important;gap:8px!important;align-items:center!important;}
      #main-header button[aria-label="Home"]{height:56px!important;min-height:56px!important;max-height:56px!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;margin:0!important;}
      #main-header button[aria-label="Home"] img{height:56px!important;max-height:56px!important;width:auto!important;object-fit:contain!important;margin:0!important;display:block!important;}
      #search-container{height:40px!important;display:flex!important;align-items:center!important;min-width:0!important;}
      #search-container>.relative{height:40px!important;width:100%!important;}
      #main-search-input{height:38px!important;min-height:38px!important;padding-top:0!important;padding-bottom:0!important;padding-left:12px!important;padding-right:38px!important;font-size:12px!important;line-height:38px!important;}
      #search-container button{width:32px!important;height:32px!important;right:3px!important;top:4px!important;}
      #main-header button[aria-label="Menu"]{width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;margin:0!important;}
    }
    .footer-info-menu-grid{display:grid;grid-template-columns:1fr;gap:12px;}
    @media(min-width:768px){.footer-info-menu-grid{grid-template-columns:repeat(3,minmax(0,1fr));}}
    .footer-info-menu-btn{background:#fff;border:1px solid #e5e7eb;border-radius:20px;padding:18px;text-align:left;box-shadow:0 10px 28px rgba(15,23,42,.06);transition:.18s ease;display:flex;align-items:center;gap:14px;min-height:92px;}
    .footer-info-menu-btn:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(15,23,42,.10);border-color:var(--primary);}
    .footer-info-menu-btn i{width:46px;height:46px;border-radius:16px;background:linear-gradient(135deg,var(--primary),var(--primary-hover));color:#fff;display:flex;align-items:center;justify-content:center;font-size:19px;box-shadow:0 8px 20px rgba(124,58,237,.22);flex-shrink:0;}
    .footer-info-menu-btn b{display:block;font-size:14px;font-weight:900;color:#111827;margin-bottom:3px;}
    .footer-info-menu-btn span{font-size:11px;font-weight:700;color:#64748b;line-height:1.35;display:block;}
    .footer-sub-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;border-bottom:1px solid #f1f5f9;padding-bottom:14px;}
    .footer-sub-head h3{font-size:16px;font-weight:900;color:#111827;display:flex;align-items:center;gap:9px;margin:0;}
    .footer-back-btn{width:36px;height:36px;border-radius:999px;border:1px solid #e2e8f0;background:#f8fafc;color:#334155;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
    .footer-address-card{border:1px solid #e5e7eb;background:#f8fafc;border-radius:16px;padding:14px;}
    .footer-address-body{white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.55;color:#475569;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px;margin:10px 0;}
  `;
  const style=document.createElement('style');
  style.id='v8-request-fixes-style';
  style.textContent=css;
  document.head.appendChild(style);
})();

let footerInfoModeV8 = 'menu';

function ensureFooterAddressesV8(){
  ensureSiteConfig();
  if(!Array.isArray(appConfig.footerInfo.addresses)){
    const old = String(appConfig.footerInfo.address || '').trim();
    appConfig.footerInfo.addresses = old ? [{id:Date.now()+701,label:'Address',value:old,active:true,isEditing:false}] : [];
  }
  syncFooterAddressStringV8(false);
}
function syncFooterAddressStringV8(save){
  if(!appConfig.footerInfo) return;
  const list = Array.isArray(appConfig.footerInfo.addresses) ? appConfig.footerInfo.addresses : [];
  appConfig.footerInfo.address = list.filter(a=>a && a.active!==false && String(a.value||'').trim()).map(a=>String(a.value||'').trim()).join('\n\n');
  if(save) saveAll();
}
function openFooterInfoModeV8(mode){footerInfoModeV8=mode;renderAdmin();}
function backFooterInfoMenuV8(){footerInfoModeV8='menu';renderAdmin();}

const switchAdminTabBeforeV8 = switchAdminTab;
switchAdminTab = function(t){
  if(t==='footer_info') footerInfoModeV8='menu';
  adminTab=t;
  renderAdmin();
};

function footerInfoMenuHTMLV8(){
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border">
    <div class="footer-info-menu-grid">
      <button onclick="openFooterInfoModeV8('contacts')" class="footer-info-menu-btn"><i class="fas fa-address-book"></i><div><b>Contact Information</b><span>Footer contact add, edit, delete</span></div></button>
      <button onclick="openFooterInfoModeV8('policies')" class="footer-info-menu-btn"><i class="fas fa-file-lines"></i><div><b>Footer Information</b><span>Delivery, Privacy, Terms, Return information</span></div></button>
      <button onclick="openFooterInfoModeV8('addresses')" class="footer-info-menu-btn"><i class="fas fa-location-dot"></i><div><b>Address</b><span>Footer address add, edit, delete</span></div></button>
    </div>
  </div>`;
}
function footerSubHeadV8(title,icon,addButtonHTML=''){
  return `<div class="footer-sub-head"><h3><i class="${icon} text-primary"></i>${esc(title)}</h3><div class="flex items-center gap-2">${addButtonHTML}<button onclick="backFooterInfoMenuV8()" class="footer-back-btn" aria-label="Back"><i class="fas fa-times"></i></button></div></div>`;
}
function footerPoliciesHTMLV8(){
  ensureSiteConfig();
  const rows=Object.entries(appConfig.footerInfo.policies||{}).map(([k,p])=>p.isEditing?`<div class="footer-editor-card border-primary bg-purple-50"><input id="foot-title-${attr(k)}" value="${attr(p.title)}" class="border p-2.5 rounded w-full mb-3"><textarea id="foot-body-${attr(k)}" rows="5" class="border p-3 rounded w-full">${esc(p.body||'')}</textarea><div class="admin-form-action-row"><button onclick="saveFooterPolicy('${attr(k)}')" class="admin-add-btn mt-3">Save</button></div></div>`:`<div class="footer-editor-card"><div class="flex items-center justify-between gap-3 border-b pb-2 mb-2"><b class="truncate">${esc(p.title)}</b><button onclick="toggleFooterPolicy('${attr(k)}')" class="admin-active-btn ${p.active===false?'off':'on'}">${p.active===false?'HIDDEN':'ACTIVE'}</button></div><div class="footer-policy-body text-xs text-gray-600 bg-white border rounded-xl p-3 mb-3">${esc(p.body||'')}</div><div class="admin-actions-right"><button onclick="editFooterPolicy('${attr(k)}')" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterPolicy('${attr(k)}')" class="admin-text-btn delete">Delete</button></div></div>`).join('');
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border">
    ${footerSubHeadV8('Footer Information','fas fa-file-lines',`<button onclick="addFooterPolicy()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Footer Info</button>`)}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${rows||'<p class="text-sm text-gray-500 text-center col-span-2 bg-gray-50 p-8 rounded-xl border border-dashed">No footer information found.</p>'}</div>
  </div>`;
}
function footerAddressRowV8(a){
  if(a.isEditing){
    return `<div class="footer-address-card border-primary bg-purple-50"><input id="addr-label-${+a.id}" value="${attr(a.label||'Address')}" placeholder="Address label" class="border p-2.5 rounded w-full mb-3"><textarea id="addr-value-${+a.id}" rows="4" placeholder="Address" class="border p-3 rounded w-full">${esc(a.value||'')}</textarea><div class="admin-form-action-row"><button onclick="saveFooterAddressV8(${+a.id})" class="admin-add-btn mt-3">Save Address</button></div></div>`;
  }
  return `<div class="footer-address-card"><div class="flex items-center justify-between gap-3 border-b pb-2"><b class="truncate"><i class="fas fa-location-dot text-primary mr-1"></i>${esc(a.label||'Address')}</b><button onclick="toggleFooterAddressV8(${+a.id})" class="admin-active-btn ${a.active===false?'off':'on'}">${a.active===false?'HIDDEN':'ACTIVE'}</button></div><div class="footer-address-body">${esc(a.value||'')}</div><div class="admin-actions-right"><button onclick="editFooterAddressV8(${+a.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterAddressV8(${+a.id})" class="admin-text-btn delete">Delete</button></div></div>`;
}
function footerAddressesHTMLV8(){
  ensureFooterAddressesV8();
  const rows=(appConfig.footerInfo.addresses||[]).map(footerAddressRowV8).join('');
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border">
    ${footerSubHeadV8('Address','fas fa-location-dot',`<button onclick="addFooterAddressV8()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Address</button>`)}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${rows||'<p class="text-sm text-gray-500 text-center col-span-2 bg-gray-50 p-8 rounded-xl border border-dashed">No address found.</p>'}</div>
  </div>`;
}
function addFooterAddressV8(){
  openAdminModal('Add Address',`<input id="mdl-addr-label" placeholder="Label, e.g. Main Address" class="w-full border p-2.5 mb-3 rounded"><textarea id="mdl-addr-value" rows="4" placeholder="Address" class="w-full border p-2.5 rounded"></textarea>`,()=>{
    ensureFooterAddressesV8();
    const label=document.getElementById('mdl-addr-label').value.trim()||'Address';
    const value=document.getElementById('mdl-addr-value').value.trim();
    if(!value) return err('Address is required.');
    appConfig.footerInfo.addresses.push({id:Date.now(),label,value,active:true,isEditing:false});
    syncFooterAddressStringV8(true); closeAdminModal(); toast('Address added'); renderAdmin();
  });
}
function editFooterAddressV8(id){ensureFooterAddressesV8();const a=appConfig.footerInfo.addresses.find(x=>+x.id===+id);if(a){a.isEditing=true;renderAdmin();}}
function saveFooterAddressV8(id){ensureFooterAddressesV8();const a=appConfig.footerInfo.addresses.find(x=>+x.id===+id);if(!a)return; a.label=document.getElementById('addr-label-'+id).value.trim()||'Address'; a.value=document.getElementById('addr-value-'+id).value.trim(); a.isEditing=false; syncFooterAddressStringV8(true); toast('Address updated'); renderAdmin();}
function deleteFooterAddressV8(id){ensureFooterAddressesV8();if(confirm('Delete this address?')){appConfig.footerInfo.addresses=appConfig.footerInfo.addresses.filter(x=>+x.id!==+id); syncFooterAddressStringV8(true); toast('Address deleted'); renderAdmin();}}
function toggleFooterAddressV8(id){ensureFooterAddressesV8();const a=appConfig.footerInfo.addresses.find(x=>+x.id===+id);if(a){a.active=!a.active; syncFooterAddressStringV8(true); renderAdmin();}}

const loadAllBeforeV8 = loadAll;
loadAll = function(){
  loadAllBeforeV8();
  ensureFooterAddressesV8();
};



/* ================= V9 USER REQUEST FIXES =================
   - Mobile header/logo slightly larger without extra blank area.
   - Desktop product description moves under the product photo; suggestions stay on the right.
   - Remove user-facing admin-login hints from profile/menu.
   - Website Info card shows function count, not site name.
   - Remove unnecessary admin hover/up animations.
*/
(function(){
  const css = `
    @media (max-width:767px){
      #main-header{height:64px!important;min-height:64px!important;max-height:64px!important;overflow:hidden!important;}
      #main-header>div{height:64px!important;min-height:64px!important;max-height:64px!important;padding-top:0!important;padding-bottom:0!important;padding-left:10px!important;padding-right:10px!important;gap:8px!important;align-items:center!important;}
      #main-header button[aria-label="Home"]{height:64px!important;min-height:64px!important;max-height:64px!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;margin:0!important;}
      #main-header button[aria-label="Home"] img{height:62px!important;max-height:62px!important;width:auto!important;object-fit:contain!important;margin:0!important;display:block!important;}
      #search-container{height:44px!important;display:flex!important;align-items:center!important;min-width:0!important;}
      #search-container>.relative{height:44px!important;width:100%!important;}
      #main-search-input{height:42px!important;min-height:42px!important;padding-top:0!important;padding-bottom:0!important;padding-left:12px!important;padding-right:40px!important;font-size:12px!important;line-height:42px!important;}
      #search-container button{width:34px!important;height:34px!important;right:4px!important;top:5px!important;}
      #main-header button[aria-label="Menu"]{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;margin:0!important;}
    }
    @media (min-width:768px){
      .product-left-col .product-photo-box{width:100%!important;min-height:260px!important;}
      .desktop-desc-box{display:block!important;}
      .mobile-desc-box{display:none!important;}
      .product-right-col .suggested-desktop-right{display:block!important;}
    }
    @media (max-width:767px){
      .desktop-desc-box{display:none!important;}
      .mobile-desc-box{display:block!important;}
    }
    .admin-panel *{animation:none!important;}
    .admin-panel .stat,.admin-panel .footer-info-menu-btn,.admin-panel button,.admin-panel .admin-card{transition:none!important;}
    .admin-panel .stat:hover,.admin-panel .footer-info-menu-btn:hover{transform:none!important;}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

function siteInfoFunctionCountV9(){
  return 4;
}



/* ================= V10 REQUEST FIXES =================
   - Admin scroll-jump fixes for payment/product buttons.
   - Sidebar menu control from Store Control.
   - Category add/edit/delete refreshes every linked area.
   - Desktop product image fullscreen preview.
   - Admin info hides email until edit; supports multiple admins.
   - Footer redesign: text contacts, address map, category links, payment image, highlighted credits.
   - 20 unique themes with improved dark mode.
   - Search hidden on profile/auth/cart/policy; support widget desktop position matched with mobile.
*/
(function(){
  const css=`
    /* desktop support position same as mobile */
    @media (min-width:768px){#help-widget-container{bottom:5rem!important;right:1rem!important}}

    /* stop unwanted admin movement */
    .admin-panel,.admin-panel *{scroll-behavior:auto!important;animation:none!important;transition:none!important;}
    .admin-panel .stat:hover,.admin-panel button:hover,.admin-panel .admin-card:hover{transform:none!important;}

    .admin-add-btn,.admin-main-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:.45rem!important;text-align:center!important;}
    .admin-actions-right,.admin-actions-text{margin-left:auto!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:.5rem!important;flex-shrink:0!important;}
    .admin-payment-card{position:relative;overflow:hidden;}
    .admin-payment-top{display:flex;align-items:center;justify-content:space-between;gap:.75rem;}
    .admin-payment-name{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:900;color:#1f2937;}
    .admin-text-btn{min-width:64px;text-align:center;}
    .admin-icon-delete{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex-shrink:0!important;}
    .admin-row-flex{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:.75rem!important;}
    @media(max-width:767px){.admin-product-stock-badge{display:none!important}.admin-row-flex .admin-actions-right button,.admin-row-flex .admin-actions-text button{flex-shrink:0!important}}

    /* image fullscreen */
    .desktop-img-click{cursor:zoom-in;}
    #image-preview-v10{position:absolute;inset:0;background:rgba(0,0,0,.94);z-index:120;display:flex;align-items:center;justify-content:center;padding:24px;}
    #image-preview-v10 img{max-width:96%;max-height:92%;object-fit:contain;border-radius:16px;box-shadow:0 24px 80px rgba(0,0,0,.55);}
    #image-preview-v10 button{position:absolute;top:18px;right:18px;width:44px;height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.12);color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center;}

    /* footer v10 */
    .footer-v10{background:var(--footer);color:#d1d5db;border-top:4px solid var(--primary);margin-top:2rem;}
    .footer-v10-wrap{display:grid;grid-template-columns:1fr;gap:1.4rem;padding:1.6rem 1.25rem 1rem;}
    @media(min-width:768px){.footer-v10-wrap{grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr);gap:2.2rem;padding:2.2rem 2.5rem 1.2rem;align-items:start;}}
    .footer-v10-logo{height:5rem;width:auto;object-fit:contain;object-position:left center;cursor:pointer;}
    @media(max-width:767px){.footer-v10-logo{height:4.25rem;margin:0 auto;display:block;object-position:center}.footer-v10-left{text-align:left}}
    .footer-v10-desc{font-size:.82rem;line-height:1.7;color:#aeb6c2;margin:.8rem 0 1rem;white-space:pre-wrap;}
    .footer-contact-line{display:flex;align-items:flex-start;gap:.65rem;font-size:.82rem;line-height:1.5;color:#cbd5e1;margin:.45rem 0;word-break:break-word;}
    .footer-contact-line i{color:var(--primary);width:18px;line-height:1.5;flex-shrink:0;text-align:center;}
    .footer-contact-line a{color:#e5e7eb;text-decoration:none;}
    .footer-contact-line a:hover{color:#fff;text-decoration:underline;}
    .footer-address-link{display:flex;align-items:flex-start;gap:.65rem;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:.75rem;margin:1rem 0;color:#e5e7eb;font-size:.82rem;line-height:1.55;text-decoration:none;}
    .footer-address-link i{color:var(--primary);margin-top:2px;}
    .footer-policy-links{display:flex;flex-wrap:wrap;gap:.65rem;margin-top:1rem;padding-top:1rem;border-top:1px solid rgba(255,255,255,.10);}
    .footer-policy-links button{font-size:.82rem;color:#cbd5e1;background:transparent;border:0;padding:.25rem 0;font-weight:700;}
    .footer-policy-links button:hover{color:#fff;}
    .footer-cat-title{font-size:1rem;font-weight:900;color:#fff;margin-bottom:.85rem;display:flex;align-items:center;gap:.5rem;}
    .footer-cat-grid{display:grid;grid-template-columns:1fr;gap:.45rem;}
    @media(min-width:520px){.footer-cat-grid{grid-template-columns:1fr 1fr;}}
    .footer-cat-btn{text-align:left;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);color:#e5e7eb;border-radius:12px;padding:.65rem .75rem;font-size:.82rem;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .footer-cat-btn:hover{background:rgba(255,255,255,.11);color:#fff;}
    .footer-pay-img{width:100%;max-width:560px;margin:1rem auto .5rem;display:block;border-radius:12px;object-fit:contain;background:#fff;padding:.35rem;}
    .footer-bottom-v10{text-align:center;border-top:1px solid rgba(255,255,255,.10);padding:.95rem 1rem 1.15rem;color:#98a2b3;font-size:.8rem;line-height:1.8;}
    .footer-highlight{color:#fff;font-weight:900;text-decoration:none;}
    .footer-highlight:hover{color:var(--primary);text-decoration:underline;}

    /* better dark theme */
    body.theme-dark{background:#111827!important;color:#e5e7eb!important;--footer:#030712!important;--soft:#312044!important;--faint:#1f2937!important;}
    body.theme-dark #app-wrapper,body.theme-dark #main-header,body.theme-dark #bottom-nav,body.theme-dark aside{background:#111827!important;border-color:#374151!important;color:#e5e7eb!important;}
    body.theme-dark .bg-white,body.theme-dark .cardx,body.theme-dark .admin-card,body.theme-dark .admin-payment-card,body.theme-dark .admin-user-card,body.theme-dark .sum-row{background:#1f2937!important;border-color:#374151!important;color:#e5e7eb!important;}
    body.theme-dark .bg-gray-50,body.theme-dark .bg-gray-100{background:#111827!important;border-color:#374151!important;}
    body.theme-dark .text-gray-900,body.theme-dark .text-gray-800,body.theme-dark .text-gray-700{color:#f9fafb!important;}
    body.theme-dark .text-gray-600,body.theme-dark .text-gray-500,body.theme-dark .text-gray-400{color:#cbd5e1!important;}

    /* additional theme palettes */
    body.theme-sunset{--primary:#f97316;--primary-hover:#ea580c;--soft:#ffedd5;--faint:#fff7ed;--footer:#431407;background:#fff7ed!important;}
    body.theme-royal{--primary:#4f46e5;--primary-hover:#4338ca;--soft:#e0e7ff;--faint:#eef2ff;--footer:#1e1b4b;background:#eef2ff!important;}
    body.theme-rose{--primary:#e11d48;--primary-hover:#be123c;--soft:#ffe4e6;--faint:#fff1f2;--footer:#4c0519;background:#fff1f2!important;}
    body.theme-slate{--primary:#475569;--primary-hover:#334155;--soft:#e2e8f0;--faint:#f8fafc;--footer:#0f172a;background:#f8fafc!important;}
    body.theme-cyan{--primary:#0891b2;--primary-hover:#0e7490;--soft:#cffafe;--faint:#ecfeff;--footer:#164e63;background:#ecfeff!important;}
    body.theme-coffee{--primary:#92400e;--primary-hover:#78350f;--soft:#f5e6d3;--faint:#fff7ed;--footer:#2b1607;background:#fff7ed!important;}
    body.theme-neon{--primary:#7c3aed;--primary-hover:#6d28d9;--soft:#ede9fe;--faint:#f5f3ff;--footer:#1e123b;background:#f5f3ff!important;}
    body.theme-lime{--primary:#65a30d;--primary-hover:#4d7c0f;--soft:#ecfccb;--faint:#f7fee7;--footer:#1a2e05;background:#f7fee7!important;}
    body.theme-pink{--primary:#db2777;--primary-hover:#be185d;--soft:#fce7f3;--faint:#fdf2f8;--footer:#500724;background:#fdf2f8!important;}
    body.theme-teal{--primary:#0f766e;--primary-hover:#115e59;--soft:#ccfbf1;--faint:#f0fdfa;--footer:#042f2e;background:#f0fdfa!important;}
    body.theme-violet{--primary:#7c3aed;--primary-hover:#6d28d9;--soft:#ede9fe;--faint:#f5f3ff;--footer:#2e1065;background:#f5f3ff!important;}
    body.theme-amber{--primary:#d97706;--primary-hover:#b45309;--soft:#fef3c7;--faint:#fffbeb;--footer:#451a03;background:#fffbeb!important;}
    body.theme-mint{--primary:#10b981;--primary-hover:#059669;--soft:#d1fae5;--faint:#ecfdf5;--footer:#064e3b;background:#ecfdf5!important;}
    body.theme-navy{--primary:#1d4ed8;--primary-hover:#1e40af;--soft:#dbeafe;--faint:#eff6ff;--footer:#0f172a;background:#eff6ff!important;}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

function v10Themes(){return [
 ['light','Light Purple','fas fa-sun'],['dark','True Dark','fas fa-moon'],['red','Ruby Red','fas fa-fire'],['ocean','Ocean Blue','fas fa-water'],['emerald','Emerald Green','fas fa-leaf'],['gold','Golden Yellow','fas fa-coins'],['sunset','Sunset Orange','fas fa-cloud-sun'],['royal','Royal Indigo','fas fa-crown'],['rose','Rose Pink','fas fa-heart'],['slate','Slate Gray','fas fa-gem'],['cyan','Cyan Fresh','fas fa-snowflake'],['coffee','Coffee Brown','fas fa-mug-hot'],['neon','Neon Violet','fas fa-bolt'],['lime','Lime Fresh','fas fa-seedling'],['pink','Pink Candy','fas fa-star'],['teal','Teal Premium','fas fa-spa'],['violet','Violet Glow','fas fa-wand-magic-sparkles'],['amber','Amber Warm','fas fa-lightbulb'],['mint','Mint Green','fas fa-leaf'],['navy','Navy Blue','fas fa-anchor']
];}

function ensureV10Config(){
  ensureSiteConfig();
  appConfig.footerInfo=appConfig.footerInfo||{};
  if(!Array.isArray(appConfig.footerInfo.contacts)||!appConfig.footerInfo.contacts.length){
    appConfig.footerInfo.contacts=[
      {id:1,type:'call',label:'Call',value:'+8809638575827',active:true},
      {id:2,type:'whatsapp',label:'Whatsapp',value:'01837322393',active:true},
      {id:3,type:'facebook',label:'Facebook',value:'https://www.facebook.com/SubGalleryBD02',active:true},
      {id:4,type:'email',label:'Email',value:'subgallerybd@gmail.com',active:true},
      {id:5,type:'telegram',label:'Telegram',value:'https://t.me/SubGallery_BD',active:true}
    ];
  }
  if(!Array.isArray(appConfig.footerInfo.addresses)||!appConfig.footerInfo.addresses.length){
    appConfig.footerInfo.addresses=[{id:1,label:'Address',value:appConfig.footerInfo.address||'Mirpur 10, Road No: 12, House No: 12, Dhaka, Bangladesh, 1216',active:true}];
  }
  appConfig.footerInfo.paymentImage=appConfig.footerInfo.paymentImage||'https://i.postimg.cc/Gp4MHcKN/Picsart-26-05-07-23-25-34-719.png';
  appConfig.footerInfo.developerName=appConfig.footerInfo.developerName||'Meraz Hossen';
  appConfig.footerInfo.developerLink=appConfig.footerInfo.developerLink||'http://meraz-bio.netlify.app';
  appConfig.menuItems=Array.isArray(appConfig.menuItems)?appConfig.menuItems:[];
  appConfig.admins=Array.isArray(appConfig.admins)&&appConfig.admins.length?appConfig.admins:[{id:1,email:appConfig.adminEmail,password:appConfig.adminPassword,active:true,isEditing:false}];
}

const loadAllBeforeV10 = loadAll;
loadAll=function(){loadAllBeforeV10();ensureV10Config();};
const saveAllBeforeV10 = saveAll;
saveAll=function(){ensureV10Config();saveAllBeforeV10();};

function contactTextHrefV10(c){return contactHrefV6(c);}
function addressMapHrefV10(value){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(value||'');}
function firstAddressV10(){ensureV10Config();return (appConfig.footerInfo.addresses||[]).find(a=>a&&a.active!==false&&String(a.value||'').trim())||null;}
function goFooterCategoryV10(i){currentShopFilter=appCategories[i]||'All';searchQuery='';let s=document.getElementById('main-search-input');if(s)s.value='';navigate('shop');setTimeout(()=>document.getElementById('shop-products-section')?.scrollIntoView({behavior:'smooth',block:'start'}),120);}

function openImagePreviewV10(src,alt){if(!window.matchMedia('(min-width:768px)').matches)return;let old=document.getElementById('image-preview-v10');if(old)old.remove();let d=document.createElement('div');d.id='image-preview-v10';d.innerHTML=`<button onclick="document.getElementById('image-preview-v10').remove()"><i class="fas fa-times"></i></button><img src="${attr(src)}" alt="${attr(alt||'Product image')}">`;document.getElementById('app-wrapper').appendChild(d);}

function renderMenuItemsV10(){
  let custom=(appConfig.menuItems||[]).filter(m=>m.active!==false).map(m=>`<button onclick="runMenuItemV10(${+m.id});toggleSidebar()" class="w-full flex items-center gap-4 text-gray-700 font-medium p-3 hover:bg-gray-50 rounded-lg"><i class="${attr(m.icon||'fas fa-link')} text-primary w-5"></i>${esc(m.label)}</button>`).join('');
  document.getElementById('sidebar-menu').innerHTML=`<button onclick="navigate('home');toggleSidebar()" class="w-full flex items-center gap-4 text-gray-700 font-medium p-3 hover:bg-gray-50 rounded-lg"><i class="fas fa-home text-primary w-5"></i>Home</button><button onclick="navigate('shop');toggleSidebar()" class="w-full flex items-center gap-4 text-gray-700 font-medium p-3 hover:bg-gray-50 rounded-lg"><i class="fas fa-store text-primary w-5"></i>Shop</button><button onclick="navigate('auth');toggleSidebar()" class="w-full flex items-center gap-4 text-gray-700 font-medium p-3 hover:bg-gray-50 rounded-lg"><i class="fas fa-user text-primary w-5"></i>Profile</button>${custom}`;
}
function runMenuItemV10(id){let m=(appConfig.menuItems||[]).find(x=>+x.id===+id);if(!m)return;if(m.type==='page')navigate(m.target||'home');else if(m.type==='category'){let idx=appCategories.indexOf(m.target);goToCategory(idx<0?-1:idx);}else if(m.target){window.open(m.target,'_blank','noopener,noreferrer');}}
const updateSidebarCategoriesBeforeV10=updateSidebarCategories;
updateSidebarCategories=function(){updateSidebarCategoriesBeforeV10();renderMenuItemsV10();};
function editMenuItemV10(id){let m=appConfig.menuItems.find(x=>+x.id===+id);if(m){m.isEditing=true;renderAdminKeepV10();}}
function toggleMenuItemV10(id){let m=appConfig.menuItems.find(x=>+x.id===+id);if(m){m.active=!m.active;saveAll();updateSidebarCategories();renderAdminKeepV10();}}
function deleteMenuItemV10(id){if(confirm('Delete this menu?')){appConfig.menuItems=appConfig.menuItems.filter(x=>+x.id!==+id);saveAll();updateSidebarCategories();renderAdminKeepV10();}}

function userAdminHTML(){ensureV10Config();return `<div class="grid grid-cols-1 md:grid-cols-2 gap-4"><div class="admin-user-card"><h3><i class="fas fa-users text-primary mr-2"></i> Customer Information</h3><p class="text-sm text-gray-500 mb-4">Total registered customers: <b class="text-primary">${appCustomers.length}</b></p><button onclick="switchAdminTab('customers')" class="w-full bg-primary text-white rounded-xl py-3 font-black">Open Customers</button></div><div class="admin-user-card"><h3><i class="fas fa-user-shield text-red-500 mr-2"></i> Admin Information</h3><p class="text-sm text-gray-500 mb-4">Total admins: <b class="text-primary">${appConfig.admins.length}</b></p><button onclick="switchAdminTab('security')" class="w-full bg-gray-900 text-white rounded-xl py-3 font-black">Open Admin Control</button></div></div>`;}

function adminRowV10(a){if(a.isEditing)return `<div class="admin-payment-card border-primary bg-purple-50"><input id="adm-email-${+a.id}" value="${attr(a.email)}" class="border p-2.5 rounded w-full mb-3" placeholder="Admin Email"><input id="adm-pass-${+a.id}" value="${attr(a.password)}" class="border p-2.5 rounded w-full mb-3" placeholder="Admin Password"><button onclick="saveAdminV10(${+a.id})" class="admin-add-btn w-full">Save Admin</button></div>`;return `<div class="admin-payment-card"><div class="admin-payment-top"><div class="admin-payment-name"><i class="fas fa-user-shield text-red-500 mr-2"></i>Admin User</div><button onclick="toggleAdminV10(${+a.id})" class="admin-active-btn ${a.active!==false?'on':'off'}">${a.active!==false?'ACTIVE':'INACTIVE'}</button></div><div class="admin-actions-text"><button onclick="editAdminV10(${+a.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteAdminV10(${+a.id})" class="admin-text-btn delete">Delete</button></div></div>`;}
function addAdminV10(){ensureV10Config();appConfig.admins.push({id:Date.now(),email:'',password:'',active:true,isEditing:true});renderAdminKeepV10();}
function editAdminV10(id){let a=appConfig.admins.find(x=>+x.id===+id);if(a){a.isEditing=true;renderAdminKeepV10();}}
function saveAdminV10(id){let a=appConfig.admins.find(x=>+x.id===+id);if(!a)return;let e=document.getElementById('adm-email-'+id).value.trim(),p=document.getElementById('adm-pass-'+id).value.trim();if(!e||!p)return err('Admin email and password required.');a.email=e;a.password=p;a.isEditing=false;appConfig.adminEmail=appConfig.admins[0]?.email||e;appConfig.adminPassword=appConfig.admins[0]?.password||p;saveAll();toast('Admin saved');renderAdminKeepV10();}
function toggleAdminV10(id){let a=appConfig.admins.find(x=>+x.id===+id);if(a){a.active=!a.active;saveAll();renderAdminKeepV10();}}
function deleteAdminV10(id){if(appConfig.admins.length<=1)return err('At least one admin is required.');if(confirm('Delete this admin?')){appConfig.admins=appConfig.admins.filter(x=>+x.id!==+id);saveAll();renderAdminKeepV10();}}

function storeControlHTML(){ensureV10Config();let th=v10Themes();return `<div class="admin-card"><div class="admin-title"><i class="fas fa-gears text-primary"></i> Store Control</div><div class="admin-grid">${stat('Payments',paymentGateways.length,"switchAdminTab('payments')",'linear-gradient(135deg,#f0fdf4,#dcfce7)')}${stat('Plugins',Object.keys(appConfig.plugins||{}).length,"switchAdminTab('plugins')",'linear-gradient(135deg,#f0f9ff,#e0f2fe)')}${stat('Themes',th.length,"switchAdminTab('themes')",'linear-gradient(135deg,#faf5ff,#f3e8ff)')}${stat('Sliders',appSliders.length,"switchAdminTab('sliders')",'linear-gradient(135deg,#fff7ed,#ffedd5)')}${stat('Footer Info',3,"switchAdminTab('footer_info')",'linear-gradient(135deg,#f8fafc,#e2e8f0)')}${stat('Website Info',siteInfoFunctionCountV9(),"switchAdminTab('site_info')",'linear-gradient(135deg,#eef2ff,#e0e7ff)')}${stat('Menu Control',(appConfig.menuItems||[]).length,"switchAdminTab('menu_control')",'linear-gradient(135deg,#fef2f2,#fee2e2)')}</div></div>`;}
function themesHTML(){let th=v10Themes();return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="grid grid-cols-2 md:grid-cols-4 gap-4">${th.map(t=>`<div onclick="setTheme('${t[0]}')" class="border-2 rounded-2xl overflow-hidden cursor-pointer ${appConfig.theme===t[0]?'border-primary shadow-lg ring-4 ring-purple-100':'border-gray-200'}"><div class="h-24 flex items-center justify-center bg-purple-50"><i class="${t[2]} text-primary text-3xl"></i></div><div class="p-3 text-center text-xs md:text-sm font-bold text-gray-800 bg-white">${esc(t[1])}</div></div>`).join('')}</div></div>`;}

let adminKeepScrollV10=false;
function renderAdminKeepV10(){adminKeepScrollV10=true;renderAdmin();adminKeepScrollV10=false;}
function renderAdmin(){
  clearInterval(slideTimer); if(!isAdminLoggedIn) return navigate('auth'); normalize(); ensureV10Config();
  const oldScroll=app.scrollTop;
  let h=`<div class="admin-panel bg-gray-100 min-h-full">${adminHeaderHTML()}${adminMainTabs()}<div class="p-4 md:p-6 pb-24 max-w-6xl mx-auto">`;
  if(adminTab==='dashboard') h+=dashboardAdminHTML();
  else if(adminTab==='user_admin') h+=userAdminHTML();
  else if(adminTab==='store_control') h+=storeControlHTML();
  else if(adminTab==='orders') h+=adminSectionWrap('Orders','fas fa-receipt',adminOrdersHTML(),'dashboard');
  else if(adminTab==='products') h+=adminSectionWrap('Products','fas fa-box',productsHTML(),'dashboard');
  else if(adminTab==='categories') h+=adminSectionWrap('Product Category','fas fa-list',categoriesHTML(),'dashboard');
  else if(adminTab==='customers') h+=adminSectionWrap('Customers','fas fa-users',customersHTML(),'user_admin');
  else if(adminTab==='security') h+=adminSectionWrap('Admin Information','fas fa-lock',securityHTML(),'user_admin');
  else if(adminTab==='payments') h+=adminSectionWrap('Payment Gateways','fas fa-money-bill-wave',paymentsHTML(),'store_control');
  else if(adminTab==='plugins') h+=adminSectionWrap('Plugins','fas fa-plug',pluginsHTML(),'store_control');
  else if(adminTab==='themes') h+=adminSectionWrap('Themes','fas fa-paint-brush',themesHTML(),'store_control');
  else if(adminTab==='sliders') h+=adminSectionWrap('Sliders','fas fa-images',slidersHTML(),'store_control');
  else if(adminTab==='footer_info') h+=adminSectionWrap('Footer Info','fas fa-shoe-prints',footerInfoHTML(),'store_control');
  else if(adminTab==='site_info') h+=adminSectionWrap('Website Info','fas fa-globe',siteInfoHTMLV5(),'store_control');
  else if(adminTab==='menu_control') h+=adminSectionWrap('Menu Control','fas fa-bars',menuControlHTMLV10(),'store_control');
  else if(adminTab==='product_form') h+=productFormHTML();
  app.innerHTML=h+'</div></div>';
  if(['products','categories'].includes(adminTab))initSortable();
  if(adminTab==='product_form'&&editProductId!==null)fillProductForm();
  if(adminKeepScrollV10)setTimeout(()=>{app.scrollTop=oldScroll;},0);else app.scrollTo(0,0);
}
function switchAdminTab(t){adminKeepScrollV10=false;adminTab=t;renderAdmin();}
function filterOrders(s){currentAdminOrderFilter=s;adminKeepScrollV10=false;adminTab='orders';renderAdmin();}

function productsHTML(){let list=allProducts;if(currentProductFilterV5==='stock')list=list.filter(p=>p.stockStatus==='stock');if(currentProductFilterV5==='soldout')list=list.filter(p=>p.stockStatus==='soldout');let h=`<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="openProductForm()" class="admin-add-btn"><i class="fas fa-plus"></i> Add New Product</button></div><div id="admin-product-list" class="grid grid-cols-1 md:grid-cols-2 gap-3">`;list.forEach(p=>h+=`<div class="bg-white p-3 rounded-xl shadow-sm border admin-row-flex" data-id="${+p.id}"><div class="flex items-center gap-3 flex-1 min-w-0"><div class="drag-handle p-2 text-gray-300 cursor-grab text-lg shrink-0"><i class="fas fa-grip-vertical"></i></div><img src="${attr(p.imgUrl)}" class="w-12 h-12 object-cover rounded-lg border bg-gray-50 shrink-0"><div class="min-w-0"><p class="text-sm font-bold text-gray-800 truncate">${esc(p.name)}</p><p class="text-[11px] text-gray-500 mb-1"><span class="bg-purple-50 text-primary px-1.5 py-0.5 rounded mr-1 font-medium">${esc(p.cat)}</span> Base: ৳${+p.price}</p><span class="admin-product-stock-badge">${stockBadge(p)}</span></div></div><div class="admin-actions-right"><button onclick="event.stopPropagation();openProductForm(${+p.id})" class="bg-blue-50 border text-blue-500 w-9 h-9 rounded-lg"><i class="fas fa-edit"></i></button><button onclick="event.stopPropagation();deleteProduct(${+p.id})" class="bg-red-50 border text-red-500 w-9 h-9 rounded-lg"><i class="fas fa-trash"></i></button></div></div>`);return h+'</div></div>';}
function deleteProduct(id){if(confirm('Delete this product?')){allProducts=allProducts.filter(p=>+p.id!==+id);saveAll();toast('Product deleted');renderAdminKeepV10();}}

function categoriesHTML(){return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addCategory()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Category</button></div><div id="admin-category-list" class="grid grid-cols-1 md:grid-cols-2 gap-3">${appCategories.map((c,i)=>`<div class="border p-3 rounded-xl bg-gray-50 admin-row-flex" data-id="${i}"><div class="flex items-center gap-3 min-w-0"><div class="drag-handle p-2 text-gray-300 cursor-grab shrink-0"><i class="fas fa-grip-vertical"></i></div><i class="${icon(c)} text-primary shrink-0"></i><b class="admin-one-line">${esc(c)}</b></div><div class="admin-actions-right"><button onclick="editCategory(${i})" class="text-blue-500 w-9 h-9 rounded-lg bg-blue-50 border"><i class="fas fa-edit"></i></button><button onclick="deleteCategory(${i})" class="admin-icon-delete text-red-500 w-9 h-9 rounded-lg bg-red-50 border"><i class="fas fa-trash"></i></button></div></div>`).join('')}</div></div>`;}
function addCategory(){openAdminModal('Add New Category',`<input id="mdl-cat-name" placeholder="Category Name" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cat-img" placeholder="Category Image URL (optional)" class="w-full border p-2.5 rounded">`,()=>{let n=document.getElementById('mdl-cat-name').value.trim(),img=document.getElementById('mdl-cat-img').value.trim();if(!n)return err('Category name required.');if(appCategories.includes(n))return err('Category already exists.');appCategories.push(n);categoryData[n]={name:n,img};saveAll();closeAdminModal();updateSidebarCategories();toast('Category added');renderAdminKeepV10();});}
function editCategory(i){let old=appCategories[i];if(!old)return;openAdminModal('Edit Category',`<input id="mdl-cat-name" value="${attr(old)}" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cat-img" value="${attr(categoryData[old]?.img||'')}" class="w-full border p-2.5 rounded">`,()=>{let n=document.getElementById('mdl-cat-name').value.trim(),img=document.getElementById('mdl-cat-img').value.trim();if(!n)return err('Category name required.');if(n!==old&&appCategories.includes(n))return err('Category already exists.');appCategories[i]=n;categoryData[n]={name:n,img};if(n!==old){delete categoryData[old];allProducts.forEach(p=>{if(p.cat===old)p.cat=n});(appConfig.menuItems||[]).forEach(m=>{if(m.type==='category'&&m.target===old)m.target=n;});}saveAll();closeAdminModal();updateSidebarCategories();toast('Category updated');renderAdminKeepV10();});}
function deleteCategory(i){let c=appCategories[i];if(!c)return;if(allProducts.some(p=>p.cat===c)&&!confirm('Products inside this category may be hidden from homepage. Delete anyway?'))return;appCategories.splice(i,1);delete categoryData[c];(appConfig.menuItems||[]).forEach(m=>{if(m.type==='category'&&m.target===c)m.active=false;});saveAll();updateSidebarCategories();toast('Category deleted');renderAdminKeepV10();}

function paymentsHTML(){return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addPayment()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Method</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${paymentGateways.map(p=>p.isEditing?`<div class="admin-payment-card border-primary bg-purple-50"><input id="pay-name-${+p.id}" value="${attr(p.name)}" class="border p-2.5 rounded w-full mb-3"><textarea id="pay-num-${+p.id}" rows="3" class="border p-3 rounded font-mono w-full">${esc(String(p.number).replace(/<br>/g,'\n'))}</textarea><button onclick="savePayment(${+p.id})" class="bg-green-500 text-white px-5 py-2 rounded-lg font-bold mt-3 w-full">Save</button></div>`:`<div class="admin-payment-card"><div class="admin-payment-top"><div class="admin-payment-name">${esc(p.name)}</div><button onclick="togglePayment(${+p.id})" class="admin-active-btn ${p.active?'on':'off'}">${p.active?'ACTIVE':'INACTIVE'}</button></div><div class="admin-actions-text"><button onclick="editPayment(${+p.id})" class="admin-text-btn edit">Edit</button><button onclick="deletePayment(${+p.id})" class="admin-text-btn delete">Delete</button></div><div class="admin-payment-info">${esc(String(p.number).replace(/<br>/g,'\n'))}</div></div>`).join('')}</div></div>`;}
function editPayment(id){let p=paymentGateways.find(x=>+x.id===+id);if(p){p.isEditing=true;renderAdminKeepV10();}}
function savePayment(id){let p=paymentGateways.find(x=>+x.id===+id);if(!p)return;p.name=document.getElementById('pay-name-'+id).value;p.type=p.name.split(' ')[0]||'Misc';p.number=document.getElementById('pay-num-'+id).value.replace(/\n/g,'<br>');p.isEditing=false;saveAll();toast('Payment saved');renderAdminKeepV10();}
function togglePayment(id){let p=paymentGateways.find(x=>+x.id===+id);if(p){p.active=!p.active;saveAll();renderAdminKeepV10();}}
function deletePayment(id){if(confirm('Delete this payment method?')){paymentGateways=paymentGateways.filter(x=>+x.id!==+id);saveAll();toast('Payment deleted');renderAdminKeepV10();}}

function pluginsHTML(){let e=Object.entries(appConfig.plugins||{});return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addPlugin()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Plugin</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${e.map(([k,p])=>p.isEditing?`<div class="admin-payment-card border-primary bg-purple-50"><input id="plug-name-${attr(k)}" value="${attr(p.name)}" class="border p-2.5 rounded w-full mb-3"><input id="plug-link-${attr(k)}" value="${attr(p.link)}" class="border p-2.5 rounded w-full mb-3"><input id="plug-icon-${attr(k)}" value="${attr(p.icon)}" class="border p-2.5 rounded w-full mb-3"><button onclick="savePlugin('${attr(k)}')" class="bg-green-500 text-white px-5 py-2 rounded-lg font-bold w-full">Save</button></div>`:`<div class="admin-payment-card"><div class="admin-payment-top"><div class="admin-payment-name flex items-center gap-2"><i class="${attr(p.icon)} ${attr(p.color||'bg-gray-500')} text-white w-8 h-8 rounded-lg flex items-center justify-center shrink-0"></i><span class="truncate">${esc(p.name)}</span></div><button onclick="togglePlugin('${attr(k)}')" class="admin-active-btn ${p.active?'on':'off'}">${p.active?'ACTIVE':'INACTIVE'}</button></div><div class="admin-actions-text"><button onclick="editPlugin('${attr(k)}')" class="admin-text-btn edit">Edit</button><button onclick="deletePlugin('${attr(k)}')" class="admin-text-btn delete">Delete</button></div><div class="admin-payment-info">${esc(p.link)}</div></div>`).join('')}</div></div>`;}
function editPlugin(k){appConfig.plugins[k].isEditing=true;renderAdminKeepV10();}
function savePlugin(k){let p=appConfig.plugins[k];p.name=document.getElementById('plug-name-'+k).value;p.link=document.getElementById('plug-link-'+k).value;p.icon=document.getElementById('plug-icon-'+k).value;p.isEditing=false;saveAll();applyConfig();toast('Plugin saved');renderAdminKeepV10();}
function togglePlugin(k){appConfig.plugins[k].active=!appConfig.plugins[k].active;saveAll();applyConfig();renderAdminKeepV10();}
function deletePlugin(k){if(confirm('Delete this plugin?')){delete appConfig.plugins[k];saveAll();applyConfig();toast('Plugin deleted');renderAdminKeepV10();}}


function adminMainTabs(){
  const map={orders:'dashboard',products:'dashboard',categories:'dashboard',product_form:'dashboard',customers:'user_admin',security:'user_admin',payments:'store_control',plugins:'store_control',themes:'store_control',sliders:'store_control',footer_info:'store_control',site_info:'store_control',menu_control:'store_control'};
  const active=map[adminTab]||adminTab||'dashboard';
  const tabs=[['dashboard','Dashboard'],['user_admin','User & Admin'],['store_control','Store Control']];
  return `<div class="admin-main-tabs" id="admin-tabs">${tabs.map(([t,l])=>`<button onclick="switchAdminTab('${t}')" class="${active===t?'active':''}">${esc(l)}</button>`).join('')}</div>`;
}
function adminParentForTab(t){
  if(['customers','security'].includes(t))return'user_admin';
  if(['payments','plugins','themes','sliders','footer_info','site_info','menu_control'].includes(t))return'store_control';
  if(t==='product_form')return'products';
  return'dashboard';
}

/* ================= V11 FINAL REQUEST FIXES =================
   - Footer contact links: visible custom text opens hidden/correct value/link/number.
   - Address displays inside Contact Information, same style; no separate footer box.
   - Policy and category links are compact text buttons with no icons/boxes.
   - Highlight only website/developer names, not whole footer lines.
   - Profile/auth hides search bar.
   - Website Info button/function fixed.
*/
(function(){
  const css = `
    .footer-v10{background:var(--footer)!important;color:#aeb6c2!important;border-top:4px solid var(--primary)!important;margin-top:2rem!important;}
    .footer-v10-wrap{display:grid!important;grid-template-columns:1fr!important;gap:1.2rem!important;padding:1.45rem 1.15rem .85rem!important;}
    @media(min-width:768px){.footer-v10-wrap{grid-template-columns:minmax(0,1.18fr) minmax(240px,.82fr)!important;gap:2rem!important;padding:2.1rem 2.4rem 1rem!important;align-items:start!important;}}
    .footer-v10-logo{height:4.8rem!important;width:auto!important;object-fit:contain!important;object-position:left center!important;cursor:pointer!important;}
    @media(max-width:767px){.footer-v10-logo{height:4.05rem!important;margin:0 auto .35rem!important;display:block!important;object-position:center!important}.footer-v10-left{text-align:left!important}}
    .footer-v10-desc{font-size:.8rem!important;line-height:1.65!important;color:#aab3c2!important;margin:.65rem 0 .85rem!important;white-space:pre-wrap!important;}
    .footer-contact-line{display:flex!important;align-items:flex-start!important;gap:.6rem!important;font-size:.8rem!important;line-height:1.45!important;color:#bcc6d4!important;margin:.38rem 0!important;word-break:break-word!important;}
    .footer-contact-line i{color:var(--primary)!important;width:17px!important;line-height:1.45!important;flex-shrink:0!important;text-align:center!important;margin-top:1px!important;}
    .footer-contact-line b{color:#d1d5db!important;font-weight:800!important;}
    .footer-contact-line a{color:#d7deea!important;text-decoration:none!important;font-weight:700!important;}
    .footer-contact-line a:hover{color:var(--primary)!important;text-decoration:underline!important;}
    .footer-address-link{display:flex!important;align-items:flex-start!important;gap:.6rem!important;background:transparent!important;border:0!important;border-radius:0!important;padding:0!important;margin:.38rem 0!important;color:#bcc6d4!important;font-size:.8rem!important;line-height:1.45!important;text-decoration:none!important;}
    .footer-address-link i{color:var(--primary)!important;margin-top:2px!important;width:17px!important;text-align:center!important;}
    .footer-address-link b{color:#d1d5db!important;}
    .footer-policy-links{display:flex!important;flex-wrap:wrap!important;gap:.45rem!important;margin-top:.85rem!important;padding-top:.85rem!important;border-top:1px solid rgba(255,255,255,.09)!important;}
    .footer-policy-links button{font-size:.78rem!important;color:#cbd5e1!important;background:rgba(255,255,255,.045)!important;border:1px solid rgba(255,255,255,.055)!important;padding:.34rem .58rem!important;border-radius:999px!important;font-weight:800!important;line-height:1.15!important;}
    .footer-policy-links button:hover{color:#fff!important;background:rgba(255,255,255,.09)!important;}
    .footer-cat-title{font-size:.82rem!important;font-weight:900!important;color:#d1d5db!important;margin-bottom:.62rem!important;display:block!important;}
    .footer-cat-title i{display:none!important;}
    .footer-cat-grid{display:flex!important;flex-wrap:wrap!important;gap:.45rem!important;}
    .footer-cat-btn{text-align:left!important;background:rgba(255,255,255,.045)!important;border:1px solid rgba(255,255,255,.055)!important;color:#cbd5e1!important;border-radius:999px!important;padding:.34rem .58rem!important;font-size:.78rem!important;font-weight:800!important;line-height:1.15!important;max-width:100%!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;}
    .footer-cat-btn:hover{background:rgba(255,255,255,.09)!important;color:#fff!important;}
    .footer-cat-btn i{display:none!important;}
    .footer-pay-img{width:100%!important;max-width:560px!important;margin:1rem auto .55rem!important;display:block!important;border-radius:12px!important;object-fit:contain!important;background:#fff!important;padding:.32rem!important;}
    .footer-bottom-v10{text-align:center!important;border-top:1px solid rgba(255,255,255,.10)!important;padding:1rem 1rem 1.2rem!important;color:#9aa4b2!important;font-size:.84rem!important;line-height:1.85!important;}
    .footer-highlight{color:var(--primary)!important;font-weight:900!important;text-decoration:none!important;}
    .footer-highlight:hover{color:#fff!important;text-decoration:underline!important;}
    #search-container.sg-force-hide{display:none!important;}
    .site-info-v11-card label{font-size:.72rem;font-weight:900;color:#4b5563;text-transform:uppercase;margin-bottom:.28rem;display:block;}
    .site-info-v11-card input,.site-info-v11-card textarea{width:100%;background:#f8fafc;border:1px solid #e5e7eb;border-radius:14px;padding:12px 13px;font-size:13px;outline:none;}
    .site-info-v11-card input:focus,.site-info-v11-card textarea:focus{border-color:var(--primary);background:#fff;box-shadow:0 0 0 3px color-mix(in srgb,var(--primary) 14%,transparent);}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

function ensureV11Config(){
  if(typeof ensureV10Config==='function') ensureV10Config();
  else if(typeof ensureSiteConfig==='function') ensureSiteConfig();
  appConfig.footerInfo = appConfig.footerInfo || {};
  appConfig.footerInfo.contacts = Array.isArray(appConfig.footerInfo.contacts) ? appConfig.footerInfo.contacts : [];
  (appConfig.footerInfo.contacts||[]).forEach(c=>{
    if(!c.displayText) c.displayText = c.text || c.label || c.value || c.type || 'Open';
  });
  appConfig.footerInfo.addresses = Array.isArray(appConfig.footerInfo.addresses) ? appConfig.footerInfo.addresses : [];
  if(!appConfig.footerInfo.addresses.length && appConfig.footerInfo.address){
    appConfig.footerInfo.addresses = [{id:1,label:'Address',value:appConfig.footerInfo.address,active:true}];
  }
  appConfig.footerInfo.paymentImage = appConfig.footerInfo.paymentImage || 'https://i.postimg.cc/Gp4MHcKN/Picsart-26-05-07-23-25-34-719.png';
  appConfig.footerInfo.developerName = appConfig.footerInfo.developerName || 'Meraz Hossen';
  appConfig.footerInfo.developerLink = appConfig.footerInfo.developerLink || 'http://meraz-bio.netlify.app';
}

function contactHrefV11(c){
  let type=String(c?.type||'').toLowerCase();
  let v=String(c?.value||'').trim();
  if(type==='address') return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v);
  if(typeof contactHrefV6==='function') return contactHrefV6(c);
  if(type==='call') return 'tel:'+v.replace(/\s/g,'');
  if(type==='whatsapp') return 'https://wa.me/88'+v.replace(/[^0-9]/g,'').replace(/^88/,'');
  if(type==='email') return 'mailto:'+v;
  return v;
}
function footerLinkTextV11(c){
  return String(c?.displayText || c?.text || c?.label || c?.value || 'Open');
}
function footerContactLineV11(c){
  const type = String(c?.type||'link').toLowerCase();
  const icon = type==='address' ? 'fas fa-location-dot' : (typeof contactIconV6==='function' ? contactIconV6(type) : 'fas fa-link');
  const label = c?.label || (type==='address'?'Address':type);
  const href = contactHrefV11(c);
  const target = href.startsWith('tel:') || href.startsWith('mailto:') ? '' : 'target="_blank" rel="noopener noreferrer"';
  return `<div class="footer-contact-line"><i class="${attr(icon)}"></i><div><b>${esc(label)}:</b> <a href="${attr(href)}" ${target}>${esc(footerLinkTextV11(c))}</a></div></div>`;
}

function footerContactTypeOptionsV11(selected){return ['call','whatsapp','facebook','email','telegram','link'].map(t=>`<option value="${t}" ${selected===t?'selected':''}>${t}</option>`).join('');}
function footerContactRowV11(c){
  if(c.isEditing){
    return `<div class="footer-contact-card border-primary bg-purple-50"><div class="grid gap-3"><select id="contact-type-${+c.id}" class="border p-2.5 rounded">${footerContactTypeOptionsV11(c.type)}</select><input id="contact-label-${+c.id}" value="${attr(c.label||'')}" class="border p-2.5 rounded" placeholder="Name / Label, e.g. Call"><input id="contact-text-${+c.id}" value="${attr(c.displayText||c.text||c.label||c.value||'')}" class="border p-2.5 rounded" placeholder="Visible Text, e.g. Call Now"><input id="contact-value-${+c.id}" value="${attr(c.value||'')}" class="border p-2.5 rounded" placeholder="Real Number / Link"><button onclick="saveFooterContact(${+c.id})" class="admin-add-btn w-full">Save Contact</button></div></div>`;
  }
  return `<div class="footer-contact-card"><div class="footer-contact-view"><div class="min-w-0"><div class="footer-contact-label"><i class="${attr(contactIconV6(c.type))} text-primary mr-1"></i>${esc(c.label||c.type)}</div><div class="footer-contact-value">Text: <b>${esc(footerLinkTextV11(c))}</b><br>Value: ${esc(c.value||'')}</div></div><div class="admin-actions-right"><button onclick="editFooterContact(${+c.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterContact(${+c.id})" class="admin-text-btn delete">Delete</button></div></div></div>`;
}

function setupLayout(v){
  let header=document.getElementById('main-header'),nav=document.getElementById('bottom-nav'),search=document.getElementById('search-container'),help=document.getElementById('help-widget-container');
  app.style.overflowY='auto'; app.style.scrollBehavior='auto';
  if(v==='admin'){
    if(header)header.style.display='none'; if(nav)nav.style.display='none'; if(search){search.style.display='none';search.classList.add('sg-force-hide');} if(help)help.style.display='none';
  }else{
    if(header)header.style.display='block'; if(nav)nav.style.display='flex'; applyConfig();
    if(search){
      const hide=['cart','auth','policy'].includes(v);
      search.style.display=hide?'none':'flex'; search.classList.toggle('sg-force-hide',hide);
    }
    if(help) help.style.display=Object.values(appConfig.plugins||{}).some(p=>p.active)?'flex':'none';
  }
}



/* ================= V12 FOOTER + SIDEBAR FINAL FIXES ================= */
(function(){
  const css = `
    /* Footer typography must be thin and clean like copyright text */
    .footer-v10{background:var(--footer)!important;color:#aeb6c2!important;border-top:4px solid var(--primary)!important;margin-top:2rem!important;font-weight:400!important;}
    .footer-v10 *{font-weight:400!important;}
    .footer-v10-wrap{display:grid!important;grid-template-columns:1fr!important;gap:1.15rem!important;padding:1.45rem 1.15rem .9rem!important;}
    @media(min-width:768px){.footer-v10-wrap{grid-template-columns:minmax(0,1.15fr) minmax(220px,.85fr)!important;gap:2rem!important;padding:2.1rem 2.4rem 1rem!important;align-items:start!important;}}
    .footer-v10-left{text-align:left!important;}
    .footer-v10-logo{height:4.55rem!important;width:auto!important;object-fit:contain!important;object-position:left center!important;cursor:pointer!important;margin:0 0 .45rem 0!important;display:block!important;}
    @media(max-width:767px){.footer-v10-logo{height:4rem!important;margin:0 0 .45rem 0!important;object-position:left center!important;}.footer-v10-left{text-align:left!important}}
    .footer-v10-desc{font-size:.78rem!important;line-height:1.65!important;color:#aeb6c2!important;margin:.55rem 0 .75rem!important;white-space:pre-wrap!important;font-weight:400!important;}
    .footer-contact-line{display:flex!important;align-items:flex-start!important;gap:.6rem!important;font-size:.78rem!important;line-height:1.45!important;color:#b9c3d1!important;margin:.34rem 0!important;word-break:break-word!important;font-weight:400!important;}
    .footer-contact-line i{color:var(--primary)!important;width:17px!important;line-height:1.45!important;flex-shrink:0!important;text-align:center!important;margin-top:1px!important;font-weight:900!important;}
    .footer-contact-line b{color:#cbd5e1!important;font-weight:400!important;}
    .footer-contact-line a{color:#d1d5db!important;text-decoration:none!important;font-weight:400!important;}
    .footer-contact-line a:hover{color:var(--primary)!important;text-decoration:underline!important;}
    .footer-policy-links{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.28rem!important;margin-top:.85rem!important;padding-top:.85rem!important;border-top:1px solid rgba(255,255,255,.09)!important;}
    .footer-policy-links button{display:block!important;text-align:left!important;font-size:.78rem!important;color:#cbd5e1!important;background:transparent!important;border:0!important;padding:.12rem 0!important;border-radius:0!important;font-weight:400!important;line-height:1.35!important;}
    .footer-policy-links button:hover{color:var(--primary)!important;text-decoration:underline!important;background:transparent!important;}
    .footer-cat-title{font-size:.8rem!important;font-weight:400!important;color:#cbd5e1!important;margin-bottom:.45rem!important;display:block!important;}
    .footer-cat-title i{display:none!important;}
    .footer-cat-grid{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.28rem!important;}
    .footer-cat-btn{display:block!important;text-align:left!important;background:transparent!important;border:0!important;color:#cbd5e1!important;border-radius:0!important;padding:.12rem 0!important;font-size:.78rem!important;font-weight:400!important;line-height:1.35!important;max-width:100%!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;}
    .footer-cat-btn:hover{background:transparent!important;color:var(--primary)!important;text-decoration:underline!important;}
    .footer-cat-btn i{display:none!important;}
    .footer-pay-img{display:block!important;max-width:min(92%,460px)!important;margin:.9rem auto!important;height:auto!important;}
    .footer-bottom-v10{border-top:1px solid rgba(255,255,255,.09)!important;padding:.8rem 1rem 1rem!important;text-align:center!important;color:#aeb6c2!important;font-size:.78rem!important;line-height:1.6!important;font-weight:400!important;}
    .footer-bottom-v10 a.footer-highlight{color:var(--primary)!important;font-weight:400!important;text-decoration:none!important;}
    .footer-bottom-v10 a.footer-highlight:hover{text-decoration:underline!important;color:#fff!important;}
    .support-hidden-by-footer{display:none!important;}

    /* Sidebar menu should match provided clean separated list style */
    #sidebar-menu{padding:0!important;background:#fff!important;}
    .menu-v12{border-top:3px solid var(--primary);background:#fff;}
    .menu-v12-item{width:100%;min-height:78px;display:flex;align-items:center;gap:26px;padding:0 26px;border:0;border-bottom:1px solid #edf0f5;background:#fff;color:#1f2330;text-align:left;font-size:22px;font-weight:400;letter-spacing:.08em;text-transform:uppercase;}
    .menu-v12-item i{width:34px;text-align:center;color:var(--primary);font-size:25px;font-weight:900!important;}
    .menu-v12-item:hover{background:#fafafa;color:var(--primary);}
    .menu-v12-item.login{color:var(--primary);margin-top:24px;border-top:1px solid #edf0f5;border-bottom:0;}
    @media(max-width:380px){.menu-v12-item{min-height:70px;font-size:19px;gap:22px;padding:0 22px}.menu-v12-item i{font-size:23px;width:30px}}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

function normalizeContactValueV12(c){
  let type=String(c?.type||'link').toLowerCase();
  let v=String(c?.value||'').trim();
  if(type==='call'||type==='whatsapp') return v.replace(/[^0-9+]/g,'').replace(/^\+?88/,'88');
  if(type==='email') return v.toLowerCase();
  return v.replace(/\/+$/,'').toLowerCase();
}
function ensureV12Config(){
  if(typeof ensureV11Config==='function') ensureV11Config();
  appConfig.footerInfo=appConfig.footerInfo||{};
  let seen=new Set(), clean=[];
  (appConfig.footerInfo.contacts||[]).forEach(c=>{
    if(!c||!String(c.value||'').trim()) return;
    if(String(c.type||'').toLowerCase()==='address') return;
    c.type=String(c.type||'link').toLowerCase();
    c.label=c.label||c.type;
    c.displayText=c.displayText||c.text||c.label;
    let key=c.type+'|'+normalizeContactValueV12(c);
    if(seen.has(key)) return;
    seen.add(key); clean.push(c);
  });
  if(!clean.length){
    clean=[
      {id:1,type:'call',label:'Call',displayText:'Call Now',value:'+8809638575827',active:true},
      {id:2,type:'whatsapp',label:'Whatsapp',displayText:'Whatsapp',value:'01837322393',active:true},
      {id:3,type:'facebook',label:'Facebook',displayText:'Facebook',value:'https://www.facebook.com/SubGalleryBD02',active:true},
      {id:4,type:'email',label:'Email',displayText:'Email',value:'subgallerybd@gmail.com',active:true},
      {id:5,type:'telegram',label:'Telegram',displayText:'Telegram',value:'https://t.me/SubGallery_BD',active:true}
    ];
  }
  appConfig.footerInfo.contacts=clean;
  let addrSeen=new Set(), addrs=[];
  (appConfig.footerInfo.addresses||[]).forEach(a=>{
    if(!a||!String(a.value||'').trim())return;
    let key=String(a.value).trim().toLowerCase();
    if(addrSeen.has(key))return;
    addrSeen.add(key); addrs.push(a);
  });
  if(!addrs.length){
    let v=appConfig.footerInfo.address||'Mirpur 10, Road No: 12, House No: 12, Dhaka, Bangladesh, 1216';
    addrs=[{id:1,label:'Address',displayText:'Address',value:v,active:true}];
  }
  appConfig.footerInfo.addresses=addrs;
}

const loadAllBeforeV12 = loadAll;
loadAll=function(){loadAllBeforeV12();ensureV12Config();try{saveAll();}catch(e){}};
const saveAllBeforeV12 = saveAll;
saveAll=function(){ensureV12Config();saveAllBeforeV12();};

function contactHrefV12(c){
  const type=String(c?.type||'link').toLowerCase();
  const v=String(c?.value||'').trim();
  if(type==='call') return 'tel:'+v.replace(/\s/g,'');
  if(type==='whatsapp'){
    let n=v.replace(/[^0-9]/g,'');
    if(n.startsWith('0')) n='88'+n;
    if(!n.startsWith('88')) n='88'+n;
    return 'https://wa.me/'+n;
  }
  if(type==='email') return 'mailto:'+v;
  if(type==='address') return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v);
  if(/^https?:\/\//i.test(v)) return v;
  return v;
}
function footerContactLineV12(c){
  const type=String(c?.type||'link').toLowerCase();
  const icon= type==='address' ? 'fas fa-location-dot' : (typeof contactIconV6==='function'?contactIconV6(type):'fas fa-link');
  const label=c?.label || (type==='address'?'Address':type);
  const text=c?.displayText || c?.text || c?.label || c?.value || 'Open';
  const href=contactHrefV12(c);
  const target=(href.startsWith('tel:')||href.startsWith('mailto:'))?'':'target="_blank" rel="noopener noreferrer"';
  return `<div class="footer-contact-line"><i class="${attr(icon)}"></i><div><b>${esc(label)}:</b> <a href="${attr(href)}" ${target}>${esc(text)}</a></div></div>`;
}

const setupLayoutBeforeV12 = setupLayout;
setupLayout=function(v){setupLayoutBeforeV12(v);setTimeout(updateSupportFooterVisibilityV12,60);};
const setAppBeforeV12 = setApp;
setApp=function(html,cls=''){setAppBeforeV12(html,cls);setTimeout(updateSupportFooterVisibilityV12,80);};

function runMenuActionV12(kind,target){
  if(kind==='page') navigate(target||'home');
  else if(kind==='category'){
    let idx=appCategories.indexOf(target);
    goToCategory(idx<0?-1:idx);
  }else if(target){
    window.open(target,'_blank','noopener,noreferrer');
  }
}
function sidebarMenuItemV12(label,icon,action,extra=''){
  return `<button onclick="${action};toggleSidebar()" class="menu-v12-item ${extra}"><i class="${attr(icon)}"></i><span>${esc(label)}</span></button>`;
}

const updateSidebarCategoriesBeforeV12 = updateSidebarCategories;
updateSidebarCategories=function(){updateSidebarCategoriesBeforeV12();updateSidebarMenuV12();};
const toggleSidebarBeforeV12 = toggleSidebar;
toggleSidebar=function(){updateSidebarMenuV12();toggleSidebarBeforeV12();};
const switchSidebarTabBeforeV12 = switchSidebarTab;
switchSidebarTab=function(t){switchSidebarTabBeforeV12(t);if(t==='menu')updateSidebarMenuV12();};

function footerContactsHTMLV8(){
  ensureV12Config();
  const contacts=(appConfig.footerInfo.contacts||[]).map(footerContactRowV11).join('');
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border">${footerSubHeadV8('Contact Information','fas fa-address-book',`<button onclick="addFooterContact()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Contact</button>`)}<div class="footer-contact-grid">${contacts||'<p class="text-sm text-gray-500 text-center bg-gray-50 p-6 rounded-xl border border-dashed">No contact information found.</p>'}</div><div class="text-xs text-gray-500 mt-4 bg-gray-50 border rounded-xl p-3">Address will appear under contact information in the footer. Edit it from the Address section.</div></div>`;
}

document.addEventListener('DOMContentLoaded',()=>{
  const init=()=>{try{updateSidebarMenuV12();updateSupportFooterVisibilityV12();app.addEventListener('scroll',updateSupportFooterVisibilityV12,{passive:true});}catch(e){console.warn(e)}};
  setTimeout(init,120);
});

document.addEventListener('DOMContentLoaded',()=>{loadAll();applyConfig();updateBadges();updateSidebarCategories();let id=new URLSearchParams(location.search).get('product');if(id){history.replaceState({},document.title,location.pathname);navigate('home');setTimeout(()=>renderProduct(+id),80)}else navigate('home')});


/* ================= V13 FINAL USER REQUEST FIXES ================= */
(function(){
  const css = `
    /* V13: thinner search input/button */
    #main-search-input{height:38px!important;padding-top:.42rem!important;padding-bottom:.42rem!important;font-size:13px!important;}
    #search-container button{width:30px!important;height:30px!important;right:5px!important;}
    @media(max-width:767px){#main-search-input{height:34px!important;padding-top:.34rem!important;padding-bottom:.34rem!important;font-size:12px!important;}#search-container button{width:27px!important;height:27px!important;}}

    /* V13 menu: small row buttons like category items, with divider line */
    #sidebar-menu{padding:0!important;background:#fff!important;}
    .menu-v12{padding:0!important;border-top:1px solid #edf0f5!important;}
    .menu-v12-item{min-height:52px!important;padding:0 18px!important;display:flex!important;align-items:center!important;gap:14px!important;border-bottom:1px solid #edf0f5!important;background:#fff!important;color:#222334!important;font-size:13px!important;font-weight:500!important;letter-spacing:.14em!important;text-transform:uppercase!important;width:100%!important;text-align:left!important;border-radius:0!important;}
    .menu-v12-item i{font-size:18px!important;width:24px!important;text-align:center!important;color:var(--primary)!important;font-weight:400!important;}
    .menu-v12-item.login{margin-top:12px!important;border-top:1px solid #edf0f5!important;color:var(--primary)!important;}
    @media(max-width:380px){.menu-v12-item{min-height:48px!important;font-size:12px!important;gap:12px!important;padding:0 15px!important}.menu-v12-item i{font-size:17px!important;width:22px!important}}

    /* V13 footer exact requested light text layout */
    .footer-v10{background:var(--footer)!important;color:#aeb7c4!important;border-top:4px solid var(--primary)!important;margin-top:1rem!important;font-weight:400!important;}
    .footer-v13-wrap{max-width:1180px!important;margin:0 auto!important;padding:1.35rem 1.1rem 1rem!important;}
    .footer-v13-top{display:grid!important;grid-template-columns:1fr!important;gap:.75rem!important;align-items:start!important;margin-bottom:.8rem!important;}
    .footer-v10-logo{height:4.3rem!important;max-height:4.3rem!important;width:auto!important;margin:0!important;object-fit:contain!important;display:block!important;cursor:pointer!important;}
    .footer-v13-trust{display:none;color:#c6ced9!important;font-size:.83rem!important;line-height:1.55!important;font-weight:400!important;text-align:left!important;}
    .footer-v13-trust .brand{color:var(--primary)!important;font-weight:500!important;}
    .footer-v13-trust .verify{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:15px!important;height:15px!important;border-radius:50%!important;background:#1877f2!important;color:#fff!important;font-size:9px!important;margin-left:4px!important;vertical-align:middle!important;}
    .footer-v13-main{display:grid!important;grid-template-columns:1fr!important;gap:.75rem!important;align-items:start!important;}
    .footer-v10-desc{color:#aeb7c4!important;font-size:.82rem!important;font-weight:400!important;line-height:1.75!important;text-align:left!important;margin:.2rem 0 .8rem!important;white-space:pre-wrap!important;}
    .footer-contact-line{display:flex!important;align-items:flex-start!important;gap:.55rem!important;margin:.43rem 0!important;color:#aeb7c4!important;font-size:.8rem!important;font-weight:400!important;line-height:1.55!important;text-align:left!important;background:transparent!important;border:0!important;padding:0!important;}
    .footer-contact-line i{color:var(--primary)!important;width:16px!important;min-width:16px!important;text-align:center!important;margin-top:2px!important;font-size:.86rem!important;font-weight:400!important;}
    .footer-contact-line b{color:#c6ced9!important;font-weight:400!important;}
    .footer-contact-line a{color:#aeb7c4!important;text-decoration:none!important;font-weight:400!important;}
    .footer-contact-line a:hover{color:#fff!important;text-decoration:underline!important;}
    .footer-v13-links-mobile{display:grid!important;grid-template-columns:1fr 1fr!important;gap:1.1rem!important;margin-top:.9rem!important;align-items:start!important;}
    .footer-policy-links,.footer-cat-grid{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.38rem!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;}
    .footer-policy-links button,.footer-cat-btn{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:0!important;margin:0!important;color:#aeb7c4!important;font-size:.8rem!important;font-weight:400!important;line-height:1.55!important;text-align:left!important;text-transform:none!important;white-space:normal!important;display:block!important;max-width:100%!important;}
    .footer-policy-links button:hover,.footer-cat-btn:hover{color:#fff!important;background:transparent!important;text-decoration:underline!important;}
    .footer-cat-title{display:none!important;}
    .footer-pay-img{width:100%!important;max-width:560px!important;margin:1rem auto .45rem!important;display:block!important;border-radius:10px!important;object-fit:contain!important;background:#fff!important;padding:.25rem!important;}
    .footer-bottom-v10{border-top:1px solid rgba(255,255,255,.10)!important;text-align:center!important;color:#9aa4b2!important;font-size:.86rem!important;font-weight:400!important;line-height:1.85!important;padding:.9rem 1rem 1.1rem!important;}
    .footer-highlight{color:var(--primary)!important;font-weight:500!important;text-decoration:none!important;}
    .footer-highlight:hover{color:#fff!important;text-decoration:underline!important;}
    @media(min-width:768px){
      .footer-v13-wrap{padding:1.65rem 2rem 1.1rem!important;}
      .footer-v13-top{grid-template-columns:1.25fr .95fr!important;align-items:start!important;margin-bottom:.25rem!important;}
      .footer-v10-logo{height:5.15rem!important;max-height:5.15rem!important;}
      .footer-v13-trust{display:block!important;text-align:left!important;padding-top:.2rem!important;}
      .footer-v13-main{grid-template-columns:1.25fr .95fr!important;gap:2.2rem!important;}
      .footer-v13-links-mobile{display:block!important;margin-top:.9rem!important;}
      .footer-v13-links-mobile .footer-cat-grid{display:none!important;}
      .footer-v13-right .footer-cat-grid{display:flex!important;}
      .footer-contact-line,.footer-policy-links button,.footer-cat-btn{font-size:.82rem!important;}
    }
    @media(max-width:767px){
      .footer-v13-right{display:none!important;}
      .footer-v13-trust{display:none!important;}
      .footer-v10-logo{height:4rem!important;max-height:4rem!important;}
    }

    /* V13 admin menu cards smaller and right actions */
    .admin-menu-card{background:#fff;border:1px solid #eef2f7;border-radius:16px;padding:12px;box-shadow:0 8px 22px rgba(15,23,42,.045);}
    .admin-menu-card .top{display:flex;align-items:center;justify-content:space-between;gap:10px;}
    .admin-menu-card .name{font-size:13px;font-weight:800;color:#111827;display:flex;align-items:center;gap:8px;min-width:0;}
    .admin-menu-card .name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .admin-menu-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:10px;}
    .admin-menu-card input,.admin-menu-card select{width:100%;border:1px solid #e5e7eb;border-radius:12px;padding:10px 11px;font-size:12px;font-weight:700;background:#f8fafc;margin-bottom:8px;outline:none;}
    .admin-menu-card input:focus,.admin-menu-card select:focus{border-color:var(--primary);background:#fff;}

    /* V13 product form placeholders / package row */
    .product-form-v13 input::placeholder,.product-form-v13 textarea::placeholder{color:#9ca3af!important;font-weight:600!important;}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

function defaultMenuItemsV13(){
  return [
    {id:101,label:'HOME',icon:'far fa-home',type:'page',target:'home',active:true},
    {id:102,label:'SHOP',icon:'fas fa-store',type:'page',target:'shop',active:true},
    {id:103,label:'PROOFS',icon:'far fa-badge-check',type:'url',target:'#proofs',active:true},
    {id:104,label:'RESELLER',icon:'far fa-award',type:'url',target:'#reseller',active:true},
    {id:105,label:'BLOG',icon:'far fa-book-open',type:'url',target:'#blog',active:true},
    {id:106,label:'ORDER TRACKING',icon:'fas fa-magnifying-glass',type:'page',target:'auth',active:true},
    {id:107,label:'PRODUCT REQUEST',icon:'fas fa-headphones',type:'url',target:'https://wa.me/8801837322393?text=I%20want%20to%20request%20a%20product',active:true},
    {id:108,label:'ABOUT US',icon:'fas fa-info-circle',type:'url',target:'#about-us',active:true},
    {id:109,label:'LOGIN / REGISTER',icon:'far fa-user',type:'page',target:'auth',active:true,login:true}
  ];
}
function ensureV13Config(){
  if(typeof ensureV12Config==='function') ensureV12Config();
  appConfig.menuItems=Array.isArray(appConfig.menuItems)?appConfig.menuItems:[];
  const existing=new Set(appConfig.menuItems.map(m=>String(m.label||'').trim().toLowerCase()));
  defaultMenuItemsV13().forEach(d=>{if(!existing.has(d.label.toLowerCase())) appConfig.menuItems.push({...d,id:Date.now()+d.id});});
}
const loadAllBeforeV13=loadAll;
loadAll=function(){loadAllBeforeV13();ensureV13Config();try{saveAll();}catch(e){}};

function runMenuItemV13(id){
  let m=(appConfig.menuItems||[]).find(x=>+x.id===+id); if(!m)return;
  if(m.type==='page') navigate(m.target||'home');
  else if(m.type==='category'){let idx=appCategories.indexOf(m.target);goToCategory(idx<0?-1:idx);}
  else if(m.target && m.target!=='#' && !String(m.target).startsWith('#')) window.open(m.target,'_blank','noopener,noreferrer');
}

function supportShouldHideByFooterV13(){return window.matchMedia('(max-width:767px)').matches;}
function updateSupportFooterVisibilityV12(){
  const help=document.getElementById('help-widget-container'); if(!help || currentView==='admin')return;
  if(!supportShouldHideByFooterV13()){help.classList.remove('support-hidden-by-footer');return;}
  const active=Object.values(appConfig.plugins||{}).some(p=>p&&p.active); if(!active){help.classList.remove('support-hidden-by-footer');return;}
  const f=app.querySelector('.footer-v10'); if(!f){help.classList.remove('support-hidden-by-footer');return;}
  const fr=f.getBoundingClientRect(), ar=app.getBoundingClientRect();
  help.classList.toggle('support-hidden-by-footer',fr.top < ar.bottom-25);
}

function paymentMeta(p){
  let low=String(p.name||'').toLowerCase(), num=cleanPayNumber(p.number), logo='https://placehold.co/200x120/eff6ff/3b82f6?text=PAY', sub='Payment', label='Receiver Number', amountLabel='Amount (BDT)', amountCurrency='BDT', inst=[];
  if(low.includes('bkash')&&low.includes('merchant')){logo='https://i.postimg.cc/Ls2xMBd3/4899.jpg';sub='Make Payment';label='Receiver Number';inst=['নিচের নির্দেশনা দেখে বিকাশ পেমেন্ট সম্পন্ন করুন।','*247# ডায়াল করুন অথবা অ্যাপে লগইন করুন।','“Make Payment” নির্বাচন করুন।',`Receiver Number: ${num} লিখুন।`,'টাকার পরিমাণ লিখুন।','bKash PIN দিয়ে নিশ্চিত করুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];}
  else if(low.includes('bkash')){logo='https://i.postimg.cc/d0w5KmMB/4888.jpg';sub='Send Money';label='Receiver Number';inst=['নিচের নির্দেশনা দেখে বিকাশ সেন্ড মানি সম্পন্ন করুন।','*247# ডায়াল করুন অথবা অ্যাপে লগইন করুন।','“Send Money” নির্বাচন করুন।',`Receiver Number: ${num} লিখুন।`,'টাকার পরিমাণ লিখুন।','bKash PIN দিয়ে নিশ্চিত করুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];}
  else if(low.includes('nagad')){logo='https://i.postimg.cc/cJ0FNMqc/4889.jpg';sub='Send Money';label='Receiver Number';inst=['নিচের নির্দেশনা দেখে নগদ সেন্ড মানি সম্পন্ন করুন।','*167# ডায়াল করুন অথবা অ্যাপে লগইন করুন।','“Send Money” নির্বাচন করুন।',`Receiver Number: ${num} লিখুন।`,'টাকার পরিমাণ লিখুন।','Nagad PIN দিয়ে নিশ্চিত করুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];}
  else if(low.includes('rocket')){logo='https://i.postimg.cc/8CXXBJ37/4890-(1).jpg';sub='Send Money';label='Receiver Number';inst=['নিচের নির্দেশনা দেখে রকেট সেন্ড মানি সম্পন্ন করুন।','*322# ডায়াল করুন অথবা অ্যাপে লগইন করুন।','“Send Money” নির্বাচন করুন।',`Receiver Number: ${num} লিখুন।`,'টাকার পরিমাণ লিখুন।','Rocket PIN দিয়ে নিশ্চিত করুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];}
  else if(low.includes('bank')){logo='https://i.postimg.cc/d0w5KmMn/4891.jpg';sub='Bank Transfer';label='Account Number';inst=['নিচের নির্দেশনা দেখে ব্যাংক ট্রান্সফার সম্পন্ন করুন।','অনলাইন ব্যাংকিং অথবা অ্যাপে লগইন করুন।','“Fund Transfer” নির্বাচন করুন।',`Account Number: ${num} লিখুন।`,'Account Name: MOST ROKSNA BEGUM লিখুন।','Branch: Dhap Branch সিলেক্ট করুন।','টাকার পরিমাণ লিখুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];}
  else if(low.includes('binance')){logo='https://i.postimg.cc/XvSTByRX/images.jpg';sub='Binance Pay';label='Binance ID';amountLabel='Amount (USD)';amountCurrency='USD';inst=['নিচের নির্দেশনা দেখে Binance Pay সম্পন্ন করুন।','Binance অ্যাপে লগইন করুন।','Pay / Send অপশনে যান।',`Binance ID: ${num} লিখুন।`,'ডলারে Amount লিখুন।','Payment complete করে Transaction/Order ID লিখুন।','স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];}
  else inst=['নির্বাচিত পেমেন্ট মেথডে টাকা পাঠান।',`Receiver Number: ${num} লিখুন।`,'Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];
  return {logo,sub,label,num,inst,amountLabel,amountCurrency};
}

window.addEventListener('resize',()=>{try{updateSupportFooterVisibilityV12();}catch(e){}});


/* ================= V14 MENU + FOOTER + SEARCH FINAL FIXES ================= */
(function(){
  const css = `
    /* V14 search icon centered on right side */
    #search-container .relative{display:flex!important;align-items:center!important;}
    #search-container button{position:absolute!important;right:5px!important;top:50%!important;transform:translateY(-50%)!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;line-height:1!important;}
    #search-container button i{display:block!important;line-height:1!important;transform:none!important;margin:0!important;}

    /* V14 sidebar menu: small, clean, separated rows */
    #sidebar-menu{padding:0!important;background:#fff!important;}
    .menu-v12,.menu-v14{padding:0!important;border-top:1px solid #eef0f5!important;background:#fff!important;}
    .menu-v12-item,.menu-v14-item{min-height:44px!important;padding:0 14px!important;display:flex!important;align-items:center!important;gap:12px!important;border:0!important;border-bottom:1px solid #eef0f5!important;background:#fff!important;color:#252736!important;font-size:12px!important;font-weight:500!important;letter-spacing:.11em!important;text-transform:uppercase!important;width:100%!important;text-align:left!important;border-radius:0!important;}
    .menu-v12-item i,.menu-v14-item i{font-size:16px!important;width:22px!important;min-width:22px!important;text-align:center!important;color:var(--primary)!important;font-weight:900!important;}
    .menu-v12-item:hover,.menu-v14-item:hover{background:#fafafa!important;color:var(--primary)!important;}
    .menu-v12-item.login,.menu-v14-item.login{margin-top:10px!important;border-top:1px solid #eef0f5!important;color:var(--primary)!important;}

    /* V14 footer: divider-based layout, thin text, no boxes */
    .footer-v14{background:var(--footer)!important;color:#aeb7c4!important;border-top:4px solid var(--primary)!important;margin-top:1rem!important;font-weight:400!important;}
    .footer-v14 *{font-weight:400!important;}
    .footer-v14-wrap{max-width:1180px!important;margin:0 auto!important;padding:1.35rem 1.1rem .9rem!important;}
    .footer-v14-logo{height:4rem!important;max-height:4rem!important;width:auto!important;margin:0 0 .55rem 0!important;object-fit:contain!important;display:block!important;cursor:pointer!important;}
    .footer-v14-desc{color:#aeb7c4!important;font-size:.8rem!important;line-height:1.65!important;text-align:left!important;margin:.35rem 0 .9rem!important;white-space:pre-wrap!important;}
    .footer-divider-v14{height:1px!important;background:rgba(255,255,255,.10)!important;width:100%!important;margin:.85rem 0!important;}
    .footer-v14-main{display:block!important;}
    .footer-v14-contacts{min-width:0!important;}
    .footer-contact-line{display:flex!important;align-items:flex-start!important;gap:.55rem!important;margin:.38rem 0!important;color:#aeb7c4!important;font-size:.79rem!important;font-weight:400!important;line-height:1.55!important;text-align:left!important;background:transparent!important;border:0!important;padding:0!important;}
    .footer-contact-line i{color:var(--primary)!important;width:16px!important;min-width:16px!important;text-align:center!important;margin-top:2px!important;font-size:.84rem!important;font-weight:900!important;}
    .footer-contact-line b{color:#cbd5e1!important;font-weight:400!important;}
    .footer-contact-line a{color:#aeb7c4!important;text-decoration:none!important;font-weight:400!important;}
    .footer-contact-line a:hover{color:#fff!important;text-decoration:underline!important;}
    .footer-v14-cats,.footer-v14-cats-mobile,.footer-v14-policy{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.34rem!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important;}
    .footer-cat-btn,.footer-v14-policy button{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:0!important;margin:0!important;color:#aeb7c4!important;font-size:.79rem!important;font-weight:400!important;line-height:1.55!important;text-align:left!important;text-transform:none!important;white-space:normal!important;display:block!important;max-width:100%!important;}
    .footer-cat-btn:hover,.footer-v14-policy button:hover{color:#fff!important;background:transparent!important;text-decoration:underline!important;}
    .footer-v14-action-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:1.15rem!important;align-items:start!important;}
    .footer-v14-cats-desktop{display:none!important;}
    .footer-pay-img{width:100%!important;max-width:560px!important;margin:.95rem auto .45rem!important;display:block!important;border-radius:10px!important;object-fit:contain!important;background:#fff!important;padding:.25rem!important;}
    .footer-bottom-v10,.footer-bottom-v14{border-top:1px solid rgba(255,255,255,.10)!important;text-align:center!important;color:#9aa4b2!important;font-size:.86rem!important;font-weight:400!important;line-height:1.85!important;padding:.9rem 1rem 1.1rem!important;}
    .footer-highlight{color:var(--primary)!important;font-weight:400!important;text-decoration:none!important;}
    .footer-highlight:hover{color:#fff!important;text-decoration:underline!important;}
    @media(min-width:768px){
      .footer-v14-wrap{padding:1.65rem 2rem 1.05rem!important;}
      .footer-v14-logo{height:5rem!important;max-height:5rem!important;}
      .footer-v14-desc{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:.82rem!important;margin:.45rem 0 .95rem!important;}
      .footer-v14-main{display:grid!important;grid-template-columns:1.2fr .8fr!important;gap:2.2rem!important;align-items:start!important;}
      .footer-v14-cats-desktop{display:flex!important;}
      .footer-v14-action-grid{display:block!important;}
      .footer-v14-cats-mobile{display:none!important;}
      .footer-v14-policy{display:grid!important;grid-template-columns:repeat(3,max-content)!important;justify-content:center!important;align-items:center!important;column-gap:1.8rem!important;row-gap:.45rem!important;text-align:center!important;}
      .footer-v14-policy button{text-align:center!important;font-size:.82rem!important;}
      .footer-contact-line,.footer-cat-btn{font-size:.82rem!important;}
    }

    /* V14 admin menu control compact cards */
    .admin-menu-card{background:#fff!important;border:1px solid #eef2f7!important;border-radius:16px!important;padding:12px!important;box-shadow:0 8px 22px rgba(15,23,42,.045)!important;}
    .admin-menu-card .top{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;}
    .admin-menu-card .name{font-size:13px!important;font-weight:800!important;color:#111827!important;display:flex!important;align-items:center!important;gap:8px!important;min-width:0!important;}
    .admin-menu-card .name span{overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;}
    .admin-menu-actions{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;margin-top:10px!important;}
    .admin-menu-card input,.admin-menu-card select{width:100%!important;border:1px solid #e5e7eb!important;border-radius:12px!important;padding:10px 11px!important;font-size:12px!important;font-weight:700!important;background:#f8fafc!important;margin-bottom:8px!important;outline:none!important;}
    .admin-menu-card input:focus,.admin-menu-card select:focus{border-color:var(--primary)!important;background:#fff!important;}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

function defaultMenuItemsV14(){
  return [
    {id:201,label:'HOME',icon:'fas fa-house',type:'page',target:'home',active:true},
    {id:202,label:'SHOP',icon:'fas fa-store',type:'page',target:'shop',active:true},
    {id:203,label:'RESELLER',icon:'fas fa-handshake',type:'page',target:'reseller',active:true},
    {id:204,label:'BLOG',icon:'fas fa-book-open',type:'page',target:'blog',active:true},
    {id:205,label:'ABOUT US',icon:'fas fa-circle-info',type:'page',target:'about',active:true},
    {id:206,label:'LOGIN / REGISTER',icon:'fas fa-user',type:'page',target:'auth',active:true,login:true}
  ];
}
function ensureV14Config(){
  if(typeof ensureV13Config==='function') ensureV13Config();
  appConfig.menuItems=Array.isArray(appConfig.menuItems)?appConfig.menuItems:[];
  const banned=new Set(['proof','proofs','order tracking','product request']);
  let items=(appConfig.menuItems||[]).filter(m=>m && !banned.has(String(m.label||'').trim().toLowerCase()));
  if(!appConfig.menuV14Initialized){
    const byLabel=new Map();
    defaultMenuItemsV14().forEach(d=>byLabel.set(d.label.toLowerCase(),{...d,id:Date.now()+d.id}));
    items.forEach(m=>{const k=String(m.label||'').trim().toLowerCase(); if(k && !byLabel.has(k)) byLabel.set(k,m);});
    items=[...byLabel.values()];
    appConfig.menuV14Initialized=true;
  }
  appConfig.menuItems=items;
}
const loadAllBeforeV14=loadAll;
loadAll=function(){loadAllBeforeV14();ensureV14Config();try{saveAll();}catch(e){}};
function runMenuItemV14(id){
  ensureV14Config();
  let m=(appConfig.menuItems||[]).find(x=>+x.id===+id); if(!m)return;
  let target=String(m.target||'').trim();
  if(m.type==='page'){
    if(['home','shop','cart','auth','admin'].includes(target)) navigate(target);
    else if(['reseller','blog','about'].includes(target)) renderInfoPageV14(target);
    else navigate('home');
  }else if(m.type==='category'){
    let idx=appCategories.indexOf(target); goToCategory(idx<0?-1:idx);
  }else if(target){
    if(target.startsWith('#')) renderInfoPageV14(target.replace('#','')||'info');
    else window.open(target,'_blank','noopener,noreferrer');
  }
}
function updateSidebarMenuV12(){
  ensureV14Config();
  const box=document.getElementById('sidebar-menu'); if(!box)return;
  let html='<div class="menu-v14">';
  (appConfig.menuItems||[]).filter(m=>m&&m.active!==false).forEach(m=>{
    html+=`<button onclick="runMenuItemV14(${+m.id});toggleSidebar()" class="menu-v14-item ${m.login?'login':''}"><i class="${attr(m.icon||'fas fa-link')}"></i><span>${esc(m.label||'MENU')}</span></button>`;
  });
  html+='</div>'; box.innerHTML=html;
}
function menuControlHTMLV10(){
  ensureV14Config();
  let rows=(appConfig.menuItems||[]).map(m=>m.isEditing?`
    <div class="admin-menu-card border-primary bg-purple-50">
      <input id="menu-label-${+m.id}" value="${attr(m.label||'')}" placeholder="Enter Menu Name">
      <input id="menu-icon-${+m.id}" value="${attr(m.icon||'fas fa-link')}" placeholder="Enter Icon Class">
      <select id="menu-type-${+m.id}"><option value="page" ${m.type==='page'?'selected':''}>Page</option><option value="category" ${m.type==='category'?'selected':''}>Category</option><option value="url" ${m.type==='url'?'selected':''}>URL</option></select>
      <input id="menu-target-${+m.id}" value="${attr(m.target||'')}" placeholder="home/shop/auth/reseller/blog/about OR Category name OR URL">
      <button onclick="saveMenuItemV10(${+m.id})" class="admin-add-btn w-full">Save Menu</button>
    </div>`:`
    <div class="admin-menu-card">
      <div class="top"><div class="name"><i class="${attr(m.icon||'fas fa-link')} text-primary"></i><span>${esc(m.label||'MENU')}</span></div><button onclick="toggleMenuItemV10(${+m.id})" class="admin-active-btn ${m.active!==false?'on':'off'}">${m.active!==false?'ACTIVE':'INACTIVE'}</button></div>
      <div class="admin-menu-actions"><button onclick="editMenuItemV10(${+m.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteMenuItemV10(${+m.id})" class="admin-text-btn delete">Delete</button></div>
      <div class="text-[11px] text-gray-500 mt-2 truncate">${esc(m.type||'url')}: ${esc(m.target||'')}</div>
    </div>`).join('');
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addMenuItemV10()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Menu</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-3">${rows||'<p class="text-sm text-gray-500 text-center col-span-2 bg-gray-50 p-8 rounded-xl border border-dashed">No menu found.</p>'}</div></div>`;
}
function addMenuItemV10(){ensureV14Config();appConfig.menuItems.push({id:Date.now(),label:'NEW MENU',icon:'fas fa-link',type:'url',target:'',active:true,isEditing:true});saveAll();renderAdminKeepV10();}
function saveMenuItemV10(id){ensureV14Config();let m=appConfig.menuItems.find(x=>+x.id===+id);if(!m)return;m.label=document.getElementById('menu-label-'+id).value.trim()||'MENU';m.icon=document.getElementById('menu-icon-'+id).value.trim()||'fas fa-link';m.type=document.getElementById('menu-type-'+id).value;m.target=document.getElementById('menu-target-'+id).value.trim();m.login=String(m.label).toLowerCase().includes('login');m.isEditing=false;saveAll();updateSidebarCategories();toast('Menu saved');renderAdminKeepV10();}

/* Logo links were not provided in the request, so this version keeps the current saved logos unchanged. */



/* ================= V15 FOOTER INFO + LOGIN RECOVERY + THEME + LOGO FINAL FIXES ================= */
(function(){
  const css = `
    :root{--admin-bg:#f3f4f6;}
    body:not(.theme-dark) .admin-panel{background:linear-gradient(135deg,var(--faint),#f8fafc)!important;}
    .admin-panel .bg-gray-900{background:linear-gradient(135deg,var(--footer),#111827)!important;border-bottom:3px solid var(--primary)!important;}
    .admin-card,.admin-payment-card,.admin-menu-card,.footer-editor-card,.admin-user-card{border-color:color-mix(in srgb,var(--primary) 12%,#e5e7eb)!important;}
    .admin-title i,.admin-section-head i,.admin-menu-card .name i{color:var(--primary)!important;}
    .admin-add-btn,.v10-copy-btn,.btn-copy-premium,.premium-pay-main-btn{background:linear-gradient(135deg,var(--primary),var(--primary-hover))!important;color:#fff!important;}
    .v10-copy-btn:hover,.btn-copy-premium:hover,.admin-add-btn:hover{filter:brightness(.96)!important;}
    .admin-active-btn.on{background:color-mix(in srgb,var(--primary) 14%,#ecfdf5)!important;color:var(--primary)!important;border-color:color-mix(in srgb,var(--primary) 30%,#bbf7d0)!important;}
    body.theme-dark .admin-panel{background:#0f172a!important;color:#e5e7eb!important;}
    body.theme-dark .admin-card,body.theme-dark .admin-payment-card,body.theme-dark .admin-menu-card,body.theme-dark .footer-editor-card,body.theme-dark .admin-user-card,body.theme-dark .site-info-v11-card{background:#111827!important;border-color:#374151!important;color:#e5e7eb!important;}
    body.theme-dark .admin-card *,body.theme-dark .admin-payment-card *,body.theme-dark .admin-menu-card *,body.theme-dark .footer-editor-card *,body.theme-dark .site-info-v11-card *{color:inherit;}
    body.theme-dark .admin-title,body.theme-dark .admin-section-title,body.theme-dark .admin-payment-name{color:#f8fafc!important;}
    body.theme-dark .footer-editor-card .bg-white,body.theme-dark .admin-payment-info,body.theme-dark .footer-policy-body{background:#1f2937!important;border-color:#374151!important;color:#cbd5e1!important;}

    /* Sidebar category buttons use the same neat font style as menu buttons */
    #sidebar-categories{padding:0!important;background:#fff!important;border-top:3px solid var(--primary)!important;}
    #sidebar-categories button{min-height:44px!important;padding:0 14px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;border:0!important;border-bottom:1px solid #eef0f5!important;background:#fff!important;color:#252736!important;font-size:12px!important;font-weight:500!important;letter-spacing:.11em!important;text-transform:uppercase!important;width:100%!important;text-align:left!important;border-radius:0!important;}
    #sidebar-categories button span{display:flex!important;align-items:center!important;gap:12px!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;}
    #sidebar-categories button i:first-child{font-size:16px!important;width:22px!important;min-width:22px!important;text-align:center!important;color:var(--primary)!important;font-weight:900!important;}
    #sidebar-categories button:hover{background:#fafafa!important;color:var(--primary)!important;}
    body.theme-dark #sidebar-categories,body.theme-dark #sidebar-categories button,body.theme-dark #sidebar-menu,body.theme-dark .menu-v14-item{background:#111827!important;border-color:#374151!important;color:#e5e7eb!important;}

    .footer-v15-control-grid{display:grid!important;grid-template-columns:1fr!important;gap:12px!important;}
    @media(min-width:768px){.footer-v15-control-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}}
    .footer-v15-choice{background:#fff!important;border:1px solid #eef2f7!important;border-radius:18px!important;padding:16px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;box-shadow:0 10px 26px rgba(15,23,42,.055)!important;cursor:pointer!important;}
    .footer-v15-choice:hover{border-color:var(--primary)!important;background:var(--faint)!important;}
    .footer-v15-choice .left{display:flex!important;align-items:center!important;gap:12px!important;min-width:0!important;}
    .footer-v15-choice .icon{width:42px!important;height:42px!important;border-radius:14px!important;background:linear-gradient(135deg,var(--primary),var(--primary-hover))!important;color:#fff!important;display:flex!important;align-items:center!important;justify-content:center!important;flex-shrink:0!important;}
    .footer-v15-choice .title{font-size:14px!important;font-weight:900!important;color:#111827!important;}
    .footer-v15-choice .sub{font-size:11px!important;font-weight:700!important;color:#64748b!important;margin-top:2px!important;}
    body.theme-dark .footer-v15-choice{background:#111827!important;border-color:#374151!important;}
    body.theme-dark .footer-v15-choice .title{color:#f8fafc!important;}
    body.theme-dark .footer-v15-choice .sub{color:#cbd5e1!important;}

    .auth-helper-v15{font-size:11.5px!important;line-height:1.55!important;color:#64748b!important;text-align:center!important;margin:0 auto 16px!important;max-width:340px!important;}
    .forgot-link-v15{font-size:12px!important;font-weight:800!important;color:var(--primary)!important;background:transparent!important;border:0!important;margin-top:10px!important;display:inline-block!important;}
    .forgot-modal-v15{position:absolute;inset:0;background:rgba(15,23,42,.68);z-index:120;display:flex;align-items:center;justify-content:center;padding:16px;}
    .forgot-box-v15{width:100%;max-width:430px;background:#fff;border-radius:24px;padding:20px;box-shadow:0 24px 70px rgba(0,0,0,.28);}
    .forgot-box-v15 input{width:100%;background:#f8fafc;border:1px solid #e5e7eb;border-radius:14px;padding:12px 14px;font-size:13px;font-weight:700;outline:none;margin-bottom:10px;}
    .forgot-box-v15 input:focus{background:#fff;border-color:var(--primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--primary) 14%,transparent);}
    .forgot-actions-v15{display:flex;gap:10px;margin-top:12px;}
    .forgot-actions-v15 button{flex:1;border-radius:14px;padding:11px 12px;font-size:12px;font-weight:900;}
    body.theme-dark .forgot-box-v15{background:#111827;border:1px solid #374151;color:#f8fafc;}
    body.theme-dark .forgot-box-v15 input{background:#1f2937;border-color:#374151;color:#f8fafc;}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

const WEBSITE_LOGO_V15 = 'https://i.postimg.cc/ZqsVzjBp/Picsart-26-05-08-01-35-20-373.png';
const FOOTER_ADMIN_LOGO_V15 = 'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
let footerInfoModeV15 = 'menu';

function ensureV15Config(){
  if(typeof ensureV14Config==='function') ensureV14Config();
  else if(typeof ensureV13Config==='function') ensureV13Config();
  appConfig.site = appConfig.site || {};
  appConfig.site.name = appConfig.site.name || 'SubGallery BD';
  appConfig.site.logo = WEBSITE_LOGO_V15;
  appConfig.site.footerLogo = FOOTER_ADMIN_LOGO_V15;
  appConfig.footerInfo = appConfig.footerInfo || {};
  appConfig.footerInfo.contacts = Array.isArray(appConfig.footerInfo.contacts) ? appConfig.footerInfo.contacts : [];
  appConfig.footerInfo.policies = appConfig.footerInfo.policies || {};
  appConfig.footerInfo.extraPages = appConfig.footerInfo.extraPages || {};
  const defaultPages = {
    reseller:{title:'Reseller',body:'',active:true},
    blog:{title:'Blog',body:'',active:true},
    about:{title:'About Us',body:'',active:true}
  };
  Object.keys(defaultPages).forEach(k=>{ if(!appConfig.footerInfo.extraPages[k]) appConfig.footerInfo.extraPages[k]=defaultPages[k]; });

  // Move address into Contact Information and keep it at the bottom.
  const addressValues = [];
  if(String(appConfig.footerInfo.address||'').trim()) addressValues.push({label:'Address',value:String(appConfig.footerInfo.address).trim()});
  if(Array.isArray(appConfig.footerInfo.addresses)){
    appConfig.footerInfo.addresses.forEach(a=>{ if(a && String(a.value||'').trim()) addressValues.push({label:a.label||'Address',value:String(a.value).trim(),active:a.active}); });
  }
  addressValues.forEach(a=>{
    const exists = appConfig.footerInfo.contacts.some(c=>String(c.type||'').toLowerCase()==='address' && String(c.value||'').trim()===a.value);
    if(!exists) appConfig.footerInfo.contacts.push({id:Date.now()+Math.floor(Math.random()*9999),type:'address',label:a.label||'Address',displayText:a.value,value:a.value,active:a.active!==false});
  });
  appConfig.footerInfo.addresses = [];
  appConfig.footerInfo.address = '';

  // Keep useful default contact info if none exists.
  if(!appConfig.footerInfo.contacts.length){
    appConfig.footerInfo.contacts = [
      {id:Date.now()+1,type:'phone',label:'Call',displayText:'+8809638575827',value:'+8809638575827',active:true},
      {id:Date.now()+2,type:'whatsapp',label:'WhatsApp',displayText:'01837322393',value:'01837322393',active:true},
      {id:Date.now()+3,type:'facebook',label:'Facebook',displayText:'SubGalleryBD02',value:'https://www.facebook.com/SubGalleryBD02',active:true},
      {id:Date.now()+4,type:'email',label:'Email',displayText:'subgallerybd@gmail.com',value:'subgallerybd@gmail.com',active:true},
      {id:Date.now()+5,type:'telegram',label:'Telegram',displayText:'SubGallery_BD',value:'https://t.me/SubGallery_BD',active:true},
      {id:Date.now()+6,type:'address',label:'Address',displayText:'Mirpur 10, Road No: 12, House No: 12, Dhaka, Bangladesh, 1216',value:'Mirpur 10, Road No: 12, House No: 12, Dhaka, Bangladesh, 1216',active:true}
    ];
  }
  // Deduplicate contacts by type+value, preserve order, force address bottom.
  const seen = new Set();
  let contacts = [];
  appConfig.footerInfo.contacts.forEach(c=>{
    if(!c || !String(c.value||'').trim()) return;
    c.id = c.id || (Date.now()+Math.floor(Math.random()*9999));
    c.label = c.label || c.type || 'Contact';
    c.displayText = c.displayText || c.value || c.label;
    const key = String(c.type||'link').toLowerCase()+'|'+String(c.value||'').trim().toLowerCase();
    if(seen.has(key)) return;
    seen.add(key); contacts.push(c);
  });
  contacts = contacts.filter(c=>String(c.type||'').toLowerCase()!=='address').concat(contacts.filter(c=>String(c.type||'').toLowerCase()==='address'));
  appConfig.footerInfo.contacts = contacts;
}

const loadAllBeforeV15 = loadAll;
loadAll = function(){ loadAllBeforeV15(); ensureV15Config(); try{saveAll();}catch(e){} };

const applyConfigBeforeV15 = applyConfig;
applyConfig = function(){
  ensureV15Config();
  applyConfigBeforeV15();
  document.querySelectorAll('#main-header img').forEach(img=>{img.src=WEBSITE_LOGO_V15;img.alt=appConfig.site.name||'SubGallery BD';});
  document.querySelectorAll('.admin-logo-head').forEach(img=>{img.src=FOOTER_ADMIN_LOGO_V15;});
};

function footerContactTypeOptionsV15(selected){
  const opts=[['phone','Phone/Call'],['whatsapp','WhatsApp'],['facebook','Facebook'],['email','Email'],['telegram','Telegram'],['address','Address'],['link','Custom Link']];
  return opts.map(([v,l])=>`<option value="${v}" ${selected===v?'selected':''}>${l}</option>`).join('');
}
function footerContactIconV15(type){
  type=String(type||'').toLowerCase();
  if(type==='phone')return'fas fa-phone'; if(type==='whatsapp')return'fab fa-whatsapp'; if(type==='facebook')return'fab fa-facebook-f'; if(type==='email')return'fas fa-envelope'; if(type==='telegram')return'fab fa-telegram-plane'; if(type==='address')return'fas fa-location-dot'; return'fas fa-link';
}
function footerContactHrefV15(c){
  const type=String(c.type||'').toLowerCase(), val=String(c.value||'').trim();
  if(type==='phone') return 'tel:'+val.replace(/\s+/g,'');
  if(type==='whatsapp'){let n=val.replace(/\D/g,''); if(n.startsWith('0')) n='88'+n; if(!n.startsWith('88')) n='88'+n; return 'https://wa.me/'+n;}
  if(type==='email') return 'mailto:'+val;
  if(type==='telegram') return val.startsWith('http')?val:'https://t.me/'+val.replace(/^@/,'');
  if(type==='address') return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(val);
  return val.startsWith('http')?val:'#';
}
function footerContactLineV15(c){
  const text=c.displayText||c.value||c.label||'Contact';
  return `<a class="footer-contact-line" href="${attr(footerContactHrefV15(c))}" target="${String(c.type).toLowerCase()==='phone'||String(c.type).toLowerCase()==='email'?'_self':'_blank'}" rel="noopener noreferrer"><i class="${attr(footerContactIconV15(c.type))}"></i><span><b>${esc(c.label||'Contact')}:</b> ${esc(text)}</span></a>`;
}
function footerContactsHTMLV15(){
  ensureV15Config();
  const rows=(appConfig.footerInfo.contacts||[]).map(footerContactRowV15).join('');
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="flex items-center justify-between gap-3 mb-5 border-b pb-4"><button onclick="backFooterInfoMenuV15()" class="v14-summary-close"><i class="fas fa-times"></i></button><button onclick="addFooterContact()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Contact</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${rows||'<p class="text-sm text-gray-500 text-center col-span-2 bg-gray-50 p-8 rounded-xl border border-dashed">No contact information found.</p>'}</div></div>`;
}
function footerContactRowV15(c){
  if(c.isEditing){
    return `<div class="footer-editor-card border-primary bg-purple-50"><select id="contact-type-${+c.id}" class="border p-2.5 rounded w-full mb-3">${footerContactTypeOptionsV15(c.type||'link')}</select><input id="contact-label-${+c.id}" value="${attr(c.label||'')}" placeholder="Name / Label" class="border p-2.5 rounded w-full mb-3"><input id="contact-text-${+c.id}" value="${attr(c.displayText||c.value||'')}" placeholder="Visible Text" class="border p-2.5 rounded w-full mb-3"><input id="contact-value-${+c.id}" value="${attr(c.value||'')}" placeholder="Real Number / Link / Address" class="border p-2.5 rounded w-full mb-3"><div class="admin-actions-right"><button onclick="saveFooterContact(${+c.id})" class="admin-text-btn edit">Save</button></div></div>`;
  }
  return `<div class="footer-editor-card"><div class="flex items-center justify-between gap-3 border-b pb-2 mb-2"><b class="truncate"><i class="${attr(footerContactIconV15(c.type))} text-primary mr-2"></i>${esc(c.label||'Contact')}</b><button onclick="toggleFooterContactV15(${+c.id})" class="admin-active-btn ${c.active===false?'off':'on'}">${c.active===false?'HIDDEN':'ACTIVE'}</button></div><div class="text-xs text-gray-600 bg-white border rounded-xl p-3 mb-3 break-words"><b>${esc(c.displayText||c.value||'')}</b><br><span>${esc(c.value||'')}</span></div><div class="admin-actions-right"><button onclick="editFooterContact(${+c.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterContact(${+c.id})" class="admin-text-btn delete">Delete</button></div></div>`;
}
function editFooterContact(id){ensureV15Config();let c=appConfig.footerInfo.contacts.find(x=>+x.id===+id);if(c){c.isEditing=true; if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else renderAdmin();}}
function saveFooterContact(id){ensureV15Config();let c=appConfig.footerInfo.contacts.find(x=>+x.id===+id);if(!c)return; c.type=document.getElementById('contact-type-'+id).value; c.label=document.getElementById('contact-label-'+id).value.trim()||c.type; c.displayText=document.getElementById('contact-text-'+id).value.trim()||c.label; c.value=document.getElementById('contact-value-'+id).value.trim(); if(!c.value)return err('Contact value required.'); c.isEditing=false; saveAll(); toast('Contact updated'); if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else renderAdmin();}
function deleteFooterContact(id){ensureV15Config(); if(confirm('Delete this contact information?')){appConfig.footerInfo.contacts=appConfig.footerInfo.contacts.filter(x=>+x.id!==+id); saveAll(); toast('Contact deleted'); if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else renderAdmin();}}
function toggleFooterContactV15(id){ensureV15Config();let c=appConfig.footerInfo.contacts.find(x=>+x.id===+id);if(c){c.active=!c.active;saveAll(); if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else renderAdmin();}}
function addFooterContact(){
  openAdminModal('Add Contact Information',`<select id="mdl-contact-type" class="w-full border p-2.5 mb-3 rounded">${footerContactTypeOptionsV15('link')}</select><input id="mdl-contact-label" placeholder="Name / Label, e.g. Call" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-contact-text" placeholder="Visible Text, e.g. Call Now" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-contact-value" placeholder="Real Number / Link / Address" class="w-full border p-2.5 rounded">`,()=>{ensureV15Config();let type=document.getElementById('mdl-contact-type').value,label=document.getElementById('mdl-contact-label').value.trim()||type,displayText=document.getElementById('mdl-contact-text').value.trim()||label,value=document.getElementById('mdl-contact-value').value.trim();if(!value)return err('Contact value required.');appConfig.footerInfo.contacts.push({id:Date.now(),type,label,displayText,value,active:true});saveAll();closeAdminModal();toast('Contact added');if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else renderAdmin();});
}

function footerPoliciesHTMLV15(){
  ensureV15Config();
  const policies=Object.entries(appConfig.footerInfo.policies||{}).map(([k,p])=>footerPolicyRowV15(k,p,'policy')).join('');
  const extras=Object.entries(appConfig.footerInfo.extraPages||{}).map(([k,p])=>footerPolicyRowV15(k,p,'extra')).join('');
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="flex items-center justify-between gap-3 mb-5 border-b pb-4"><button onclick="backFooterInfoMenuV15()" class="v14-summary-close"><i class="fas fa-times"></i></button><button onclick="addFooterPolicyV15()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Footer Info</button></div><h3 class="font-black text-gray-800 mb-3 text-sm uppercase">Policies</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">${policies||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No policy found.</p>'}</div><h3 class="font-black text-gray-800 mb-3 text-sm uppercase">Extra Pages</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${extras||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No extra page found.</p>'}</div></div>`;
}
function footerPolicyRowV15(k,p,type){
  const prefix=type==='extra'?'extra':'policy';
  if(p.isEditing){return `<div class="footer-editor-card border-primary bg-purple-50"><input id="${prefix}-title-${attr(k)}" value="${attr(p.title||'')}" class="border p-2.5 rounded w-full mb-3" placeholder="Title"><textarea id="${prefix}-body-${attr(k)}" rows="5" class="border p-3 rounded w-full" placeholder="Information">${esc(p.body||'')}</textarea><div class="admin-actions-right mt-3"><button onclick="saveFooterInfoPageV15('${attr(k)}','${type}')" class="admin-text-btn edit">Save</button></div></div>`;}
  return `<div class="footer-editor-card"><div class="flex items-center justify-between gap-3 border-b pb-2 mb-2"><b class="truncate">${esc(p.title||k)}</b><button onclick="toggleFooterInfoPageV15('${attr(k)}','${type}')" class="admin-active-btn ${p.active===false?'off':'on'}">${p.active===false?'HIDDEN':'ACTIVE'}</button></div><div class="footer-policy-body text-xs text-gray-600 bg-white border rounded-xl p-3 mb-3 whitespace-pre-wrap">${esc(p.body||'')}</div><div class="admin-actions-right"><button onclick="editFooterInfoPageV15('${attr(k)}','${type}')" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterInfoPageV15('${attr(k)}','${type}')" class="admin-text-btn delete">Delete</button></div></div>`;
}
function editFooterInfoPageV15(k,type){ensureV15Config();let obj=type==='extra'?appConfig.footerInfo.extraPages:appConfig.footerInfo.policies;if(obj[k])obj[k].isEditing=true;if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}
function saveFooterInfoPageV15(k,type){ensureV15Config();let obj=type==='extra'?appConfig.footerInfo.extraPages:appConfig.footerInfo.policies;let p=obj[k];if(!p)return;p.title=document.getElementById((type==='extra'?'extra':'policy')+'-title-'+k).value.trim()||'Footer Info';p.body=document.getElementById((type==='extra'?'extra':'policy')+'-body-'+k).value;p.isEditing=false;saveAll();toast('Footer information updated');if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}
function deleteFooterInfoPageV15(k,type){ensureV15Config();let obj=type==='extra'?appConfig.footerInfo.extraPages:appConfig.footerInfo.policies;if(confirm('Delete this information?')){delete obj[k];saveAll();toast('Information deleted');if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}}
function toggleFooterInfoPageV15(k,type){ensureV15Config();let obj=type==='extra'?appConfig.footerInfo.extraPages:appConfig.footerInfo.policies;let p=obj[k];if(p){p.active=p.active===false;saveAll();if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}}
function addFooterPolicyV15(){openAdminModal('Add Footer Information',`<input id="mdl-foot-title" placeholder="Title" class="w-full border p-2.5 mb-3 rounded"><textarea id="mdl-foot-body" rows="5" placeholder="Information" class="w-full border p-2.5 rounded"></textarea>`,()=>{ensureV15Config();let t=document.getElementById('mdl-foot-title').value.trim(),b=document.getElementById('mdl-foot-body').value;if(!t)return err('Title required.');let k='custom_'+Date.now();appConfig.footerInfo.policies[k]={title:t,body:b,active:true};saveAll();closeAdminModal();toast('Footer information added');if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();});}

function setTheme(t){appConfig.theme=t;saveAll();applyConfig();if(currentView==='admin')renderAdmin();}

function updateSupportVisibilityV15(){
  const help=document.getElementById('help-widget-container'); if(!help)return;
  const mobile=window.matchMedia('(max-width:767px)').matches;
  if(!Object.values(appConfig.plugins||{}).some(p=>p.active)){help.style.display='none';return;}
  if(currentView==='auth' && mobile){help.style.display='none';return;}
  if(!mobile){help.style.display='flex';return;}
  const footerEl=app.querySelector('footer');
  let hide=false;
  if(footerEl){const r=footerEl.getBoundingClientRect(); const wrapper=document.getElementById('app-wrapper')?.getBoundingClientRect(); const bottom=wrapper?wrapper.bottom:window.innerHeight; hide = r.top < bottom - 20;}
  help.style.display=hide?'none':'flex';
}
const setupLayoutBeforeV15=setupLayout;
setupLayout=function(v){setupLayoutBeforeV15(v);setTimeout(updateSupportVisibilityV15,60);};
app.addEventListener('scroll',()=>{try{updateSupportVisibilityV15();}catch(e){}},{passive:true});
window.addEventListener('resize',()=>{try{updateSupportVisibilityV15();}catch(e){}});

function openForgotModalV15(){
  let old=document.getElementById('forgot-modal-v15'); if(old)old.remove();
  let d=document.createElement('div'); d.id='forgot-modal-v15'; d.className='forgot-modal-v15';
  d.innerHTML=`<div class="forgot-box-v15"><div class="flex items-center justify-between mb-4"><div><h3 class="font-black text-gray-800 text-lg">Recover Account</h3><p class="text-xs text-gray-500 mt-1">Enter your saved email or phone number.</p></div><button onclick="closeForgotModalV15()" class="v14-summary-close"><i class="fas fa-times"></i></button></div><input id="forgot-key-v15" placeholder="Email or phone number"><button onclick="searchForgotV15()" class="admin-add-btn w-full">Search Account</button><div id="forgot-result-v15" class="mt-4"></div></div>`;
  document.getElementById('app-wrapper').appendChild(d);
}
function closeForgotModalV15(){document.getElementById('forgot-modal-v15')?.remove();}
function searchForgotV15(){
  let key=document.getElementById('forgot-key-v15').value.trim(); let box=document.getElementById('forgot-result-v15');
  if(!key){box.innerHTML='<div class="text-red-500 text-xs font-bold">Please enter email or phone number.</div>';return;}
  let u=appCustomers.find(c=>String(c.email||'').toLowerCase()===key.toLowerCase()||String(c.phone||'')===key);
  if(!u){box.innerHTML=`<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-700 mb-3">No saved account found with this email or phone number.</div><button onclick="closeForgotModalV15();switchAuthMode('register')" class="admin-add-btn w-full">Create New Account</button>`;return;}
  box.innerHTML=`<div class="bg-green-50 border border-green-100 rounded-xl p-3 text-xs text-green-700 mb-3">Account found. You can view and update your saved information.</div><input id="forgot-name-${u.id}" value="${attr(u.name)}" placeholder="Name"><input id="forgot-phone-${u.id}" value="${attr(u.phone)}" placeholder="WhatsApp Number"><input id="forgot-email-${u.id}" value="${attr(u.email)}" placeholder="Email"><input id="forgot-pass-${u.id}" value="${attr(u.password)}" placeholder="Password"><button onclick="saveForgotUserV15(${+u.id})" class="admin-add-btn w-full">Save Information</button>`;
}
function saveForgotUserV15(id){
  let u=appCustomers.find(c=>+c.id===+id); if(!u)return;
  u.name=document.getElementById('forgot-name-'+id).value.trim()||u.name;
  u.phone=document.getElementById('forgot-phone-'+id).value.trim()||u.phone;
  u.email=document.getElementById('forgot-email-'+id).value.trim()||u.email;
  u.password=document.getElementById('forgot-pass-'+id).value.trim()||u.password;
  saveAll(); toast('Account information updated'); closeForgotModalV15();
}

function siteInfoHTMLV15(){
  ensureV15Config();
  return `<div class="site-info-v11-card bg-white p-5 rounded-2xl shadow-sm border max-w-3xl mx-auto"><div class="grid gap-4"><div><label>Website Name</label><input id="site-name" value="${attr(appConfig.site.name||'SubGallery BD')}" placeholder="Website name"></div><div><label>Website Logo URL</label><input id="site-logo" value="${attr(WEBSITE_LOGO_V15)}" placeholder="Website logo URL"></div><div><label>Footer / Admin Logo URL</label><input id="site-footer-logo" value="${attr(FOOTER_ADMIN_LOGO_V15)}" placeholder="Footer/Admin logo URL"></div><div><label>Website Description</label><textarea id="site-desc" rows="5" placeholder="Website description">${esc(appConfig.site.description||'')}</textarea></div><button onclick="saveSiteInfoV15()" class="admin-add-btn w-full">Save Website Information</button></div></div>`;
}
function siteInfoHTML(){return siteInfoHTMLV15();}
function siteInfoHTMLV5(){return siteInfoHTMLV15();}
function siteInfoHTMLV11(){return siteInfoHTMLV15();}
function saveSiteInfoV15(){appConfig.site=appConfig.site||{};appConfig.site.name=document.getElementById('site-name').value.trim()||'SubGallery BD';appConfig.site.logo=WEBSITE_LOGO_V15;appConfig.site.footerLogo=FOOTER_ADMIN_LOGO_V15;appConfig.site.description=document.getElementById('site-desc').value;saveAll();applyConfig();toast('Website information updated');if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}
function saveSiteInfo(){saveSiteInfoV15();}
function saveSiteInfoV11(){saveSiteInfoV15();}


/* ================= V16.1 CORRECTED FINAL PATCH ================= */
(function(){
  const css = `
    /* V16.1 logo sizing: header/admin smaller, footer unchanged */
    #main-header img{height:52px!important;max-height:52px!important;width:auto!important;object-fit:contain!important;display:block!important;}
    @media(min-width:768px){#main-header img{height:58px!important;max-height:58px!important;}}
    .admin-logo-head{height:42px!important;max-height:42px!important;width:auto!important;object-fit:contain!important;display:block!important;}
    @media(min-width:768px){.admin-logo-head{height:46px!important;max-height:46px!important;}}
    #main-header>.flex{padding-top:6px!important;padding-bottom:6px!important;min-height:64px!important;}
    @media(min-width:768px){#main-header>.flex{padding-top:8px!important;padding-bottom:8px!important;min-height:74px!important;}}
    #search-container .relative{height:38px!important;}
    #search-container input{height:38px!important;padding-top:0!important;padding-bottom:0!important;}
    #search-container button{top:50%!important;transform:translateY(-50%)!important;right:5px!important;}

    /* Sidebar/menu: no extra underline, compact list like screenshot */
    #tab-btn-cat,#tab-btn-menu{border-bottom:0!important;}
    #sidebar .border-b{border-bottom:1px solid #eef2f7!important;}
    .menu-v161{display:flex!important;flex-direction:column!important;margin:-1rem!important;background:#fff!important;}
    .menu-v161-item{width:100%!important;display:flex!important;align-items:center!important;gap:20px!important;background:#fff!important;border:0!important;border-bottom:1px solid #eef2f7!important;color:#272735!important;text-align:left!important;padding:16px 22px!important;font-size:15px!important;line-height:1.2!important;font-weight:400!important;letter-spacing:.12em!important;text-transform:none!important;}
    .menu-v161-item i{width:28px!important;min-width:28px!important;text-align:center!important;color:var(--primary)!important;font-size:21px!important;font-weight:900!important;}
    .menu-v161-item.login{color:var(--primary)!important;border-top:1px solid #e5e7eb!important;margin-top:10px!important;}
    .sidebar-cat-v161{width:100%!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;background:#fff!important;border:0!important;border-bottom:1px solid #eef2f7!important;color:#272735!important;text-align:left!important;padding:13px 14px!important;font-size:13px!important;font-weight:400!important;letter-spacing:.08em!important;text-transform:none!important;}
    .sidebar-cat-v161 span{display:flex!important;align-items:center!important;gap:12px!important;min-width:0!important;}
    .sidebar-cat-v161 i:first-child{color:var(--primary)!important;width:22px!important;min-width:22px!important;text-align:center!important;font-size:16px!important;}
    .sidebar-cat-v161 .chev{font-size:10px!important;color:#cbd5e1!important;}

    /* Footer corrected: mobile keeps v15-style divider, desktop special layout only */
    .footer-v161{background:var(--footer)!important;color:#aeb7c4!important;border-top:4px solid var(--primary)!important;margin-top:1rem!important;font-weight:400!important;}
    .footer-v161-wrap{max-width:1180px!important;margin:0 auto!important;padding:1.4rem 1.1rem .75rem!important;}
    .footer-v161-logo{height:4.2rem!important;max-height:4.2rem!important;width:auto!important;object-fit:contain!important;display:block!important;margin:0 0 .6rem 0!important;cursor:pointer!important;}
    .footer-v161-desc{font-size:.78rem!important;font-weight:400!important;line-height:1.7!important;color:#aeb7c4!important;text-align:left!important;white-space:pre-wrap!important;margin:.2rem 0 .9rem!important;}
    .footer-v161-divider{height:1px!important;background:rgba(255,255,255,.12)!important;width:100%!important;margin:.9rem 0!important;}
    .footer-v161-section{min-width:0!important;}
    .footer-v161-contact{display:flex!important;align-items:flex-start!important;gap:.55rem!important;color:#aeb7c4!important;text-decoration:none!important;font-size:.78rem!important;font-weight:400!important;line-height:1.55!important;margin:.36rem 0!important;}
    .footer-v161-contact i{color:var(--primary)!important;width:16px!important;min-width:16px!important;text-align:center!important;margin-top:2px!important;font-size:.84rem!important;}
    .footer-v161-contact b{font-weight:400!important;color:#cbd5e1!important;}
    .footer-v161-links,.footer-v161-cats{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.36rem!important;background:transparent!important;border:0!important;margin:0!important;padding:0!important;}
    .footer-v161-links button,.footer-v161-cats button{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;color:#aeb7c4!important;font-size:.78rem!important;font-weight:400!important;line-height:1.55!important;text-align:left!important;text-decoration:none!important;border-radius:0!important;}
    .footer-v161-links button:hover,.footer-v161-cats button:hover,.footer-v161-contact:hover{color:#fff!important;text-decoration:underline!important;}
    .footer-v161-mobile-two{display:grid!important;grid-template-columns:1fr 1fr!important;gap:1.05rem!important;align-items:start!important;}
    .footer-v161-pay{width:100%!important;max-width:560px!important;margin:1rem auto .35rem!important;display:block!important;border-radius:10px!important;object-fit:contain!important;background:#fff!important;padding:.25rem!important;}
    .footer-v161-bottom{border-top:1px solid rgba(255,255,255,.12)!important;text-align:center!important;color:#9aa4b2!important;font-size:.86rem!important;font-weight:400!important;line-height:1.85!important;padding:.9rem 1rem 1.1rem!important;}
    .footer-v161-highlight{color:var(--primary)!important;font-weight:400!important;text-decoration:none!important;}
    .footer-v161-highlight:hover{color:#fff!important;text-decoration:underline!important;}
    @media(min-width:768px){
      .footer-v161-wrap{padding:1.7rem 2rem 1rem!important;}
      .footer-v161-logo{height:5rem!important;max-height:5rem!important;}
      .footer-v161-desc{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:.82rem!important;margin:.45rem 0 .95rem!important;}
      .footer-v161-desktop-grid{display:grid!important;grid-template-columns:1.15fr .75fr .75fr!important;gap:2.3rem!important;align-items:start!important;}
      .footer-v161-mobile-two{display:contents!important;}
      .footer-v161-links{align-items:center!important;text-align:center!important;padding-top:0!important;}
      .footer-v161-links button{text-align:center!important;font-size:.82rem!important;}
      .footer-v161-cats{align-items:flex-start!important;}
      .footer-v161-cats button,.footer-v161-contact{font-size:.82rem!important;}
    }

    /* Product description */
    .desc-title-v161{display:flex!important;align-items:center!important;gap:.5rem!important;}
    .desc-text{white-space:pre-wrap!important;}
    @media(min-width:768px){.product-detail-col-v161{display:flex!important;flex-direction:column!important}.product-desc-panel-v161{margin-top:1rem!important}}
    .product-photo-box{cursor:pointer!important;}

    /* About page screenshot-inspired */
    .about-v161{background:#fff!important;min-height:100%!important;padding:2.2rem 1.2rem 0!important;text-align:center!important;}
    .about-v161-inner{max-width:960px!important;margin:0 auto!important;}
    .page-close-v161{position:absolute!important;right:16px!important;top:16px!important;width:38px!important;height:38px!important;border-radius:999px!important;border:1px solid #e5e7eb!important;background:#fff!important;color:#374151!important;display:flex!important;align-items:center!important;justify-content:center!important;box-shadow:0 8px 24px rgba(15,23,42,.08)!important;z-index:20!important;}
    .about-v161 h1{font-size:1.75rem!important;line-height:1.2!important;font-weight:800!important;letter-spacing:.04em!important;color:#242431!important;margin-bottom:1rem!important;}
    .about-v161-lead{max-width:720px!important;margin:0 auto 2.4rem!important;font-size:.95rem!important;line-height:1.65!important;color:#707080!important;font-weight:400!important;}
    .about-v161-grid{display:grid!important;grid-template-columns:1fr!important;gap:1rem!important;margin-bottom:3rem!important;}
    .about-v161-card{border:1px solid #ececf2!important;border-radius:14px!important;padding:2rem 1.2rem!important;box-shadow:0 6px 18px rgba(15,23,42,.025)!important;background:#fff!important;}
    .about-v161-card i{font-size:2rem!important;color:var(--primary)!important;margin-bottom:1.15rem!important;}
    .about-v161-card h3{font-size:1rem!important;font-weight:800!important;color:#2d2d39!important;margin-bottom:.8rem!important;}
    .about-v161-card p{font-size:.88rem!important;line-height:1.55!important;color:#757585!important;max-width:330px!important;margin:0 auto!important;}
    @media(min-width:768px){.about-v161{padding-top:3rem!important}.about-v161-grid{grid-template-columns:1fr 1fr!important;gap:1.6rem 1.8rem!important}.about-v161-card{padding:2.2rem 1.4rem!important}}

    /* Reseller screenshot-inspired */
    .reseller-v161{background:#fff!important;min-height:100%!important;position:relative!important;overflow:hidden!important;}
    .reseller-hero-v161{background:linear-gradient(135deg,#8b21f5,#b02cff)!important;color:#fff!important;text-align:center!important;padding:2.1rem 1.2rem 3.2rem!important;position:relative!important;}
    .reseller-hero-v161:after{content:"";position:absolute;left:-5%;right:-5%;bottom:-28px;height:64px;background:#fff;border-radius:50% 50% 0 0/100% 100% 0 0;}
    .reseller-hero-v161 h1{font-size:1.75rem!important;line-height:1.15!important;font-weight:900!important;letter-spacing:.08em!important;margin:0!important;}
    .reseller-hero-v161 p{font-size:.82rem!important;margin-top:1rem!important;color:#ead7ff!important;letter-spacing:.04em!important;}
    .reseller-shell-v161{max-width:680px!important;margin:-1.7rem auto 0!important;padding:0 1rem 2.4rem!important;position:relative!important;z-index:2!important;}
    .reseller-card-v161{background:#fff!important;border:1px solid #eeeef5!important;border-radius:18px!important;box-shadow:0 8px 30px rgba(15,23,42,.04)!important;padding:1.25rem!important;margin-bottom:1rem!important;}
    .reseller-progress-head-v161{display:flex!important;justify-content:space-between!important;align-items:center!important;font-size:.82rem!important;font-weight:800!important;color:#272735!important;margin-bottom:.7rem!important;}
    .reseller-progress-head-v161 i{color:var(--primary)!important;background:#f3e8ff!important;width:32px!important;height:32px!important;border-radius:9px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;margin-right:.55rem!important;}
    .reseller-progress-bar-v161{height:12px!important;background:#f4f4f7!important;border-radius:999px!important;overflow:hidden!important;margin:.45rem 0 1rem!important;}
    .reseller-progress-bar-v161 span{display:block!important;width:0%!important;height:100%!important;background:var(--primary)!important;}
    .reseller-note-v161{background:#fff8eb!important;border:1px solid #faedcd!important;color:#9a6b19!important;border-radius:10px!important;padding:.85rem!important;font-size:.78rem!important;font-weight:700!important;}
    .reseller-features-v161{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:.75rem!important;margin:1rem 0!important;}
    .reseller-feature-v161{border-radius:15px!important;padding:1rem .5rem!important;text-align:center!important;border:1px solid #f1f1f5!important;min-height:110px!important;}
    .reseller-feature-v161 i{width:42px!important;height:42px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:14px!important;background:#efe1ff!important;color:var(--primary)!important;font-size:1.1rem!important;margin-bottom:.7rem!important;}
    .reseller-feature-v161 h3{font-size:.85rem!important;font-weight:800!important;color:#2b2b35!important;margin:0 0 .35rem!important;}
    .reseller-feature-v161 p{font-size:.7rem!important;color:#777785!important;line-height:1.4!important;margin:0!important;}
    .reseller-section-title-v161{font-size:1rem!important;font-weight:900!important;color:#242431!important;display:flex!important;align-items:center!important;gap:.55rem!important;margin-bottom:1rem!important;}
    .reseller-section-title-v161 i{color:var(--primary)!important;}
    .reseller-step-v161{display:flex!important;gap:.85rem!important;align-items:flex-start!important;margin:.85rem 0!important;}
    .reseller-step-v161 .ico{width:38px!important;height:38px!important;border-radius:10px!important;background:#f7eaff!important;color:var(--primary)!important;display:flex!important;align-items:center!important;justify-content:center!important;flex-shrink:0!important;}
    .reseller-step-v161 h4{font-size:.9rem!important;font-weight:900!important;color:#30303b!important;margin:0!important;}
    .reseller-step-v161 p{font-size:.76rem!important;color:#777785!important;margin:.2rem 0 0!important;}
    .reseller-term-v161{display:flex!important;gap:.75rem!important;align-items:center!important;background:#fdfdfd!important;border:1px solid #f0f0f4!important;border-radius:12px!important;padding:.8rem!important;margin:.55rem 0!important;font-size:.82rem!important;color:#555563!important;}
    .reseller-term-v161 .num{width:22px!important;height:22px!important;border-radius:7px!important;background:#f7eaff!important;color:var(--primary)!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:.7rem!important;font-weight:900!important;flex-shrink:0!important;}
    .reseller-textarea-v161{width:100%!important;min-height:135px!important;border:1px solid #e8e8ef!important;border-radius:12px!important;padding:1rem!important;font-size:.82rem!important;outline:none!important;resize:vertical!important;background:#fff!important;margin:.7rem 0 1rem!important;}
    .reseller-textarea-v161:focus{border-color:var(--primary)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--primary) 14%,transparent)!important;}
    .reseller-submit-v161{width:100%!important;border:0!important;border-radius:12px!important;background:linear-gradient(135deg,var(--primary),var(--primary-hover))!important;color:#fff!important;font-weight:900!important;padding:1rem!important;box-shadow:0 10px 24px color-mix(in srgb,var(--primary) 24%,transparent)!important;}

    .cart-badge.is-empty{display:none!important;}
    #help-widget-container.hide-in-admin{display:none!important;}
    @media(max-width:767px){#help-widget-container.support-hidden-by-footer,#help-widget-container.support-hidden-by-profile{display:none!important;}}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

const WEBSITE_LOGO_V161 = 'https://i.postimg.cc/ZqsVzjBp/Picsart-26-05-08-01-35-20-373.png';
const FOOTER_ADMIN_LOGO_V161 = 'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';

function ensureV161Config(){
  try{ if(typeof ensureV15Config==='function') ensureV15Config(); }catch(e){}
  appConfig.site = appConfig.site || {};
  appConfig.site.logo = WEBSITE_LOGO_V161;
  appConfig.site.footerLogo = FOOTER_ADMIN_LOGO_V161;
  appConfig.site.name = appConfig.site.name || 'SubGallery BD';
  appConfig.footerInfo = appConfig.footerInfo || {};
  appConfig.footerInfo.contacts = Array.isArray(appConfig.footerInfo.contacts) ? appConfig.footerInfo.contacts : [];
  appConfig.footerInfo.policies = appConfig.footerInfo.policies || {
    delivery:{title:'Delivery Info',body:'',active:true},privacy:{title:'Privacy Policy',body:'',active:true},terms:{title:'Terms & Condition',body:'',active:true},return:{title:'Order & Refund',body:'',active:true}
  };
  appConfig.footerInfo.extraPages = appConfig.footerInfo.extraPages || {about:{title:'About Us',body:'',active:true},reseller:{title:'Reseller',body:'',active:true},blog:{title:'Blog',body:'',active:true}};
  ['about','reseller','blog'].forEach(k=>{appConfig.footerInfo.extraPages[k]=appConfig.footerInfo.extraPages[k]||{title:k==='about'?'About Us':k[0].toUpperCase()+k.slice(1),body:'',active:true};});
  if(!appConfig.footerInfo.contacts.length){
    appConfig.footerInfo.contacts=[
      {id:Date.now()+1,type:'phone',label:'Call',displayText:'+8809638575827',value:'+8809638575827',active:true},
      {id:Date.now()+2,type:'whatsapp',label:'WhatsApp',displayText:'01837322393',value:'01837322393',active:true},
      {id:Date.now()+3,type:'facebook',label:'Facebook',displayText:'SubGalleryBD02',value:'https://www.facebook.com/SubGalleryBD02',active:true},
      {id:Date.now()+4,type:'email',label:'Email',displayText:'subgallerybd@gmail.com',value:'subgallerybd@gmail.com',active:true},
      {id:Date.now()+5,type:'telegram',label:'Telegram',displayText:'SubGallery_BD',value:'https://t.me/SubGallery_BD',active:true},
      {id:Date.now()+6,type:'address',label:'Address',displayText:'Mirpur 10, Road No: 12, House No: 12, Dhaka, Bangladesh, 1216',value:'Mirpur 10, Road No: 12, House No: 12, Dhaka, Bangladesh, 1216',active:true}
    ];
  }
  const seen=new Set();
  let contacts=[];
  appConfig.footerInfo.contacts.forEach(c=>{
    if(!c || !String(c.value||'').trim())return;
    c.id=c.id||Date.now()+Math.floor(Math.random()*9999);
    if(String(c.type||'').toLowerCase()==='call')c.type='phone';
    c.label=c.label||c.type||'Contact'; c.displayText=c.displayText||c.value;
    const key=String(c.type||'link').toLowerCase()+'|'+String(c.value||'').trim().toLowerCase();
    if(seen.has(key))return; seen.add(key); contacts.push(c);
  });
  contacts=contacts.filter(c=>String(c.type).toLowerCase()!=='address').concat(contacts.filter(c=>String(c.type).toLowerCase()==='address'));
  appConfig.footerInfo.contacts=contacts;
  const cleanDefaults=[
    {id:301,label:'Home',icon:'fas fa-house',type:'page',target:'home',active:true},
    {id:302,label:'Shop',icon:'fas fa-store',type:'page',target:'shop',active:true},
    {id:303,label:'Reseller',icon:'fas fa-handshake',type:'page',target:'reseller',active:true},
    {id:304,label:'Blog',icon:'fas fa-book-open',type:'page',target:'blog',active:true},
    {id:305,label:'About Us',icon:'fas fa-circle-info',type:'page',target:'about',active:true},
    {id:306,label:'Login / Register',icon:'fas fa-user-circle',type:'page',target:'auth',active:true,login:true}
  ];
  const banned=/^(proofs?|order tracking|product request)$/i;
  let items=Array.isArray(appConfig.menuItems)?appConfig.menuItems.filter(m=>m&&!banned.test(String(m.label||'').trim())):[];
  const map=new Map();
  cleanDefaults.forEach(d=>map.set(d.label.toLowerCase(),{...d}));
  items.forEach(m=>{
    let label=String(m.label||'').trim(); if(!label || banned.test(label))return;
    if(/login|register/i.test(label)) return; // keep only clean default login button
    let key=label.toLowerCase(); if(!map.has(key)) map.set(key,{...m,label:toTitleCaseV161(label),icon:cleanMenuIconV161(label,m.icon),active:m.active!==false});
  });
  appConfig.menuItems=[...map.values()];
}
function toTitleCaseV161(s){return String(s||'').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bBd\b/g,'BD');}
function cleanMenuIconV161(label,icon){let l=String(label||'').toLowerCase();if(l.includes('home'))return'fas fa-house';if(l.includes('shop'))return'fas fa-store';if(l.includes('reseller'))return'fas fa-handshake';if(l.includes('blog'))return'fas fa-book-open';if(l.includes('about'))return'fas fa-circle-info';if(l.includes('login')||l.includes('register'))return'fas fa-user-circle';return icon&&String(icon).includes('fa-')?icon:'fas fa-link';}

const loadAllBeforeV161 = loadAll;
loadAll = function(){ loadAllBeforeV161(); ensureV161Config(); try{saveAll();}catch(e){} };
const applyConfigBeforeV161 = applyConfig;
applyConfig = function(){
  ensureV161Config();
  applyConfigBeforeV161();
  document.querySelectorAll('#main-header img').forEach(img=>{img.src=WEBSITE_LOGO_V161;img.alt=appConfig.site.name||'SubGallery BD';});
  document.querySelectorAll('.admin-logo-head').forEach(img=>{img.src=FOOTER_ADMIN_LOGO_V161;});
  updateBadges();
};

function adminHeaderHTML(){
  return `<div class="bg-gray-900 text-white p-3 md:px-6 flex justify-between items-center shadow-md sticky top-0 z-50"><button onclick="adminBack()" class="flex items-center"><img src="${attr(FOOTER_ADMIN_LOGO_V161)}" class="admin-logo-head" alt="${attr(appConfig.site?.name||'SubGallery BD')}"></button><div class="flex items-center gap-2"><button onclick="adminBack()" class="text-xs bg-gray-700 px-3 py-2 rounded font-bold">Back</button><button onclick="adminLogout()" class="text-xs bg-red-600 px-3 py-2 rounded font-bold">Logout</button></div></div>`;
}
function updateBadges(){
  let n=(cart||[]).reduce((s,i)=>s+(+i.qty||1),0);
  document.querySelectorAll('.cart-badge').forEach(x=>{x.textContent=n; x.classList.toggle('is-empty',n<1);});
}
function toggleSidebar(){
  document.getElementById('sidebar')?.classList.toggle('side-open');
  document.getElementById('sidebar-overlay')?.classList.toggle('hidden');
  updateSidebarCategories(); updateSidebarMenuV161();
}
function updateSidebarCategories(){
  let h=`<button onclick="goToCategory(-1)" class="sidebar-cat-v161"><span><i class="fas fa-layer-group"></i>All Products</span><i class="fas fa-chevron-right chev"></i></button>`;
  appCategories.forEach((c,i)=>h+=`<button onclick="goToCategory(${i})" class="sidebar-cat-v161"><span><i class="${attr(icon(c))}"></i>${esc(c)}</span><i class="fas fa-chevron-right chev"></i></button>`);
  let box=document.getElementById('sidebar-categories'); if(box)box.innerHTML=h;
}
function updateSidebarMenuV161(){
  ensureV161Config();
  let box=document.getElementById('sidebar-menu'); if(!box)return;
  let h='<div class="menu-v161">';
  appConfig.menuItems.filter(m=>m&&m.active!==false).forEach(m=>{h+=`<button onclick="runMenuItemV161(${+m.id});toggleSidebar()" class="menu-v161-item ${m.login?'login':''}"><i class="${attr(cleanMenuIconV161(m.label,m.icon))}"></i><span>${esc(toTitleCaseV161(m.label||''))}</span></button>`;});
  h+='</div>'; box.innerHTML=h;
}
function runMenuItemV161(id){
  ensureV161Config();let m=appConfig.menuItems.find(x=>+x.id===+id); if(!m)return; let target=String(m.target||'').trim();
  if(m.type==='category'){let idx=appCategories.indexOf(target);goToCategory(idx<0?-1:idx);return;}
  if(m.type==='url' && target){window.open(target,'_blank','noopener,noreferrer');return;}
  if(['home','shop','cart','auth','admin'].includes(target))navigate(target);
  else if(target==='about')renderAboutPageV161();
  else if(target==='reseller')renderResellerPageV161();
  else if(target==='blog')renderInfoPageV161('blog');
  else navigate('home');
}

function footerContactHrefV161(c){
  const type=String(c.type||'').toLowerCase(), val=String(c.value||'').trim();
  if(type==='phone')return'tel:'+val.replace(/\s+/g,'');
  if(type==='whatsapp'){let n=val.replace(/\D/g,'');if(n.startsWith('0'))n='88'+n;if(!n.startsWith('88'))n='88'+n;return'https://wa.me/'+n;}
  if(type==='email')return'mailto:'+val;
  if(type==='telegram')return val.startsWith('http')?val:'https://t.me/'+val.replace(/^@/,'');
  if(type==='address')return'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(val);
  return val.startsWith('http')?val:'#';
}
function footerContactIconV161(type){type=String(type||'').toLowerCase();if(type==='phone')return'fas fa-phone';if(type==='whatsapp')return'fab fa-whatsapp';if(type==='facebook')return'fab fa-facebook-f';if(type==='email')return'fas fa-envelope';if(type==='telegram')return'fab fa-telegram-plane';if(type==='address')return'fas fa-location-dot';return'fas fa-link';}
function footerContactLineV161(c){return `<a class="footer-v161-contact" href="${attr(footerContactHrefV161(c))}" target="${['phone','email'].includes(String(c.type).toLowerCase())?'_self':'_blank'}" rel="noopener noreferrer"><i class="${attr(footerContactIconV161(c.type))}"></i><span><b>${esc(c.label||'Contact')}:</b> ${esc(c.displayText||c.value||'')}</span></a>`;}
function footer(){
  ensureV161Config();
  const contacts=(appConfig.footerInfo.contacts||[]).filter(c=>c&&c.active!==false&&String(c.value||'').trim()).map(footerContactLineV161).join('');
  const policyOrder=['delivery','privacy','terms','return'];
  const policyButtons=policyOrder.filter(k=>appConfig.footerInfo.policies?.[k]?.active!==false).map(k=>`<button onclick="policy('${k}')">${esc((appConfig.footerInfo.policies?.[k]?.title)||({delivery:'Delivery Info',privacy:'Privacy Policy',terms:'Terms & Condition',return:'Order & Refund'}[k]))}</button>`).join('');
  const extraButtons=['about','reseller','blog'].filter(k=>appConfig.footerInfo.extraPages?.[k]?.active!==false).map(k=>`<button onclick="${k==='about'?'renderAboutPageV161()':k==='reseller'?'renderResellerPageV161()':`renderInfoPageV161('${k}')`}">${esc(appConfig.footerInfo.extraPages?.[k]?.title||toTitleCaseV161(k))}</button>`).join('');
  const cats=appCategories.map((c,i)=>`<button onclick="goFooterCategoryV10(${i})">${esc(c)}</button>`).join('');
  const desc=appConfig.site?.description?esc(appConfig.site.description):'Premium digital subscriptions, software keys, VPN, music, cloud, and productivity tools at affordable prices.';
  const payImg=appConfig.footerInfo.paymentImage||'https://i.postimg.cc/Gp4MHcKN/Picsart-26-05-07-23-25-34-719.png';
  const devName=appConfig.footerInfo.developerName||'Meraz Hossen', devLink=appConfig.footerInfo.developerLink||'http://meraz-bio.netlify.app';
  return `<footer class="footer-v161"><div class="footer-v161-wrap"><img onclick="navigate('home')" src="${attr(FOOTER_ADMIN_LOGO_V161)}" class="footer-v161-logo" alt="${attr(appConfig.site?.name||'SubGallery BD')}"><div class="footer-v161-desc">${desc}</div><div class="footer-v161-divider"></div><div class="footer-v161-desktop-grid"><div class="footer-v161-section">${contacts}</div><div class="footer-v161-mobile-two"><div class="footer-v161-links">${extraButtons}${policyButtons}</div><div class="footer-v161-cats">${cats}</div></div></div><img src="${attr(payImg)}" class="footer-v161-pay" alt="Payment Methods"></div><div class="footer-v161-bottom">© 2023 - 2026 <a onclick="navigate('home')" class="footer-v161-highlight">${esc(appConfig.site?.name||'SubGallery BD')}</a>. All rights reserved.<br>Developed By - <a href="${attr(devLink)}" target="_blank" rel="noopener noreferrer" class="footer-v161-highlight">${esc(devName)}</a></div></footer>`;
}
function productBackLikeV161(){let page=app.querySelector('.page-zoom');if(page){page.classList.add('page-zoom-out');setTimeout(()=>navigate(previousView&&previousView!=='about'&&previousView!=='reseller'?previousView:'home'),210);}else navigate('home');}

function updateProduct(){
  let p=viewProd,orig=p.originalPrice?Math.floor(viewPrice*(p.originalPrice/(p.price||viewPrice||1))):0,sug=allProducts.filter(x=>x.cat===p.cat&&x.id!==p.id).slice(0,5),wi=waInfo(),sold=p.stockStatus==='soldout',wa=sold?'#':`https://wa.me/${wi.num}?text=${wi.msg}`;
  let descBlock=`<div class="border rounded-xl p-4 bg-white shadow-sm mb-4 product-desc-panel-v161"><h3 class="font-bold text-gray-800 mb-2 desc-title-v161"><i class="fas fa-align-left text-primary"></i>Description</h3><p class="desc-text text-sm text-gray-600 leading-relaxed">${esc(p.description||'')}</p></div>`;
  let sugHtml=sug.length?`<div class="mt-6 pt-5 border-t"><h3 class="font-bold text-gray-800 mb-4 text-lg md:text-2xl">Suggested Products</h3><div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">${sug.map(productCard).join('')}</div></div>`:'';
  app.innerHTML=`<div class="page-zoom bg-white pb-8 min-h-full md:flex md:items-start md:gap-8 md:p-8"><button onclick="productBack()" class="product-close-btn"><i class="fas fa-times"></i></button><div class="product-photo-box w-full md:w-1/2 shrink-0" onclick="openProductImagePreviewV161('${attr(p.imgUrl)}')"><img src="${attr(p.imgUrl)}" loading="eager" alt="${attr(p.name)}"></div><div class="p-5 md:p-0 md:flex-1 product-detail-col-v161"><div class="flex justify-between items-start gap-3 mb-2 border-b pb-3"><h1 class="text-2xl md:text-4xl font-bold text-gray-800 leading-tight pr-2 flex-1">${esc(p.name)}</h1><div class="shrink-0 mt-1">${stockBadge(p)}</div></div><p class="text-xs md:text-sm text-green-600 font-bold mb-4"><i class="fas fa-bolt"></i> Delivery: 3-5 Mins (Instant)</p><div class="border bg-purple-50 flex justify-between items-center shadow-sm p-3 rounded-xl mb-3"><div><p class="text-[10px] text-gray-500 uppercase font-bold">Total Price</p><div id="prod-price" class="text-2xl font-bold text-primary">৳${viewPrice} ${orig>viewPrice?`<span class="text-xs text-gray-400 line-through">৳${orig}</span>`:''}</div></div><div class="text-right"><p class="text-[10px] text-gray-500 uppercase font-bold">Duration</p><div id="prod-duration" class="font-bold text-gray-700">${esc(viewDuration)}</div></div></div><h3 class="font-bold text-gray-800 flex items-center gap-2 mb-3"><i class="fas fa-box-open text-primary"></i>Select Package</h3><div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">${(p.variants||[{duration:'1 Month',price:p.price}]).map(versionBtn).join('')}</div><div class="flex flex-col gap-2"><div class="flex gap-2"><button ${sold?'disabled':''} onclick="addToCart(true)" class="flex-1 bg-primary text-white font-bold py-2.5 rounded-lg shadow-lg ${sold?'opacity-50 cursor-not-allowed':''}"><i class="fas fa-bolt"></i> Buy Now</button><button ${sold?'disabled':''} onclick="addToCart(false)" class="flex-1 bg-white text-primary border-2 border-primary font-bold py-2.5 rounded-lg ${sold?'opacity-50 cursor-not-allowed':''}"><i class="fas fa-shopping-cart"></i> Add to Cart</button></div><a id="wa-order-link" href="${attr(wa)}" ${sold?'onclick="event.preventDefault();err(&quot;This product is currently sold out.&quot;)"':''} target="_blank" rel="noopener noreferrer" class="w-full bg-[#25D366] text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-lg ${sold?'opacity-50 cursor-not-allowed':''}"><i class="fab fa-whatsapp text-xl"></i> Order Via WhatsApp</a></div><div class="mt-4 border-t pt-4"><div class="bg-primary rounded-xl p-2.5 text-white flex items-center justify-between mb-3"><div class="flex items-center gap-3"><div class="w-9 h-9 bg-white text-primary rounded-full flex items-center justify-center"><i class="fas fa-check"></i></div><div><p class="text-[10px] font-bold text-purple-200">We're Govt. Certified</p><p class="text-xs font-bold">Digital Business Provider</p></div></div><div class="text-right border-l border-white/30 pl-3"><p class="text-xs font-bold">Secure & Verified</p><p class="text-[10px] text-purple-200">Buy with Confidence</p></div></div><div class="grid grid-cols-3 gap-2 mb-4"><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-shield-alt text-green-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Secure Payment</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-bolt text-yellow-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Instant Delivery</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-sync text-blue-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">24/7 Support</span></div></div>${descBlock}${sugHtml}</div></div></div>${footer()}`;
  app.style.overflowY='auto';app.style.scrollBehavior='auto';app.scrollTo(0,0);reveal();setTimeout(updateSupportVisibilityV161,80);
}
function openProductImagePreviewV161(src){if(window.innerWidth<768)return;let old=document.getElementById('img-preview-v161');if(old)old.remove();let d=document.createElement('div');d.id='img-preview-v161';d.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.92);z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;';d.innerHTML=`<button onclick="document.getElementById('img-preview-v161').remove()" style="position:absolute;top:18px;right:18px;width:42px;height:42px;border-radius:999px;background:#fff;border:0;color:#111;font-size:18px"><i class="fas fa-times"></i></button><img src="${attr(src)}" style="max-width:96%;max-height:92%;object-fit:contain;border-radius:18px;background:#fff">`;document.getElementById('app-wrapper').appendChild(d);}

const setupLayoutBeforeV161=setupLayout;
setupLayout=function(v){setupLayoutBeforeV161(v);let help=document.getElementById('help-widget-container');if(help){help.classList.toggle('hide-in-admin',v==='admin');help.classList.toggle('support-hidden-by-profile',v==='auth');}setTimeout(updateSupportVisibilityV161,60);};
function updateSupportVisibilityV161(){let help=document.getElementById('help-widget-container');if(!help)return;let footerEl=app.querySelector('footer');let mobile=window.innerWidth<768;help.classList.toggle('hide-in-admin',currentView==='admin');help.classList.toggle('support-hidden-by-profile',mobile&&currentView==='auth');if(!mobile||!footerEl){help.classList.remove('support-hidden-by-footer');return;}let ar=app.getBoundingClientRect(),fr=footerEl.getBoundingClientRect();help.classList.toggle('support-hidden-by-footer',fr.top < ar.bottom-30);}
app.addEventListener('scroll',()=>{try{updateSupportVisibilityV161();}catch(e){}},{passive:true});
window.addEventListener('resize',()=>{try{updateSupportVisibilityV161();}catch(e){}},{passive:true});

function renderAuth(){
  clearInterval(slideTimer);
  if(isAdminLoggedIn){navigate('admin');return;}
  if(isLoggedIn&&currentUser){
    let local=safe('userpanel_myLocalOrders',[]),all=[...adminOrders,...local],seen=new Set(),os=all.filter(o=>{let ok=o.phone===currentUser.phone||o.email===currentUser.email||o.userPhone===currentUser.phone||o.userEmail===currentUser.email;if(!ok||seen.has(o.id))return false;seen.add(o.id);return true});
    let oh=os.length?os.map(o=>`<div class="border rounded-xl p-3 mb-2 bg-white shadow-sm"><div class="flex justify-between border-b pb-2 mb-2"><b class="text-xs md:text-sm text-gray-800">Order #${esc(o.id)}</b><span class="text-[10px] font-bold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">${esc(o.status)}</span></div><div class="flex justify-between text-xs text-gray-600"><span>Date: ${esc(o.date)}</span><b class="text-primary text-sm md:text-base">৳${+o.total||0}</b></div></div>`).join(''):'<div class="text-center text-gray-400 py-5 bg-gray-50 rounded-xl border border-dashed text-xs">No orders found yet.</div>';
    setApp(`<div class="bg-gray-50 min-h-full flex flex-col md:items-center"><div class="w-full md:max-w-3xl"><div class="bg-primary pt-7 pb-10 px-5 text-white text-center md:rounded-b-[2rem] rounded-b-[1.5rem] shadow-md relative"><button onclick="navigate('home')" class="absolute top-4 left-4 text-white/80"><i class="fas fa-arrow-left"></i></button><button onclick="logout()" class="absolute top-4 right-4 bg-white/15 text-white px-4 py-2 rounded-full text-xs font-bold border border-white/20">Logout</button><div class="w-16 h-16 md:w-20 md:h-20 bg-white text-primary rounded-full flex items-center justify-center text-3xl md:text-4xl mx-auto mb-2 shadow-xl"><i class="fas fa-user-circle"></i></div><h2 class="text-xl md:text-2xl font-bold">${esc(currentUser.name)}</h2><p class="text-xs md:text-sm text-purple-200 mt-1">${esc(currentUser.phone)} | ${esc(currentUser.email)}</p></div><div class="p-4 md:p-5 space-y-4 -mt-7 relative z-10"><div class="bg-white rounded-2xl shadow-lg border p-4 md:p-5"><h3 class="font-bold text-gray-800 mb-3 border-b pb-2 text-sm md:text-base"><i class="fas fa-truck text-primary mr-2"></i>Order History & Tracking</h3><div class="max-h-[260px] overflow-y-auto no-scrollbar">${oh}</div></div></div></div></div>`);
    setTimeout(updateSupportVisibilityV161,80);return;
  }
  let log=authMode==='login';
  setApp(`<div class="page-zoom bg-gray-50 min-h-full flex flex-col items-center justify-center px-4 py-4"><div class="w-full max-w-md bg-white rounded-3xl shadow-xl p-5 md:p-7 relative"><button onclick="navigate('home')" class="page-close-v161"><i class="fas fa-times"></i></button><div class="w-14 h-14 md:w-16 md:h-16 bg-purple-100 text-primary rounded-2xl flex items-center justify-center text-3xl mx-auto mt-4 mb-3"><i class="${log?'fas fa-fingerprint':'fas fa-magic'}"></i></div><h2 class="text-xl md:text-2xl font-bold text-gray-800 text-center mb-1">${log?'Welcome Back':'Create Account'}</h2><p class="auth-helper-v15">${log?'Login with your email or phone number to track orders, save delivery details, and manage your account easily.':'Create your account with your name, WhatsApp number, email, and password. After signup, you can login anytime to track your orders.'}</p><div class="flex w-full bg-gray-50 rounded-lg p-1 mb-5 border"><button onclick="switchAuthMode('login')" class="flex-1 py-2 text-xs rounded-md ${log?'bg-white shadow-sm font-bold text-gray-800':'text-gray-500'}">Login</button><button onclick="switchAuthMode('register')" class="flex-1 py-2 text-xs rounded-md ${!log?'bg-white shadow-sm font-bold text-gray-800':'text-gray-500'}">Sign Up</button></div>${log?`<input id="log-identifier" placeholder="Email or Phone Number" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="log-pass" type="password" placeholder="Password" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-4"><button onclick="processLogin()" class="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-lg"><i class="fas fa-right-to-bracket"></i> Login</button><div class="text-center"><button onclick="openForgotModalV15()" class="forgot-link-v15">Forgot password?</button></div><p class="text-center text-xs text-gray-500 mt-4">Don't have an account? <button onclick="switchAuthMode('register')" class="text-primary font-bold">Sign Up Now</button></p>`:`<input id="reg-name" placeholder="Full Name" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="reg-phone" placeholder="WhatsApp Number" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="reg-email" type="email" placeholder="Email Address" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="reg-pass" type="password" placeholder="Create Password" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-4"><button onclick="processRegister()" class="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-lg"><i class="fas fa-magic"></i> Complete Sign Up</button><p class="text-center text-xs text-gray-500 mt-5">Already have an account? <button onclick="switchAuthMode('login')" class="text-primary font-bold">Login Here</button></p>`}</div></div>`);
  setTimeout(updateSupportVisibilityV161,80);
}

/* ================= V16.2 TARGETED FIX PATCH ================= */
(function(){
  const css = `
    /* 1) Header website logo/admin logo truly smaller. Footer logo unchanged. */
    #main-header button[aria-label="Home"] img,
    #main-header img[alt="SubGallery BD"]{
      height:42px!important;
      max-height:42px!important;
      width:auto!important;
      object-fit:contain!important;
      display:block!important;
    }
    #main-header>.flex{
      min-height:54px!important;
      padding-top:5px!important;
      padding-bottom:5px!important;
      align-items:center!important;
    }
    @media(min-width:768px){
      #main-header button[aria-label="Home"] img,
      #main-header img[alt="SubGallery BD"]{
        height:46px!important;
        max-height:46px!important;
      }
      #main-header>.flex{
        min-height:62px!important;
        padding-top:7px!important;
        padding-bottom:7px!important;
      }
    }
    .admin-logo-head{
      height:36px!important;
      max-height:36px!important;
      width:auto!important;
      object-fit:contain!important;
      display:block!important;
    }
    @media(min-width:768px){
      .admin-logo-head{height:40px!important;max-height:40px!important;}
    }

    /* 2) Mobile footer contact divider restored. Desktop footer not affected. */
    @media(max-width:767px){
      .footer-v161 .footer-v161-section{
        border-bottom:1px solid rgba(255,255,255,.12)!important;
        padding-bottom:.85rem!important;
        margin-bottom:.9rem!important;
      }
      .footer-v161 .footer-v161-mobile-two{
        display:grid!important;
        grid-template-columns:1fr 1fr!important;
        gap:1.05rem!important;
        align-items:start!important;
      }
    }
    @media(min-width:768px){
      .footer-v161 .footer-v161-section{
        border-bottom:0!important;
        padding-bottom:0!important;
        margin-bottom:0!important;
      }
    }

    /* 3) Remove close button only from reseller page */
    .reseller-v161 .page-close-v161{display:none!important;}

    /* 4) Make policy/info pages button behavior feel clickable */
    .footer-v161-links button,
    .footer-v161-cats button{
      cursor:pointer!important;
      pointer-events:auto!important;
    }
  `;
  const st=document.createElement('style');
  st.textContent=css;
  document.head.appendChild(st);
})();

const WEBSITE_LOGO_V162='https://i.postimg.cc/ZqsVzjBp/Picsart-26-05-08-01-35-20-373.png';
const FOOTER_ADMIN_LOGO_V162='https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';

function applyV162Logos(){
  try{
    if(window.appConfig){
      appConfig.site=appConfig.site||{};
      appConfig.site.logo=WEBSITE_LOGO_V162;
      appConfig.site.footerLogo=FOOTER_ADMIN_LOGO_V162;
    }
    document.querySelectorAll('#main-header button[aria-label="Home"] img,#main-header img[alt="SubGallery BD"]').forEach(img=>{
      img.src=WEBSITE_LOGO_V162;
      img.removeAttribute('srcset');
    });
    document.querySelectorAll('.admin-logo-head').forEach(img=>{
      img.src=FOOTER_ADMIN_LOGO_V162;
      img.removeAttribute('srcset');
    });
  }catch(e){console.warn('Logo patch skipped:',e);}
}
applyV162Logos();
document.addEventListener('DOMContentLoaded',applyV162Logos);
setTimeout(applyV162Logos,250);

/* Robust policy page renderer: fixes Delivery/Privacy/Terms/Order buttons */
function policy(type){
  try{
    if(typeof ensureV161Config==='function') ensureV161Config();
  }catch(e){}
  const defaults={
    delivery:['Delivery Info','Digital products are delivered after payment verification.'],
    privacy:['Privacy Policy','Your personal information is used only for order processing.'],
    terms:['Terms & Condition','Please follow product rules to keep warranty active.'],
    return:['Order & Refund','Digital products are usually non-refundable after delivery.']
  };
  const p=(window.appConfig&&appConfig.footerInfo&&appConfig.footerInfo.policies&&appConfig.footerInfo.policies[type])||{};
  const title=(p.title||defaults[type]?.[0]||'Information');
  const body=(p.body||defaults[type]?.[1]||'');
  previousView=currentView;
  currentView='policy';
  if(typeof setupLayout==='function') setupLayout('policy');
  const escFn=(typeof esc==='function')?esc:(v)=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  app.innerHTML=`<div class="page-zoom bg-white min-h-full p-6 md:p-12 pb-20 flex flex-col md:items-center relative">
    <button onclick="productBackLikeV161()" class="page-close-v161"><i class="fas fa-times"></i></button>
    <div class="w-full max-w-3xl mt-10">
      <h1 class="text-2xl md:text-4xl font-bold text-gray-800 mb-6 border-b pb-4">${escFn(title)}</h1>
      <div class="text-sm md:text-lg text-gray-600 leading-relaxed bg-gray-50 p-6 rounded-xl border whitespace-pre-wrap">${escFn(body)}</div>
    </div>
  </div>${typeof footer==='function'?footer():''}`;
  if(app&&app.scrollTo) app.scrollTo(0,0);
  if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80);
  return false;
}

/* Reseller page without the top-right close button */
function renderResellerPageV161(){
  previousView=currentView;
  currentView='reseller';
  if(typeof setupLayout==='function') setupLayout('reseller');
  app.innerHTML=`<div class="page-zoom reseller-v161">
    <div class="reseller-hero-v161"><h1>Reseller Program<br>Welcome!</h1><p>Discount Price Product Buy, Own's Customer's and people</p></div>
    <div class="reseller-shell-v161">
      <div class="reseller-card-v161">
        <div class="reseller-progress-head-v161"><div><i class="fas fa-rocket"></i><span>Your</span></div><div style="color:var(--primary);font-weight:900"><i class="fas fa-bolt" style="width:auto;height:auto;background:transparent;margin:0;color:var(--primary)"></i> 0%</div></div>
        <div class="reseller-progress-bar-v161"><span></span></div>
        <div class="flex justify-between text-xs font-bold text-gray-500 mb-3"><span>Purchase: <b class="text-gray-800">0</b></span><span>1,000</span></div>
        <div class="reseller-note-v161"><i class="fas fa-circle-info mr-2"></i>1,000 Purchase when Application Add will be</div>
      </div>
      <div class="reseller-features-v161">
        <div class="reseller-feature-v161" style="background:#fbf7ff"><i class="fas fa-percent"></i><h3>Discount</h3><p>Best Price</p></div>
        <div class="reseller-feature-v161" style="background:#f1fff8"><i class="fas fa-arrow-trend-up"></i><h3>More</h3><p>No limit</p></div>
        <div class="reseller-feature-v161" style="background:#f2f8ff"><i class="fas fa-gift"></i><h3>Support</h3><p>Quick Delivery</p></div>
      </div>
      <div class="reseller-card-v161">
        <div class="reseller-section-title-v161"><i class="fas fa-rocket"></i> how it works ?</div>
        ${[['fas fa-bag-shopping','Buy Products','1000 Taka minimum product purchase'],['fas fa-paper-plane','Application','Reseller Application submit enter'],['fas fa-clock','Get Approved','Auto-Approve Reseller go'],['fas fa-dollar-sign','Discount Price','']].map(s=>`<div class="reseller-step-v161"><div class="ico"><i class="${s[0]}"></i></div><div><h4>${s[1]}</h4><p>${s[2]}</p></div></div>`).join('')}
      </div>
      <div class="reseller-card-v161">
        <div class="reseller-section-title-v161"><i class="fas fa-shield-halved"></i> Terms & Conditions</div>
        ${['Minimum purchase of 1000 Taka required','Monthly minimum of 10,000 - 30,000 Taka purchase required','Monthly target or discount','When Reseller to be in'].map((t,i)=>`<div class="reseller-term-v161"><span class="num">${i+1}</span><span>${t}</span></div>`).join('')}
      </div>
      <div class="reseller-card-v161" style="border-top:4px solid var(--primary)">
        <div class="reseller-section-title-v161"><i class="fas fa-paper-plane"></i> Reseller Application Submit enter</div>
        <label class="text-xs font-black text-gray-500 tracking-widest">YOUR MESSAGE (OPTIONAL)</label>
        <textarea id="reseller-msg-v161" class="reseller-textarea-v161" placeholder="Tell us why you want to become a reseller..."></textarea>
        <button onclick="sendResellerV161()" class="reseller-submit-v161"><i class="fas fa-crown mr-2"></i>Reseller Application Submit enter</button>
        <p class="text-[10px] text-center text-gray-400 mt-4">By submitting, you agree to our Terms & Conditions</p>
      </div>
    </div>
  </div>${typeof footer==='function'?footer():''}`;
  if(app&&app.scrollTo) app.scrollTo(0,0);
  if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80);
}

/* ================= V17 FINAL TARGETED PATCH ================= */
(function(){
  const css = `
    /* Admin product package row: Name | Price | Delete in one clean line */
    .admin-panel .pack-row{
      display:grid!important;
      grid-template-columns:minmax(0,1fr) minmax(0,1fr) 42px!important;
      gap:8px!important;
      align-items:center!important;
      width:100%!important;
      padding:8px!important;
      overflow:visible!important;
      box-sizing:border-box!important;
      border-radius:12px!important;
    }
    .admin-panel .pack-row input{
      height:38px!important;
      min-width:0!important;
      width:100%!important;
      font-size:12.5px!important;
      line-height:1!important;
      padding:0 10px!important;
      box-sizing:border-box!important;
      border:1px solid #e5e7eb!important;
      border-radius:10px!important;
      background:#fff!important;
    }
    .admin-panel .pack-row .price-field-wrap{
      position:relative!important;
      width:100%!important;
      min-width:0!important;
      display:block!important;
    }
    .admin-panel .pack-row .price-field-wrap span{
      position:absolute!important;
      left:10px!important;
      top:50%!important;
      transform:translateY(-50%)!important;
      font-size:12px!important;
      font-weight:800!important;
      color:#64748b!important;
      pointer-events:none!important;
    }
    .admin-panel .pack-row .price-field-wrap input{
      padding-left:27px!important;
      text-align:left!important;
    }
    .admin-panel .pack-row .remove-package-btn{
      width:38px!important;
      height:38px!important;
      min-width:38px!important;
      max-width:38px!important;
      padding:0!important;
      margin:0!important;
      display:flex!important;
      align-items:center!important;
      justify-content:center!important;
      border-radius:10px!important;
      justify-self:end!important;
      box-sizing:border-box!important;
    }
    @media(max-width:390px){
      .admin-panel .pack-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 38px!important;gap:6px!important;padding:7px!important;}
      .admin-panel .pack-row input{height:36px!important;font-size:12px!important;padding-left:8px!important;padding-right:8px!important;}
      .admin-panel .pack-row .price-field-wrap input{padding-left:24px!important;}
      .admin-panel .pack-row .remove-package-btn{width:36px!important;height:36px!important;min-width:36px!important;max-width:36px!important;}
    }
    /* Sidebar tab underline: both category and menu get the same active line */
    #tab-btn-cat,#tab-btn-menu{border-bottom-width:2px!important;}
    /* Menu/category list icons cleaner */
    #sidebar-menu .menu-v14-item i,#sidebar-categories button i:first-child{font-size:19px!important;text-align:center!important;}
    /* Footer info v17 combined page */
    .footer-v17-section-title{font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:.5px;color:#111827;margin:12px 0 10px;display:flex;align-items:center;gap:8px;border-bottom:1px solid #eef2f7;padding-bottom:8px;}
    .footer-v17-grid{display:grid;grid-template-columns:1fr;gap:12px;}
    @media(min-width:768px){.footer-v17-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
  `;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

const WEBSITE_LOGO_V17='https://i.postimg.cc/ZqsVzjBp/Picsart-26-05-08-01-35-20-373.png';
const FOOTER_ADMIN_LOGO_V17='https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
function escV17(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function attrV17(v){return escV17(v);}
function ensureV17Config(){
  try{ if(typeof ensureV161Config==='function') ensureV161Config(); else if(typeof ensureV15Config==='function') ensureV15Config(); else if(typeof ensureV10Config==='function') ensureV10Config(); }catch(e){}
  appConfig.site=appConfig.site||{};
  appConfig.site.logo=WEBSITE_LOGO_V17;
  appConfig.site.footerLogo=FOOTER_ADMIN_LOGO_V17;
  appConfig.admins=Array.isArray(appConfig.admins)?appConfig.admins:[];
  if(!appConfig.admins.length){appConfig.admins=[{id:Date.now()+11,email:appConfig.adminEmail||'',password:appConfig.adminPassword||'',active:true,isEditing:false}];}
  if(!appConfig.adminEmail && appConfig.admins[0]) appConfig.adminEmail=appConfig.admins[0].email;
  if(!appConfig.adminPassword && appConfig.admins[0]) appConfig.adminPassword=appConfig.admins[0].password;
}
function applyV17Logos(){
  ensureV17Config();
  document.querySelectorAll('#main-header button[aria-label="Home"] img,#main-header img[alt="SubGallery BD"]').forEach(img=>{img.src=WEBSITE_LOGO_V17;img.removeAttribute('srcset');});
  document.querySelectorAll('.admin-logo-head').forEach(img=>{img.src=FOOTER_ADMIN_LOGO_V17;img.removeAttribute('srcset');});
}
const saveAllBeforeV17=saveAll;
saveAll=function(){ensureV17Config();saveAllBeforeV17();};
document.addEventListener('DOMContentLoaded',()=>setTimeout(applyV17Logos,80));
setTimeout(applyV17Logos,120);

/* Admin login/control with add/edit/delete admin support */
function adminRowV17(a){
  if(a.isEditing){return `<div class="admin-payment-card border-primary bg-purple-50">
    <input id="adm-email-${+a.id}" value="${attrV17(a.email)}" class="border p-2.5 rounded w-full mb-3" placeholder="Admin Email">
    <input id="adm-pass-${+a.id}" value="${attrV17(a.password)}" class="border p-2.5 rounded w-full mb-3" placeholder="Admin Password">
    <button onclick="saveAdminV17(${+a.id})" class="admin-add-btn w-full">Save Admin</button>
  </div>`;}
  return `<div class="admin-payment-card"><div class="admin-payment-top"><div class="admin-payment-name"><i class="fas fa-user-shield text-red-500 mr-2"></i>Admin User</div><button onclick="toggleAdminV17(${+a.id})" class="admin-active-btn ${a.active!==false?'on':'off'}">${a.active!==false?'ACTIVE':'INACTIVE'}</button></div><div class="admin-actions-text"><button onclick="editAdminV17(${+a.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteAdminV17(${+a.id})" class="admin-text-btn delete">Delete</button></div></div>`;
}
function addAdminV17(){ensureV17Config();appConfig.admins.push({id:Date.now(),email:'',password:'',active:true,isEditing:true});if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}
function editAdminV17(id){ensureV17Config();let a=appConfig.admins.find(x=>+x.id===+id);if(a){a.isEditing=true;if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}}
function saveAdminV17(id){ensureV17Config();let a=appConfig.admins.find(x=>+x.id===+id);if(!a)return;let e=document.getElementById('adm-email-'+id).value.trim(),p=document.getElementById('adm-pass-'+id).value.trim();if(!e||!p)return (typeof err==='function'?err('Admin email and password required.'):alert('Admin email and password required.'));a.email=e;a.password=p;a.isEditing=false;if(appConfig.admins[0]){appConfig.adminEmail=appConfig.admins[0].email;appConfig.adminPassword=appConfig.admins[0].password;}saveAll();if(typeof toast==='function')toast('Admin saved');if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}
function toggleAdminV17(id){ensureV17Config();let a=appConfig.admins.find(x=>+x.id===+id);if(a){a.active=!a.active;saveAll();if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}}
function deleteAdminV17(id){ensureV17Config();if(appConfig.admins.length<=1)return (typeof err==='function'?err('At least one admin is required.'):alert('At least one admin is required.'));if(confirm('Delete this admin?')){appConfig.admins=appConfig.admins.filter(x=>+x.id!==+id);if(appConfig.admins[0]){appConfig.adminEmail=appConfig.admins[0].email;appConfig.adminPassword=appConfig.admins[0].password;}saveAll();if(typeof toast==='function')toast('Admin deleted');if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}}
function processLogin(){let id=document.getElementById('log-identifier')?.value.trim()||'',pw=document.getElementById('log-pass')?.value.trim()||'';if(!id)return (typeof err==='function'?err('Please enter email/phone and password.'):alert('Please enter email/phone and password.'));ensureV17Config();if((appConfig.admins||[]).some(a=>a.active!==false&&a.email===id&&a.password===pw)){isAdminLoggedIn=true;isLoggedIn=false;currentUser=null;localStorage.removeItem('userpanel_sg_user');localStorage.setItem('userpanel_sg_admin_until',String(Date.now()+30*24*60*60*1000));if(typeof toast==='function')toast('Login successful');navigate('admin');return;}let u=appCustomers.find(c=>(c.email===id||c.phone===id)&&c.password===pw);if(u){isLoggedIn=true;currentUser=u;localStorage.setItem('userpanel_sg_user',JSON.stringify(u));if(typeof toast==='function')toast('Logged in successfully');renderAuth();}else (typeof err==='function'?err('Incorrect email/phone or password.'):alert('Incorrect email/phone or password.'));}

/* ================= V17 FINAL CORRECTIVE PATCH - USER REQUEST ================= */
(function(){
  const css = `
    /* Product package row final: Name | Price | Delete in one clean line */
    .product-form-v13 .pkg-row,
    .admin-panel .pkg-row{
      display:grid!important;
      grid-template-columns:minmax(0,1fr) minmax(0,1fr) 42px!important;
      gap:8px!important;
      align-items:center!important;
      width:100%!important;
      padding:8px!important;
      box-sizing:border-box!important;
      overflow:visible!important;
      background:#fff!important;
    }
    .product-form-v13 .pkg-row > input,
    .admin-panel .pkg-row > input{
      width:100%!important;
      min-width:0!important;
      height:42px!important;
      box-sizing:border-box!important;
      padding:0 10px!important;
      font-size:13px!important;
      line-height:1!important;
    }
    .product-form-v13 .pkg-row .price-wrap,
    .admin-panel .pkg-row .price-wrap{
      width:100%!important;
      min-width:0!important;
      height:42px!important;
      position:relative!important;
      display:block!important;
      box-sizing:border-box!important;
    }
    .product-form-v13 .pkg-row .price-wrap span,
    .admin-panel .pkg-row .price-wrap span{
      position:absolute!important;
      left:10px!important;
      top:50%!important;
      transform:translateY(-50%)!important;
      z-index:2!important;
      color:#64748b!important;
      font-weight:800!important;
      pointer-events:none!important;
      font-size:13px!important;
    }
    .product-form-v13 .pkg-row .price-wrap input,
    .admin-panel .pkg-row .price-wrap input{
      width:100%!important;
      min-width:0!important;
      height:42px!important;
      box-sizing:border-box!important;
      padding:0 10px 0 28px!important;
      font-size:13px!important;
      line-height:1!important;
      text-align:left!important;
    }
    .product-form-v13 .pkg-row .remove-package-btn,
    .admin-panel .pkg-row .remove-package-btn{
      width:42px!important;
      height:42px!important;
      min-width:42px!important;
      max-width:42px!important;
      display:flex!important;
      align-items:center!important;
      justify-content:center!important;
      position:static!important;
      margin:0!important;
      padding:0!important;
      box-sizing:border-box!important;
      border-radius:10px!important;
    }
    @media(max-width:390px){
      .product-form-v13 .pkg-row,.admin-panel .pkg-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 38px!important;gap:6px!important;padding:7px!important;}
      .product-form-v13 .pkg-row > input,.admin-panel .pkg-row > input,
      .product-form-v13 .pkg-row .price-wrap,.admin-panel .pkg-row .price-wrap,
      .product-form-v13 .pkg-row .price-wrap input,.admin-panel .pkg-row .price-wrap input{height:38px!important;font-size:12px!important;}
      .product-form-v13 .pkg-row .remove-package-btn,.admin-panel .pkg-row .remove-package-btn{width:38px!important;height:38px!important;min-width:38px!important;max-width:38px!important;}
    }

    /* Sidebar tab underline final: both Category and Menu show the same active line */
    #tab-btn-cat,#tab-btn-menu{border-bottom-width:2px!important;border-bottom-style:solid!important;}
    #tab-btn-cat.border-primary,#tab-btn-menu.border-primary{border-bottom-color:var(--primary)!important;color:var(--primary)!important;}
    #tab-btn-cat.border-transparent,#tab-btn-menu.border-transparent{border-bottom-color:transparent!important;}
  `;
  const st=document.createElement('style');
  st.textContent=css;
  document.head.appendChild(st);
})();

/* Final logo cleanup and config lock */
const WEBSITE_LOGO_FINAL='https://i.postimg.cc/ZqsVzjBp/Picsart-26-05-08-01-35-20-373.png';
const FOOTER_ADMIN_LOGO_FINAL='https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
function finalLogoSetup(){
  try{
    appConfig.site=appConfig.site||{};
    appConfig.site.logo=WEBSITE_LOGO_FINAL;
    appConfig.site.footerLogo=FOOTER_ADMIN_LOGO_FINAL;
  }catch(e){}
  try{
    document.querySelectorAll('#main-header img').forEach(img=>{img.src=WEBSITE_LOGO_FINAL;img.removeAttribute('srcset');});
    document.querySelectorAll('.admin-logo-head,.footer-v14-logo,.footer-v10-logo').forEach(img=>{
      if(img.closest('footer') || img.classList.contains('admin-logo-head')) img.src=FOOTER_ADMIN_LOGO_FINAL;
    });
  }catch(e){}
}
const saveAll_before_final = saveAll;
saveAll=function(){finalLogoSetup();saveAll_before_final();};
setTimeout(finalLogoSetup,50);
setTimeout(finalLogoSetup,500);

/* Product form final override: clean package row markup */
function productFormHTML(){
  let v=formVariants.map((x,i)=>`<div class="pkg-row mb-3 rounded border border-gray-200 shadow-sm"><input id="v-dur-${i}" value="${attr(x.duration||'')}" placeholder="Enter Package Name" class="border border-gray-200 rounded-lg outline-none font-bold text-gray-700 bg-white"><div class="price-wrap"><span>৳</span><input type="number" id="v-pri-${i}" value="${attr(x.price||'')}" placeholder="Enter Price" class="border border-gray-200 rounded-lg outline-none font-bold text-primary bg-white"></div><button type="button" onclick="removeVariant(${i})" class="remove-package-btn bg-red-50 text-red-500 border border-red-100 hover:bg-red-100"><i class="fas fa-times"></i></button></div>`).join('');
  let opts=appCategories.map(c=>`<option value="${attr(c)}">${esc(c)}</option>`).join('');
  let stock='stock'; if(editProductId!==null){let p=allProducts.find(x=>x.id===editProductId);stock=p?.stockStatus||'stock'}
  return `<div class="product-form-v13 bg-white p-5 rounded-2xl shadow-lg border max-w-3xl mx-auto"><div class="flex justify-between items-center mb-5 border-b pb-4"><h2 class="text-lg md:text-xl font-bold text-gray-800"><i class="fas fa-edit text-primary mr-2"></i>${editProductId?'Edit Product':'Add New Product'}</h2><button onclick="switchAdminTab('products')" class="text-gray-400 hover:text-red-500 w-8 h-8 rounded-full bg-gray-50"><i class="fas fa-times text-lg"></i></button></div><div class="space-y-4"><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><div class="md:col-span-2"><label class="text-xs font-bold text-gray-600 mb-1 block uppercase">Product Name</label><input id="frm-name" class="w-full bg-gray-50 border p-3.5 text-sm rounded-xl outline-none focus:border-primary" placeholder="Enter Name"></div><div class="md:col-span-2"><label class="text-xs font-bold text-gray-600 mb-1 block uppercase">Photo URL</label><input id="frm-img" class="w-full bg-gray-50 border p-3.5 text-sm rounded-xl outline-none focus:border-primary" placeholder="Enter Photo Link"></div><div><label class="text-xs font-bold text-gray-600 mb-1 block uppercase">Category</label><select id="frm-cat" class="w-full bg-gray-50 border p-3.5 text-sm rounded-xl outline-none focus:border-primary font-medium"><option value="" disabled>Select Category</option>${opts}</select></div><div><label class="text-xs font-bold text-gray-600 mb-1 block uppercase">Product Status</label><select id="frm-stock" class="w-full bg-gray-50 border p-3.5 text-sm rounded-xl outline-none focus:border-primary font-medium"><option value="stock" ${stock==='stock'?'selected':''}>In Stock</option><option value="soldout" ${stock==='soldout'?'selected':''}>Sold Out</option></select></div><div class="flex gap-3 md:col-span-2"><div class="flex-1"><label class="text-xs font-bold text-gray-600 mb-1 block uppercase">Original Price</label><input type="number" id="frm-orig" class="w-full bg-gray-50 border p-3.5 text-sm rounded-xl outline-none focus:border-primary" placeholder="Enter Original Price"></div><div class="flex-1"><label class="text-xs font-bold text-gray-600 mb-1 block uppercase">Sale Price</label><input type="number" id="frm-price" class="w-full bg-gray-50 border p-3.5 text-sm rounded-xl outline-none focus:border-primary" placeholder="Enter Sale Price"></div></div></div><div><label class="text-xs font-bold text-gray-600 mb-1 block uppercase">Description</label><textarea id="frm-desc" rows="4" class="w-full bg-gray-50 border p-4 text-sm rounded-xl outline-none focus:border-primary leading-relaxed" placeholder="Enter Description"></textarea></div><div class="bg-gray-50 p-4 rounded-xl border shadow-inner overflow-hidden"><div class="flex justify-between items-center mb-4 border-b pb-2 gap-3"><span class="text-sm font-bold text-gray-700 uppercase"><i class="fas fa-tags text-primary mr-2"></i>Product Packages</span><button onclick="addVariant()" class="text-white bg-primary px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm shrink-0"><i class="fas fa-plus mr-1"></i> Add Package</button></div><div class="max-h-80 overflow-y-auto pr-1 no-scrollbar space-y-1">${v}</div></div><button onclick="saveProduct()" class="w-full bg-primary text-white font-bold py-4 rounded-xl text-base shadow-xl"><i class="fas fa-save mr-2"></i> Save Changes</button></div></div>`;
}

/* Admin login/control final: add + edit + delete visible */
function ensureAdminsFinal(){
  appConfig.admins=Array.isArray(appConfig.admins)?appConfig.admins:[];
  if(!appConfig.admins.length){appConfig.admins=[{id:Date.now()+21,email:appConfig.adminEmail||'',password:appConfig.adminPassword||'',active:true,isEditing:false}];}
  if(appConfig.admins[0]){appConfig.adminEmail=appConfig.admins[0].email;appConfig.adminPassword=appConfig.admins[0].password;}
}
function adminRowFinal(a){
  if(a.isEditing){return `<div class="admin-payment-card border-primary bg-purple-50"><input id="adm-email-${+a.id}" value="${attrV17(a.email)}" class="border p-2.5 rounded w-full mb-3" placeholder="Admin Email"><input id="adm-pass-${+a.id}" value="${attrV17(a.password)}" class="border p-2.5 rounded w-full mb-3" placeholder="Admin Password"><button onclick="saveAdminFinal(${+a.id})" class="admin-add-btn w-full">Save Admin</button></div>`;}
  return `<div class="admin-payment-card"><div class="admin-payment-top"><div class="admin-payment-name"><i class="fas fa-user-shield text-red-500 mr-2"></i>Admin User</div><button onclick="toggleAdminFinal(${+a.id})" class="admin-active-btn ${a.active!==false?'on':'off'}">${a.active!==false?'ACTIVE':'INACTIVE'}</button></div><div class="admin-actions-text"><button onclick="editAdminFinal(${+a.id})" class="admin-text-btn edit">Edit</button><button onclick="deleteAdminFinal(${+a.id})" class="admin-text-btn delete">Delete</button></div></div>`;
}
function securityHTML(){ensureAdminsFinal();let rows=appConfig.admins.map(adminRowFinal).join('');return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addAdminFinal()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Admin</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${rows}</div></div>`;}
function addAdminFinal(){ensureAdminsFinal();appConfig.admins.push({id:Date.now(),email:'',password:'',active:true,isEditing:true});renderAdminKeepV10?renderAdminKeepV10():renderAdmin();}
function editAdminFinal(id){ensureAdminsFinal();let a=appConfig.admins.find(x=>+x.id===+id);if(a){a.isEditing=true;renderAdminKeepV10?renderAdminKeepV10():renderAdmin();}}
function saveAdminFinal(id){ensureAdminsFinal();let a=appConfig.admins.find(x=>+x.id===+id);if(!a)return;let e=document.getElementById('adm-email-'+id).value.trim(),p=document.getElementById('adm-pass-'+id).value.trim();if(!e||!p)return err?err('Admin email and password required.'):alert('Admin email and password required.');a.email=e;a.password=p;a.isEditing=false;if(appConfig.admins[0]){appConfig.adminEmail=appConfig.admins[0].email;appConfig.adminPassword=appConfig.admins[0].password;}saveAll();toast&&toast('Admin saved');renderAdminKeepV10?renderAdminKeepV10():renderAdmin();}
function toggleAdminFinal(id){ensureAdminsFinal();let a=appConfig.admins.find(x=>+x.id===+id);if(a){a.active=!a.active;saveAll();renderAdminKeepV10?renderAdminKeepV10():renderAdmin();}}
function deleteAdminFinal(id){ensureAdminsFinal();if(appConfig.admins.length<=1)return err?err('At least one admin is required.'):alert('At least one admin is required.');if(confirm('Delete this admin?')){appConfig.admins=appConfig.admins.filter(x=>+x.id!==+id);if(appConfig.admins[0]){appConfig.adminEmail=appConfig.admins[0].email;appConfig.adminPassword=appConfig.admins[0].password;}saveAll();toast&&toast('Admin deleted');renderAdminKeepV10?renderAdminKeepV10():renderAdmin();}}

/* Footer Info final: no duplicate internal 3 buttons, direct linked controls */
function footerInfoHTML(){
  ensureV17Config&&ensureV17Config();
  const contacts=(appConfig.footerInfo?.contacts||[]).map(c=> typeof footerContactRowV15==='function'?footerContactRowV15(c):`<div class="footer-editor-card">${escV17(c.label||'Contact')}</div>`).join('');
  const policies=Object.entries(appConfig.footerInfo?.policies||{}).map(([k,p])=> typeof footerPolicyRowV15==='function'?footerPolicyRowV15(k,p,'policy'):`<div class="footer-editor-card">${escV17(p.title||k)}</div>`).join('');
  const extras=Object.entries(appConfig.footerInfo?.extraPages||{}).map(([k,p])=> typeof footerPolicyRowV15==='function'?footerPolicyRowV15(k,p,'extra'):`<div class="footer-editor-card">${escV17(p.title||k)}</div>`).join('');
  return `<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="footer-v17-section-title"><i class="fas fa-address-book text-primary"></i> Contact Information</div><div class="admin-add-wrap mb-4"><button onclick="addFooterContact()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Contact</button></div><div class="footer-v17-grid mb-6">${contacts||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No contact information found.</p>'}</div><div class="footer-v17-section-title"><i class="fas fa-file-lines text-primary"></i> Footer Information</div><div class="admin-add-wrap mb-4"><button onclick="addFooterPolicyV15()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Footer Info</button></div><div class="footer-v17-grid mb-6">${policies||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No footer information found.</p>'}</div><div class="footer-v17-section-title"><i class="fas fa-circle-info text-primary"></i> Extra Pages</div><div class="footer-v17-grid">${extras||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No extra pages found.</p>'}</div></div>`;
}
function openFooterInfoModeV15(){renderAdminKeepV10?renderAdminKeepV10():renderAdmin();}
function backFooterInfoMenuV15(){renderAdminKeepV10?renderAdminKeepV10():renderAdmin();}

/* Sidebar tab underline final */
function switchSidebarTab(t){
  const cat=document.getElementById('sidebar-categories'), menu=document.getElementById('sidebar-menu'), catBtn=document.getElementById('tab-btn-cat'), menuBtn=document.getElementById('tab-btn-menu');
  if(cat)cat.classList.toggle('hidden',t!=='categories');
  if(menu)menu.classList.toggle('hidden',t==='categories');
  const active='flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary';
  const normal='flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
  if(catBtn)catBtn.className=t==='categories'?active:normal;
  if(menuBtn)menuBtn.className=t==='menu'?active:normal;
  if(t==='menu' && typeof updateSidebarMenuV161==='function')updateSidebarMenuV161();
  if(t==='categories' && typeof updateSidebarCategories==='function')updateSidebarCategories();
}

/* Reseller final: empty blocked, WhatsApp gets only the typed message */
function sendResellerV161(){
  let ta=document.getElementById('reseller-msg-v161');
  let msg=(ta?.value||'').trim();
  if(!msg){ if(typeof err==='function')err('Please write your reseller message first.'); else alert('Please write your reseller message first.'); if(ta)ta.focus(); return; }
  let raw=appConfig.plugins?.whatsapp?.link||'https://wa.me/8801837322393';
  let n=(raw.match(/wa\.me\/(\d+)/)||[])[1]||'8801837322393';
  window.open(`https://wa.me/${n}?text=${encodeURIComponent(msg)}`,'_blank','noopener,noreferrer');
}

/* Restore About Us page style, but close goes Home */
function homeCloseBtnV17(){return `<button onclick="navigate('home')" class="page-close-v161"><i class="fas fa-times"></i></button>`;}
function renderAboutPageV161(){
  previousView=currentView; currentView='about'; if(typeof setupLayout==='function')setupLayout('about');
  const cards=[['fas fa-shield-halved','Secure Payment','All our payment systems are fully secure and encrypted.'],['fas fa-bolt','Instant Delivery','You will receive your product as soon as payment is confirmed.'],['fas fa-headset','24/7 Support','Our customer support team is always ready to serve you.'],['fas fa-award','Authentic Products','We only sell original and licensed digital products.']];
  app.innerHTML=`<div class="page-zoom about-v161 relative">${homeCloseBtnV17()}<div class="about-v161-inner"><h1>About Us</h1><p class="about-v161-lead">${esc(appConfig.site?.name||'SubGallery BD')} is one of the most trusted digital product shops. We provide the highest quality digital products and services at affordable prices.</p><div class="about-v161-grid">${cards.map(c=>`<div class="about-v161-card"><i class="${c[0]}"></i><h3>${c[1]}</h3><p>${c[2]}</p></div>`).join('')}</div></div></div>${typeof footer==='function'?footer():''}`;
  app.scrollTo(0,0);
}
function renderInfoPageV161(kind){
  if(kind==='about')return renderAboutPageV161();
  if(kind==='reseller')return renderResellerPageV161();
  const data=(appConfig.footerInfo&&appConfig.footerInfo.extraPages&&appConfig.footerInfo.extraPages[kind])||{title:String(kind||'Information'),body:'Information will be available soon.'};
  previousView=currentView;currentView=kind;if(typeof setupLayout==='function')setupLayout(kind);
  app.innerHTML=`<div class="page-zoom bg-white min-h-full p-6 md:p-12 pb-20 flex flex-col md:items-center relative">${homeCloseBtnV17()}<div class="w-full max-w-3xl mt-10"><h1 class="text-2xl md:text-4xl font-bold text-gray-800 mb-6 border-b pb-4">${escV17(data.title||kind)}</h1><div class="text-sm md:text-lg text-gray-600 leading-relaxed bg-gray-50 p-6 rounded-xl border whitespace-pre-wrap">${escV17(data.body||'Information will be available soon.')}</div></div></div>${typeof footer==='function'?footer():''}`;
  app.scrollTo(0,0);
}
function renderInfoPageV15(k){return renderInfoPageV161(k);} function renderInfoPageV14(k){return renderInfoPageV161(k);}

(function(){
  function E(v){
    if(typeof esc==='function') return esc(v);
    if(typeof escV17==='function') return escV17(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){
    if(typeof attr==='function') return attr(v);
    if(typeof attrV17==='function') return attrV17(v);
    return E(v);
  }
  function JS(v){return String(v==null?'':v).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n').replace(/\r/g,'');}
  function title(v){
    if(typeof toTitleCaseV161==='function') return toTitleCaseV161(v);
    return String(v||'').toLowerCase().replace(/\b\w/g,function(m){return m.toUpperCase();});
  }

  /* Menu/category tab active line and compact menu list */
  window.switchSidebarTab=function(t){
    var cat=document.getElementById('sidebar-categories'), menu=document.getElementById('sidebar-menu'), catBtn=document.getElementById('tab-btn-cat'), menuBtn=document.getElementById('tab-btn-menu');
    if(cat) cat.classList.toggle('hidden',t!=='categories');
    if(menu) menu.classList.toggle('hidden',t==='categories');
    var active='flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary';
    var normal='flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
    if(catBtn) catBtn.className=t==='categories'?active:normal;
    if(menuBtn) menuBtn.className=t==='menu'?active:normal;
    if(t==='menu' && typeof updateSidebarMenuV161==='function') updateSidebarMenuV161();
    if(t==='categories' && typeof updateSidebarCategories==='function') updateSidebarCategories();
  };

  if(typeof updateSidebarMenuV161==='function'){
    var oldUpdateSidebarMenuV161=updateSidebarMenuV161;
    window.updateSidebarMenuV161=function(){
      if(typeof ensureV161Config==='function') ensureV161Config();
      var box=document.getElementById('sidebar-menu'); if(!box) return;
      var items=(appConfig.menuItems||[]).filter(function(m){return m && m.active!==false;});
      var html='<div class="menu-v161">';
      items.forEach(function(m){
        var icon=(typeof cleanMenuIconV161==='function')?cleanMenuIconV161(m.label,m.icon):(m.icon||'fas fa-link');
        html+='<button onclick="runMenuItemV161('+Number(m.id)+');toggleSidebar()" class="menu-v161-item '+(m.login?'login':'')+'"><i class="'+A(icon)+'"></i><span>'+E(title(m.label||'Menu'))+'</span></button>';
      });
      html+='</div>'; box.innerHTML=html;
    };
  }

  /* Footer Info: remove duplicate Extra Pages section. Only Contact + Footer Information remain here. */
  window.footerInfoHTML=function(){
    if(typeof ensureV17Config==='function') ensureV17Config();
    if(typeof ensureV161Config==='function') ensureV161Config();
    var contacts=(appConfig.footerInfo&&appConfig.footerInfo.contacts||[]).map(function(c){
      return typeof footerContactRowV15==='function'?footerContactRowV15(c):'<div class="footer-editor-card">'+E(c.label||'Contact')+'</div>';
    }).join('');
    var policies=Object.entries((appConfig.footerInfo&&appConfig.footerInfo.policies)||{}).map(function(pair){
      return typeof footerPolicyRowV15==='function'?footerPolicyRowV15(pair[0],pair[1],'policy'):'<div class="footer-editor-card">'+E((pair[1]&&pair[1].title)||pair[0])+'</div>';
    }).join('');
    return '<div class="bg-white p-5 rounded-2xl shadow-sm border">'
      +'<div class="footer-v17-section-title"><i class="fas fa-address-book text-primary"></i> Contact Information</div>'
      +'<div class="admin-add-wrap mb-4"><button onclick="addFooterContact()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Contact</button></div>'
      +'<div class="footer-v17-grid mb-6">'+(contacts||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No contact information found.</p>')+'</div>'
      +'<div class="footer-v17-section-title"><i class="fas fa-file-lines text-primary"></i> Footer Information</div>'
      +'<div class="admin-add-wrap mb-4"><button onclick="addFooterPolicyV15()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Footer Info</button></div>'
      +'<div class="footer-v17-grid">'+(policies||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No footer information found.</p>')+'</div>'
      +'</div>';
  };

  /* Product view: desktop description under photo/left side; mobile keeps description in normal detail flow */
  window.updateProduct=function(){
    var p=viewProd; if(!p) return;
    var basePrice=(p.price||viewPrice||1);
    var orig=p.originalPrice?Math.floor(viewPrice*(p.originalPrice/basePrice)):0;
    var sug=(allProducts||[]).filter(function(x){return x.cat===p.cat&&x.id!==p.id;}).slice(0,5);
    var wi=typeof waInfo==='function'?waInfo():{num:'8801837322393',msg:''};
    var sold=p.stockStatus==='soldout';
    var wa=sold?'#':'https://wa.me/'+wi.num+'?text='+wi.msg;
    var descBlock='<div class="border rounded-xl p-4 bg-white shadow-sm mb-4 product-desc-panel-v161"><h3 class="font-bold text-gray-800 mb-2 desc-title-v161"><i class="fas fa-align-left text-primary"></i> Description</h3><p class="desc-text text-sm text-gray-600 leading-relaxed">'+E(p.description||'')+'</p></div>';
    var sugHtml=sug.length?'<div class="mt-6 pt-5 border-t"><h3 class="font-bold text-gray-800 mb-4 text-lg md:text-2xl">Suggested Products</h3><div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">'+sug.map(function(x){return productCard(x);}).join('')+'</div></div>':'';
    var variants=(p.variants||[{duration:'1 Month',price:p.price}]).map(function(v){return versionBtn(v);}).join('');
    var stock=typeof stockBadge==='function'?stockBadge(p):'';
    app.innerHTML='<div class="page-zoom bg-white pb-8 min-h-full product-page-v18">'
      +'<button onclick="productBack()" class="product-close-btn"><i class="fas fa-times"></i></button>'
      +'<div class="product-left-v18">'
        +'<div class="product-photo-box w-full shrink-0" onclick="openProductImagePreviewV161(\''+JS(p.imgUrl||'')+'\')"><img src="'+A(p.imgUrl)+'" loading="eager" alt="'+A(p.name)+'"></div>'
        +'<div class="desktop-desc-v18">'+descBlock+'</div>'
      +'</div>'
      +'<div class="p-5 md:p-0 product-right-v18 product-detail-col-v161">'
        +'<div class="flex justify-between items-start gap-3 mb-2 border-b pb-3"><h1 class="text-2xl md:text-4xl font-bold text-gray-800 leading-tight pr-2 flex-1">'+E(p.name)+'</h1><div class="shrink-0 mt-1">'+stock+'</div></div>'
        +'<p class="text-xs md:text-sm text-green-600 font-bold mb-4"><i class="fas fa-bolt"></i> Delivery: 3-5 Mins (Instant)</p>'
        +'<div class="border bg-purple-50 flex justify-between items-center shadow-sm p-3 rounded-xl mb-3"><div><p class="text-[10px] text-gray-500 uppercase font-bold">Total Price</p><div id="prod-price" class="text-2xl font-bold text-primary">৳'+viewPrice+(orig>viewPrice?' <span class="text-xs text-gray-400 line-through">৳'+orig+'</span>':'')+'</div></div><div class="text-right"><p class="text-[10px] text-gray-500 uppercase font-bold">Duration</p><div id="prod-duration" class="font-bold text-gray-700">'+E(viewDuration)+'</div></div></div>'
        +'<h3 class="font-bold text-gray-800 flex items-center gap-2 mb-3"><i class="fas fa-box-open text-primary"></i>Select Package</h3>'
        +'<div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">'+variants+'</div>'
        +'<div class="flex flex-col gap-2"><div class="flex gap-2"><button '+(sold?'disabled':'')+' onclick="addToCart(true)" class="flex-1 bg-primary text-white font-bold py-2.5 rounded-lg shadow-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fas fa-bolt"></i> Buy Now</button><button '+(sold?'disabled':'')+' onclick="addToCart(false)" class="flex-1 bg-white text-primary border-2 border-primary font-bold py-2.5 rounded-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fas fa-shopping-cart"></i> Add to Cart</button></div><a id="wa-order-link" href="'+A(wa)+'" '+(sold?'onclick="event.preventDefault();err(&quot;This product is currently sold out.&quot;)"':'')+' target="_blank" rel="noopener noreferrer" class="w-full bg-[#25D366] text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fab fa-whatsapp text-xl"></i> Order Via WhatsApp</a></div>'
        +'<div class="mt-4 border-t pt-4"><div class="bg-primary rounded-xl p-2.5 text-white flex items-center justify-between mb-3"><div class="flex items-center gap-3"><div class="w-9 h-9 bg-white text-primary rounded-full flex items-center justify-center"><i class="fas fa-check"></i></div><div><p class="text-[10px] font-bold text-purple-200">We\'re Govt. Certified</p><p class="text-xs font-bold">Digital Business Provider</p></div></div><div class="text-right border-l border-white/30 pl-3"><p class="text-xs font-bold">Secure & Verified</p><p class="text-[10px] text-purple-200">Buy with Confidence</p></div></div>'
        +'<div class="grid grid-cols-3 gap-2 mb-4"><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-shield-alt text-green-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Secure Payment</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-bolt text-yellow-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Instant Delivery</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-sync text-blue-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">24/7 Support</span></div></div>'
        +'<div class="mobile-desc-v18">'+descBlock+'</div>'+sugHtml+'</div>'
      +'</div></div>'+(typeof footer==='function'?footer():'');
    app.style.overflowY='auto'; app.style.scrollBehavior='auto'; app.scrollTo(0,0);
    if(typeof reveal==='function') reveal();
    if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80);
  };
})();

(function(){
  const PAY_LOGOS_V19={
    bkashMerchant:'https://i.postimg.cc/Ls2xMBd3/4899.jpg',
    bkashPersonal:'https://i.postimg.cc/d0w5KmMB/4888.jpg',
    nagad:'https://i.postimg.cc/cJ0FNMqc/4889.jpg',
    rocket:'https://i.postimg.cc/8CXXBJ37/4890-(1).jpg',
    bank:'https://i.postimg.cc/d0w5KmMn/4891.jpg',
    binance:'https://i.postimg.cc/XvSTByRX/images.jpg'
  };
  window.PAY_LOGOS_V19=PAY_LOGOS_V19;

  function escV19(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function attrV19(v){
    if(typeof attr==='function') return attr(v);
    return escV19(v);
  }
  function titleCaseV19(s){
    s=String(s||'').trim();
    if(!s) return 'Menu';
    const special={bd:'BD',ai:'AI',vpn:'VPN',id:'ID',dbbl:'DBBL'};
    return s.toLowerCase().split(/\s+/).map(function(w){return special[w]||w.charAt(0).toUpperCase()+w.slice(1);}).join(' ');
  }
  function cleanPayNumberV19(raw,kind){
    let s=String(raw||'').replace(/<br\s*\/?>/gi,'\n');
    if(kind==='bank'){
      let acc=s.match(/Account\s*(?:Number)?\s*:?\s*([0-9]+)/i) || s.match(/[0-9]{6,}/);
      return acc ? (acc[1]||acc[0]) : s.trim();
    }
    if(kind==='binance'){
      let m=s.match(/[A-Z0-9]{5,}/i);
      return m?m[0]:s.trim();
    }
    let m=s.match(/[0-9]{5,}/);
    return m?m[0]:s.trim();
  }

  /* Payment logos + dynamic instructions/numbers */
  window.paymentMeta=function(p){
    p=p||{};
    let low=String(p.name||p.type||'').toLowerCase();
    let type=String(p.type||'').toLowerCase();
    let logo=PAY_LOGOS_V19.bkashPersonal, sub='Payment', label='Receiver Number', num=cleanPayNumberV19(p.number,'mobile'), amountLabel='Amount (BDT)', amountCurrency='BDT', inst=[];
    if(low.includes('bkash') && low.includes('merchant')){
      logo=PAY_LOGOS_V19.bkashMerchant; sub='Make Payment'; label='Receiver Number'; num=cleanPayNumberV19(p.number,'mobile')||'01346532735';
      inst=['নিচের নির্দেশনা দেখে বিকাশ পেমেন্ট সম্পন্ন করুন।','*247# ডায়াল করুন অথবা অ্যাপে লগইন করুন।','“Make Payment” নির্বাচন করুন।',`Receiver Number: ${num} লিখুন।`,'টাকার পরিমাণ লিখুন।','bKash PIN দিয়ে নিশ্চিত করুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];
    }else if(low.includes('bkash')){
      logo=PAY_LOGOS_V19.bkashPersonal; sub='Send Money'; label='Receiver Number'; num=cleanPayNumberV19(p.number,'mobile')||'01837322393';
      inst=['নিচের নির্দেশনা দেখে বিকাশ সেন্ড মানি সম্পন্ন করুন।','*247# ডায়াল করুন অথবা অ্যাপে লগইন করুন।','“Send Money” নির্বাচন করুন।',`Receiver Number: ${num} লিখুন।`,'টাকার পরিমাণ লিখুন।','bKash PIN দিয়ে নিশ্চিত করুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];
    }else if(low.includes('nagad')){
      logo=PAY_LOGOS_V19.nagad; sub='Send Money'; label='Receiver Number'; num=cleanPayNumberV19(p.number,'mobile')||'01842538012';
      inst=['নিচের নির্দেশনা দেখে নগদ সেন্ড মানি সম্পন্ন করুন।','*167# ডায়াল করুন অথবা অ্যাপে লগইন করুন।','“Send Money” নির্বাচন করুন।',`Receiver Number: ${num} লিখুন।`,'টাকার পরিমাণ লিখুন।','Nagad PIN দিয়ে নিশ্চিত করুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];
    }else if(low.includes('rocket')){
      logo=PAY_LOGOS_V19.rocket; sub='Send Money'; label='Receiver Number'; num=cleanPayNumberV19(p.number,'mobile')||'01842538012';
      inst=['নিচের নির্দেশনা দেখে রকেট সেন্ড মানি সম্পন্ন করুন।','*322# ডায়াল করুন অথবা অ্যাপে লগইন করুন।','“Send Money” নির্বাচন করুন।',`Receiver Number: ${num} লিখুন।`,'টাকার পরিমাণ লিখুন।','Rocket PIN দিয়ে নিশ্চিত করুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];
    }else if(low.includes('bank') || low.includes('dbbl') || type.includes('bank')){
      logo=PAY_LOGOS_V19.bank; sub='DBBL Bank Transfer'; label='Account Number'; num=cleanPayNumberV19(p.number,'bank')||'3431580012622';
      inst=['নিচের নির্দেশনা দেখে ব্যাংক ট্রান্সফার সম্পন্ন করুন।','অনলাইন ব্যাংকিং অথবা অ্যাপে লগইন করুন।','“Fund Transfer” নির্বাচন করুন।',`Account Number: ${num} লিখুন।`,'Account Name: MOST ROKSNA BEGUM লিখুন।','Branch: Dhap Branch সিলেক্ট করুন।','টাকার পরিমাণ লিখুন।','Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];
    }else if(low.includes('binance') || type.includes('binance')){
      logo=PAY_LOGOS_V19.binance; sub='Binance Pay'; label='Binance ID'; num=cleanPayNumberV19(p.number,'binance')||'918631777'; amountLabel='Amount (USD)'; amountCurrency='USD';
      inst=['নিচের নির্দেশনা দেখে Binance Pay সম্পন্ন করুন।','Binance অ্যাপে লগইন করুন।','Pay / Send অপশনে যান।',`Binance ID: ${num} লিখুন।`,'ডলারে Amount লিখুন।','Payment complete করে Transaction/Order ID লিখুন।','স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];
    }else{
      inst=['নির্বাচিত পেমেন্ট মেথডে টাকা পাঠান।',`Receiver Number: ${num} লিখুন।`,'Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।','Order Place বাটনে ক্লিক করুন।'];
    }
    return {logo,sub,label,num,inst,amountLabel,amountCurrency};
  };

  /* Menu render: category-style size and Title Case labels */
  window.updateSidebarMenuV161=function(){
    if(typeof ensureV161Config==='function') ensureV161Config();
    let box=document.getElementById('sidebar-menu'); if(!box) return;
    let items=(appConfig.menuItems||[]).filter(function(m){return m&&m.active!==false;});
    let html='<div class="menu-v161">';
    items.forEach(function(m){
      let icon=(typeof cleanMenuIconV161==='function')?cleanMenuIconV161(m.label,m.icon):(m.icon||'fas fa-link');
      html+='<button onclick="runMenuItemV161('+Number(m.id)+');toggleSidebar()" class="menu-v161-item '+(m.login?'login':'')+'"><i class="'+attrV19(icon)+'"></i><span>'+escV19(titleCaseV19(m.label||'Menu'))+'</span></button>';
    });
    html+='</div>';
    box.innerHTML=html;
  };

  const oldSwitch=window.switchSidebarTab;
  window.switchSidebarTab=function(t){
    if(typeof oldSwitch==='function') oldSwitch(t);
    const cat=document.getElementById('sidebar-categories'), menu=document.getElementById('sidebar-menu');
    if(cat) cat.classList.toggle('hidden',t!=='categories');
    if(menu) menu.classList.toggle('hidden',t==='categories');
    const active='flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary';
    const normal='flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
    const cb=document.getElementById('tab-btn-cat'), mb=document.getElementById('tab-btn-menu');
    if(cb) cb.className=t==='categories'?active:normal;
    if(mb) mb.className=t==='menu'?active:normal;
    if(t==='menu') updateSidebarMenuV161();
    if(t==='categories' && typeof updateSidebarCategories==='function') updateSidebarCategories();
  };

  /* Reseller title update and scroll sink/floating animation */
  const oldReseller=window.renderResellerPageV161;
  window.renderResellerPageV161=function(){
    if(typeof oldReseller==='function') oldReseller();
    const hero=app&&app.querySelector ? app.querySelector('.reseller-hero-v161') : null;
    const h1=hero?hero.querySelector('h1'):null;
    if(h1) h1.textContent='Welcome To Reseller Program';
    v19ResellerHeroState();
  };
  const oldInfo=window.renderInfoPageV161;
  window.renderInfoPageV161=function(kind){
    if(kind==='reseller') return window.renderResellerPageV161();
    return typeof oldInfo==='function' ? oldInfo(kind) : undefined;
  };
  window.renderInfoPageV15=function(k){return window.renderInfoPageV161(k);};
  window.renderInfoPageV14=function(k){return window.renderInfoPageV161(k);};

  function v19ResellerHeroState(){
    if(typeof currentView!=='undefined' && currentView!=='reseller') return;
    const hero=app&&app.querySelector ? app.querySelector('.reseller-hero-v161') : null;
    if(!hero) return;
    const y=app.scrollTop||0;
    hero.classList.toggle('hero-sink-v19',y>28);
  }
  if(window.app && app.addEventListener){
    app.addEventListener('scroll',function(){try{v19ResellerHeroState();}catch(e){}},{passive:true});
  }

  /* Make already-saved menus display cleanly without changing user data */
  try{
    if(typeof ensureV161Config==='function') ensureV161Config();
    if(Array.isArray(appConfig.menuItems)){
      appConfig.menuItems.forEach(function(m){
        if(!m) return;
        m.label=titleCaseV19(m.label||'Menu');
      });
      if(typeof saveAll==='function') saveAll();
    }
  }catch(e){}
})();

(function(){
  function escV20(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function attrV20(v){
    if(typeof attr==='function') return attr(v);
    return escV20(v);
  }
  function niceLabelV20(label){
    label=String(label||'Menu').trim();
    if(!label) return 'Menu';
    var keep={bd:'BD',ai:'AI',vpn:'VPN',id:'ID',dbbl:'DBBL'};
    return label.toLowerCase().split(/\s+/).map(function(w){
      if(keep[w]) return keep[w];
      if(w.indexOf('/')>-1) return w.split('/').map(function(x){return x?x.charAt(0).toUpperCase()+x.slice(1):x;}).join('/');
      return w.charAt(0).toUpperCase()+w.slice(1);
    }).join(' ');
  }
  function menuIconV20(label,oldIcon){
    var l=String(label||'').toLowerCase();
    if(l.includes('home'))return'fas fa-home';
    if(l.includes('shop'))return'fas fa-store';
    if(l.includes('reseller'))return'fas fa-handshake';
    if(l.includes('blog'))return'fas fa-newspaper';
    if(l.includes('about'))return'fas fa-circle-info';
    if(l.includes('login')||l.includes('register')||l.includes('signup'))return'fas fa-user-circle';
    if(l.includes('privacy'))return'fas fa-user-shield';
    if(l.includes('terms'))return'fas fa-file-contract';
    if(l.includes('delivery'))return'fas fa-truck-fast';
    if(l.includes('refund')||l.includes('return'))return'fas fa-rotate-left';
    if(l.includes('contact'))return'fas fa-address-book';
    return oldIcon&&String(oldIcon).trim()?oldIcon:'fas fa-link';
  }

  window.updateSidebarMenuV161=function(){
    if(typeof ensureV161Config==='function') ensureV161Config();
    var box=document.getElementById('sidebar-menu');
    if(!box)return;
    var items=(window.appConfig&&Array.isArray(appConfig.menuItems)?appConfig.menuItems:[]).filter(function(m){return m&&m.active!==false;});
    var html='<div class="menu-v161">';
    items.forEach(function(m){
      var label=niceLabelV20(m.label||'Menu');
      var icon=menuIconV20(label,m.icon);
      html+='<button onclick="runMenuItemV161('+Number(m.id)+');toggleSidebar()" class="menu-v161-item '+(m.login?'login':'')+'"><span><i class="'+attrV20(icon)+'"></i>'+escV20(label)+'</span><i class="fas fa-chevron-right menu-v20-chev"></i></button>';
    });
    html+='</div>';
    box.innerHTML=html;
  };

  var oldUpdateCats=window.updateSidebarCategories;
  window.updateSidebarCategories=function(){
    if(typeof oldUpdateCats==='function') oldUpdateCats();
    var box=document.getElementById('sidebar-categories');
    if(!box)return;
    box.querySelectorAll('button').forEach(function(btn){
      btn.classList.add('sidebar-cat-v161');
      var last=btn.querySelector('i:last-child');
      if(last) last.classList.add('chev');
    });
  };

  var baseSwitch=window.switchSidebarTab;
  window.switchSidebarTab=function(t){
    if(typeof baseSwitch==='function') baseSwitch(t);
    var cat=document.getElementById('sidebar-categories'), menu=document.getElementById('sidebar-menu');
    if(cat) cat.classList.toggle('hidden',t!=='categories');
    if(menu) menu.classList.toggle('hidden',t==='categories');
    var active='flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary';
    var normal='flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
    var catBtn=document.getElementById('tab-btn-cat'), menuBtn=document.getElementById('tab-btn-menu');
    if(catBtn) catBtn.className=t==='categories'?active:normal;
    if(menuBtn) menuBtn.className=t==='menu'?active:normal;
    if(t==='menu') window.updateSidebarMenuV161();
    if(t==='categories') window.updateSidebarCategories();
  };

  function applyResellerHeroV20(){
    var root=(typeof app!=='undefined'&&app)?app:document.getElementById('app-content');
    if(!root)return;
    var hero=root.querySelector('.reseller-hero-v161');
    if(!hero)return;
    var h1=hero.querySelector('h1');
    if(h1) h1.textContent='Welcome To Reseller Program';
    hero.classList.toggle('v20-hero-sink',(root.scrollTop||0)>35);
  }
  var oldReseller=window.renderResellerPageV161;
  window.renderResellerPageV161=function(){
    if(typeof oldReseller==='function') oldReseller();
    setTimeout(applyResellerHeroV20,40);
  };
  var oldInfo=window.renderInfoPageV161;
  window.renderInfoPageV161=function(kind){
    if(kind==='reseller') return window.renderResellerPageV161();
    return typeof oldInfo==='function'?oldInfo(kind):undefined;
  };
  window.renderInfoPageV15=function(kind){return window.renderInfoPageV161(kind);};
  window.renderInfoPageV14=function(kind){return window.renderInfoPageV161(kind);};

  var content=document.getElementById('app-content');
  if(content){
    content.addEventListener('scroll',function(){applyResellerHeroV20();},{passive:true});
  }

  /* Product cards reveal only when they enter the screen */
  var revealObserver=null;
  function ensureObserver(){
    if(revealObserver || !('IntersectionObserver' in window)) return revealObserver;
    revealObserver=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('show');
          revealObserver.unobserve(entry.target);
        }
      });
    },{root:document.getElementById('app-content')||null,threshold:.12,rootMargin:'0px 0px -22px 0px'});
    return revealObserver;
  }
  window.reveal=function(){
    requestAnimationFrame(function(){
      var cards=document.querySelectorAll('.reveal-card');
      var obs=ensureObserver();
      cards.forEach(function(el,i){
        el.classList.remove('show');
        if(obs){obs.observe(el);}else{setTimeout(function(){el.classList.add('show');},Math.min(i*45,700));}
      });
    });
  };

  document.addEventListener('DOMContentLoaded',function(){
    try{window.updateSidebarCategories();}catch(e){}
  });
})();

(function(){
  function E(v){ if(typeof esc==='function') return esc(v); return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function A(v){ if(typeof attr==='function') return attr(v); return E(v); }
  function byId(id){ return document.getElementById(id); }
  function cleanNumberV201(raw){
    var s=String(raw||'').replace(/<br\s*\/?>/gi,'\n').trim();
    if(/bank/i.test(s)){
      var acc=s.match(/Account\s*:?\s*([0-9]+)/i); if(acc) return acc[1];
    }
    var m=s.match(/[0-9]{5,}/); return m?m[0]:s;
  }
  function defaultPayLogoV201(p){
    var low=String((p&&p.name)||'').toLowerCase();
    if(low.includes('bkash')&&low.includes('merchant')) return 'https://i.postimg.cc/Ls2xMBd3/4899.jpg';
    if(low.includes('bkash')) return 'https://i.postimg.cc/d0w5KmMB/4888.jpg';
    if(low.includes('nagad')) return 'https://i.postimg.cc/cJ0FNMqc/4889.jpg';
    if(low.includes('rocket')) return 'https://i.postimg.cc/8CXXBJ37/4890-(1).jpg';
    if(low.includes('bank')||low.includes('dbbl')) return 'https://i.postimg.cc/d0w5KmMn/4891.jpg';
    if(low.includes('binance')) return 'https://i.postimg.cc/XvSTByRX/images.jpg';
    return 'https://placehold.co/200x120/eff6ff/3b82f6?text=PAY';
  }
  function defaultInstructionV201(p){
    var low=String((p&&p.name)||'').toLowerCase(), num=cleanNumberV201(p&&p.number);
    if(low.includes('bkash')&&low.includes('merchant')) return 'নিচের নির্দেশনা দেখে বিকাশ পেমেন্ট সম্পন্ন করুন।\n1. *247# ডায়াল করুন অথবা অ্যাপে লগইন করুন।\n2. “Make Payment” নির্বাচন করুন।\n3. Receiver Number: {number} লিখুন।\n4. টাকার পরিমাণ লিখুন।\n5. bKash PIN দিয়ে নিশ্চিত করুন।\n6. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('bkash')) return 'নিচের নির্দেশনা দেখে বিকাশ সেন্ড মানি সম্পন্ন করুন।\n1. *247# ডায়াল করুন অথবা অ্যাপে লগইন করুন।\n2. “Send Money” নির্বাচন করুন।\n3. Receiver Number: {number} লিখুন।\n4. টাকার পরিমাণ লিখুন।\n5. bKash PIN দিয়ে নিশ্চিত করুন।\n6. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('nagad')) return 'নিচের নির্দেশনা দেখে নগদ সেন্ড মানি সম্পন্ন করুন।\n1. *167# ডায়াল করুন অথবা অ্যাপে লগইন করুন।\n2. “Send Money” নির্বাচন করুন।\n3. Receiver Number: {number} লিখুন।\n4. টাকার পরিমাণ লিখুন।\n5. Nagad PIN দিয়ে নিশ্চিত করুন।\n6. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('rocket')) return 'নিচের নির্দেশনা দেখে রকেট সেন্ড মানি সম্পন্ন করুন।\n1. *322# ডায়াল করুন অথবা অ্যাপে লগইন করুন।\n2. “Send Money” নির্বাচন করুন।\n3. Receiver Number: {number} লিখুন।\n4. টাকার পরিমাণ লিখুন।\n5. Rocket PIN দিয়ে নিশ্চিত করুন।\n6. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('bank')||low.includes('dbbl')) return 'নিচের নির্দেশনা দেখে ব্যাংক ট্রান্সফার সম্পন্ন করুন।\n1. অনলাইন ব্যাংকিং অথবা অ্যাপে লগইন করুন।\n2. “Fund Transfer” নির্বাচন করুন।\n3. Account Number: {number} লিখুন।\n4. Account Name: MOST ROKSNA BEGUM লিখুন।\n5. Branch: Dhap Branch সিলেক্ট করুন।\n6. টাকার পরিমাণ লিখুন।\n7. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n8. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('binance')) return 'নিচের নির্দেশনা দেখে Binance Pay সম্পন্ন করুন।\n1. Binance অ্যাপে লগইন করুন।\n2. Pay / Send অপশনে যান।\n3. Binance ID: {number} লিখুন।\n4. ডলারে Amount লিখুন।\n5. Payment complete করে Transaction/Order ID লিখুন।\n6. স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    return 'নির্বাচিত পেমেন্ট মেথডে টাকা পাঠান।\n1. Receiver Number: {number} লিখুন।\n2. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n3. Order Place বাটনে ক্লিক করুন।';
  }
  function instructionLinesV201(p){
    var num=cleanNumberV201(p&&p.number);
    var text=String((p&&p.instructions)||defaultInstructionV201(p)||'').replace(/\{number\}/g,num).replace(/\{method\}/g,(p&&p.name)||'Payment');
    return text.split(/\r?\n/).map(function(x){return x.trim();}).filter(Boolean).map(function(x){return x.replace(/^\d+\.\s*/, '');});
  }

  /* Keep default saved payment methods complete without changing user-entered values */
  window.normalizePaymentsV201=function(){
    if(!Array.isArray(window.paymentGateways)) return;
    paymentGateways.forEach(function(p){
      if(!p.logo) p.logo=defaultPayLogoV201(p);
      if(!p.instructions) p.instructions=defaultInstructionV201(p);
      if(!p.description) p.description='';
    });
    try{ if(typeof saveAll==='function') saveAll(); }catch(e){}
  };

  /* Override payment meta so checkout uses admin-added photo + instructions */
  window.paymentMeta=function(p){
    var low=String((p&&p.name)||'').toLowerCase();
    var num=cleanNumberV201(p&&p.number);
    var label='Receiver Number', amountLabel='Amount (BDT)', amountCurrency='BDT', sub='Payment';
    if(low.includes('merchant')) sub='Make Payment';
    else if(low.includes('bkash')||low.includes('nagad')||low.includes('rocket')) sub='Send Money';
    if(low.includes('bank')||low.includes('dbbl')){ label='Account Number'; sub='Bank Transfer'; }
    if(low.includes('binance')){ label='Binance ID'; amountLabel='Amount (USD)'; amountCurrency='USD'; sub='Binance Pay'; }
    return {logo:(p&&p.logo)||defaultPayLogoV201(p),sub:sub,label:label,num:num,inst:instructionLinesV201(p),amountLabel:amountLabel,amountCurrency:amountCurrency};
  };

  function refreshAdminNoJumpV201(){
    var root=byId('app-content'), y=root?root.scrollTop:0;
    if(typeof renderAdminKeepV10==='function') renderAdminKeepV10();
    else if(typeof renderAdmin==='function') renderAdmin();
    setTimeout(function(){ var r=byId('app-content'); if(r) r.scrollTop=y; },0);
  }

  window.paymentsHTML=function(){
    normalizePaymentsV201();
    var list=(paymentGateways||[]).map(function(p){
      var info=String(p.number||'').replace(/<br\s*\/?>/gi,'\n');
      var desc=String(p.description||'').trim();
      return '<div class="v201-pay-card">'
        +'<div class="v201-pay-top"><div class="v201-pay-title"><img src="'+A(p.logo||defaultPayLogoV201(p))+'" alt="'+A(p.name)+'"><b>'+E(p.name)+'</b></div><button onclick="togglePayment('+Number(p.id)+')" class="v201-active '+(p.active?'on':'off')+'">'+(p.active?'ACTIVE':'INACTIVE')+'</button></div>'
        +'<div class="v201-pay-actions"><button onclick="editPayment('+Number(p.id)+')" class="v201-edit">Edit</button><button onclick="deletePayment('+Number(p.id)+')" class="v201-delete">Delete</button></div>'
        +'<div class="v201-pay-info"><b>Number / Info:</b> '+E(info)+(desc?'\n\n<b>Description:</b> '+E(desc):'')+'</div>'
      +'</div>';
    }).join('');
    return '<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addPayment()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Method</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">'+list+'</div></div>';
  };

  function openPaymentEditorV201(id){
    normalizePaymentsV201();
    var editing=id!=null;
    var p=editing?(paymentGateways||[]).find(function(x){return Number(x.id)===Number(id);}):{name:'',logo:'',number:'',description:'',instructions:''};
    if(!p) return (typeof err==='function'?err('Payment method not found.'):alert('Payment method not found.'));
    var body=''
      +'<label class="v201-editor-label">Method Name</label><input id="v201-pay-name" class="v201-editor-field" placeholder="Enter Method Name" value="'+A(p.name||'')+'">'
      +'<label class="v201-editor-label">Method Photo Link</label><input id="v201-pay-logo" class="v201-editor-field" placeholder="Enter Photo Link" value="'+A(p.logo||defaultPayLogoV201(p))+'">'
      +'<label class="v201-editor-label">Method Number / Account Info</label><textarea id="v201-pay-number" rows="3" class="v201-editor-field" placeholder="Enter Number Or Account Info">'+E(String(p.number||'').replace(/<br\s*\/?>/gi,'\n'))+'</textarea>'
      +'<label class="v201-editor-label">Method Description</label><textarea id="v201-pay-desc" rows="2" class="v201-editor-field" placeholder="Enter Short Description">'+E(p.description||'')+'</textarea>'
      +'<label class="v201-editor-label">Instruction Box</label><textarea id="v201-pay-inst" rows="8" class="v201-editor-field" placeholder="Write payment instructions.">'+E(p.instructions||defaultInstructionV201(p))+'</textarea>'
      +'';
    if(typeof openAdminModal==='function'){
      openAdminModal(editing?'Edit Payment Method':'Add Payment Method',body,function(){ savePaymentFromEditorV201(editing?id:null); });
    }else{
      alert('Admin modal not found.');
    }
  }
  window.addPayment=function(){ openPaymentEditorV201(null); };
  window.editPayment=function(id){ openPaymentEditorV201(id); };
  window.savePaymentFromEditorV201=function(id){
    var n=byId('v201-pay-name').value.trim();
    var logo=byId('v201-pay-logo').value.trim();
    var number=byId('v201-pay-number').value.trim();
    var desc=byId('v201-pay-desc').value.trim();
    var inst=byId('v201-pay-inst').value.trim();
    if(!n) return (typeof err==='function'?err('Method name is required.'):alert('Method name is required.'));
    if(!number) return (typeof err==='function'?err('Method number/info is required.'):alert('Method number/info is required.'));
    if(!inst) inst=defaultInstructionV201({name:n,number:number});
    if(id==null){
      paymentGateways.push({id:Date.now(),name:n,type:n.split(' ')[0]||'Misc',logo:logo||defaultPayLogoV201({name:n}),number:number.replace(/\n/g,'<br>'),description:desc,instructions:inst,active:true,isEditing:false});
      if(typeof toast==='function') toast('Payment method added');
    }else{
      var p=paymentGateways.find(function(x){return Number(x.id)===Number(id);});
      if(!p) return;
      p.name=n; p.type=n.split(' ')[0]||'Misc'; p.logo=logo||defaultPayLogoV201({name:n}); p.number=number.replace(/\n/g,'<br>'); p.description=desc; p.instructions=inst; p.isEditing=false;
      if(typeof toast==='function') toast('Payment method updated');
    }
    try{ if(typeof saveAll==='function') saveAll(); }catch(e){}
    if(typeof closeAdminModal==='function') closeAdminModal();
    refreshAdminNoJumpV201();
  };
  window.deletePayment=function(id){
    if(!confirm('Delete this payment method permanently?')) return;
    paymentGateways=(paymentGateways||[]).filter(function(x){return Number(x.id)!==Number(id);});
    try{ if(typeof saveAll==='function') saveAll(); }catch(e){}
    if(typeof toast==='function') toast('Payment method deleted');
    refreshAdminNoJumpV201();
  };
  window.togglePayment=function(id){
    var p=(paymentGateways||[]).find(function(x){return Number(x.id)===Number(id);});
    if(!p) return;
    p.active=!p.active;
    try{ if(typeof saveAll==='function') saveAll(); }catch(e){}
    refreshAdminNoJumpV201();
  };

  var oldLoadAll=window.loadAll;
  window.loadAll=function(){ if(typeof oldLoadAll==='function') oldLoadAll(); normalizePaymentsV201(); };
  document.addEventListener('DOMContentLoaded',function(){ try{normalizePaymentsV201();}catch(e){} });
})();

(function(){
  function escV22(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function attrV22(v){ if(typeof attr==='function') return attr(v); return escV22(v); }
  function upperV22(v){ return String(v||'').trim().toUpperCase(); }
  function menuIconV22(label,icon){
    var l=String(label||'').toLowerCase();
    if(l.includes('home')) return 'fas fa-house';
    if(l.includes('shop')) return 'fas fa-store';
    if(l.includes('reseller')) return 'fas fa-handshake';
    if(l.includes('blog')) return 'fas fa-book-open';
    if(l.includes('about')) return 'fas fa-circle-info';
    if(l.includes('login')||l.includes('register')||l.includes('profile')) return 'fas fa-user-circle';
    if(l.includes('cart')) return 'fas fa-shopping-bag';
    return (icon && String(icon).includes('fa-')) ? icon : 'fas fa-link';
  }
  function defaultMenuV22(){
    return [
      {id:2201,label:'HOME',icon:'fas fa-house',type:'page',target:'home',active:true},
      {id:2202,label:'SHOP',icon:'fas fa-store',type:'page',target:'shop',active:true},
      {id:2203,label:'RESELLER',icon:'fas fa-handshake',type:'page',target:'reseller',active:true},
      {id:2204,label:'BLOG',icon:'fas fa-book-open',type:'page',target:'blog',active:true},
      {id:2205,label:'ABOUT US',icon:'fas fa-circle-info',type:'page',target:'about',active:true},
      {id:2206,label:'LOGIN / REGISTER',icon:'fas fa-user-circle',type:'page',target:'auth',active:true,login:true}
    ];
  }
  window.ensureMenuV22=function(){
    try{ if(typeof ensureV161Config==='function') ensureV161Config(); }catch(e){}
    window.appConfig = window.appConfig || {};
    var banned=/^(proofs?|order tracking|product request)$/i;
    var existing=Array.isArray(appConfig.menuItems)?appConfig.menuItems:[];
    var byKey=new Map();
    defaultMenuV22().forEach(function(d){byKey.set(String(d.label).toLowerCase(),Object.assign({},d));});
    existing.forEach(function(m){
      if(!m) return;
      var label=String(m.label||'').trim();
      if(!label || banned.test(label)) return;
      if(/login|register|profile/i.test(label)) return; // keep one clean login button only
      var key=label.toLowerCase();
      if(!byKey.has(key)){
        var copy=Object.assign({},m);
        copy.id=copy.id||Date.now()+Math.floor(Math.random()*9999);
        copy.label=upperV22(label);
        copy.icon=menuIconV22(label,copy.icon);
        copy.active=copy.active!==false;
        byKey.set(key,copy);
      }else{
        // Preserve active setting for default buttons if admin changed it, but keep label/icon clean.
        var def=byKey.get(key);
        def.active=m.active!==false;
        def.target=m.target||def.target;
        def.type=m.type||def.type;
        byKey.set(key,def);
      }
    });
    appConfig.menuItems=Array.from(byKey.values()).map(function(m){
      m.label=upperV22(m.label);
      m.icon=menuIconV22(m.label,m.icon);
      if(/login|register/i.test(m.label)) m.login=true;
      return m;
    });
  };
  window.updateSidebarCategories=function(){
    var box=document.getElementById('sidebar-categories'); if(!box) return;
    var h='<div class="menu-v22-list">';
    h+='<button onclick="goToCategory(-1)" class="sidebar-row-v22"><span><i class="fas fa-layer-group"></i>ALL PRODUCTS</span><i class="fas fa-chevron-right chev-v22"></i></button>';
    (window.appCategories||[]).forEach(function(c,i){
      var ic=(typeof icon==='function')?icon(c):'fas fa-folder';
      h+='<button onclick="goToCategory('+i+')" class="sidebar-row-v22"><span><i class="'+attrV22(ic)+'"></i>'+escV22(upperV22(c))+'</span><i class="fas fa-chevron-right chev-v22"></i></button>';
    });
    h+='</div>';
    box.innerHTML=h;
  };
  window.updateSidebarMenuV161=function(){
    ensureMenuV22();
    var box=document.getElementById('sidebar-menu'); if(!box) return;
    var h='<div class="menu-v22-list">';
    (appConfig.menuItems||[]).filter(function(m){return m&&m.active!==false;}).forEach(function(m){
      h+='<button onclick="runMenuItemV22('+Number(m.id)+');toggleSidebar()" class="sidebar-row-v22 '+(m.login?'login':'')+'"><span><i class="'+attrV22(menuIconV22(m.label,m.icon))+'"></i>'+escV22(upperV22(m.label))+'</span><i class="fas fa-chevron-right chev-v22"></i></button>';
    });
    h+='</div>';
    box.innerHTML=h;
  };
  window.runMenuItemV22=function(id){
    ensureMenuV22();
    var m=(appConfig.menuItems||[]).find(function(x){return Number(x.id)===Number(id);});
    if(!m) return;
    var target=String(m.target||'').trim();
    if(m.type==='category'){
      var idx=(window.appCategories||[]).indexOf(target);
      if(typeof goToCategory==='function') goToCategory(idx<0?-1:idx);
      return;
    }
    if(m.type==='url' && target && !['#',''].includes(target)){
      window.open(target,'_blank','noopener,noreferrer');
      return;
    }
    if(['home','shop','cart','auth','admin'].includes(target)){
      if(typeof navigate==='function') navigate(target);
      return;
    }
    if(target==='about'){
      if(typeof renderAboutPageV161==='function') renderAboutPageV161();
      else if(typeof renderInfoPageV161==='function') renderInfoPageV161('about');
      else if(typeof navigate==='function') navigate('home');
      return;
    }
    if(target==='reseller'){
      if(typeof renderResellerPageV161==='function') renderResellerPageV161();
      else if(typeof renderInfoPageV161==='function') renderInfoPageV161('reseller');
      else if(typeof navigate==='function') navigate('home');
      return;
    }
    if(target==='blog'){
      if(typeof renderInfoPageV161==='function') renderInfoPageV161('blog');
      else if(typeof navigate==='function') navigate('home');
      return;
    }
    if(typeof navigate==='function') navigate('home');
  };
  window.switchSidebarTab=function(t){
    var cat=document.getElementById('sidebar-categories'), menu=document.getElementById('sidebar-menu'), bcat=document.getElementById('tab-btn-cat'), bmenu=document.getElementById('tab-btn-menu');
    if(cat) cat.classList.toggle('hidden',t!=='categories');
    if(menu) menu.classList.toggle('hidden',t==='categories');
    if(bcat) bcat.className=t==='categories'?'flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary':'flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
    if(bmenu) bmenu.className=t==='menu'?'flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary':'flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
    if(t==='menu') updateSidebarMenuV161(); else updateSidebarCategories();
  };
  var oldToggle=window.toggleSidebar;
  window.toggleSidebar=function(){
    var side=document.getElementById('sidebar'), over=document.getElementById('sidebar-overlay');
    if(side) side.classList.toggle('side-open');
    if(over) over.classList.toggle('hidden');
    updateSidebarCategories();
    updateSidebarMenuV161();
  };
  var oldLoad=window.loadAll;
  window.loadAll=function(){ if(typeof oldLoad==='function') oldLoad(); ensureMenuV22(); try{ if(typeof saveAll==='function') saveAll(); }catch(e){} };
  document.addEventListener('DOMContentLoaded',function(){
    try{ ensureMenuV22(); updateSidebarCategories(); updateSidebarMenuV161(); }catch(e){ console.warn('V22 menu init skipped',e); }
  });
})();

(function(){
  function E(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){
    if(typeof attr==='function') return attr(v);
    return E(v);
  }
  function byId(id){return document.getElementById(id);}
  function appRoot(){return byId('app-content');}

  /* Better product reveal: no more hidden products until bottom scroll */
  var v221Observer=null;
  function makeObserver(){
    if(!('IntersectionObserver' in window)) return null;
    if(v221Observer) v221Observer.disconnect();
    var root=appRoot()||null;
    v221Observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('show');
          try{v221Observer.unobserve(entry.target);}catch(e){}
        }
      });
    },{root:root,threshold:0,rootMargin:'260px 0px 900px 0px'});
    return v221Observer;
  }
  window.reveal=function(){
    requestAnimationFrame(function(){
      var cards=[].slice.call(document.querySelectorAll('.reveal-card'));
      if(!cards.length) return;
      var obs=makeObserver();
      cards.forEach(function(el,i){
        if(el.classList.contains('show')) return;
        if(i<14){
          setTimeout(function(){el.classList.add('show');},Math.min(i*32,360));
        }else if(obs){
          obs.observe(el);
        }else{
          setTimeout(function(){el.classList.add('show');},Math.min(i*28,650));
        }
      });
      /* Safety: if browser/scroll container misses an observer event, cards must not remain invisible forever. */
      setTimeout(function(){
        document.querySelectorAll('.reveal-card:not(.show)').forEach(function(el){
          var rect=el.getBoundingClientRect();
          if(rect.top < window.innerHeight + 1100) el.classList.add('show');
        });
      },700);
    });
  };
  var root=appRoot();
  if(root){
    var timer=null;
    root.addEventListener('scroll',function(){
      clearTimeout(timer);
      timer=setTimeout(function(){
        document.querySelectorAll('.reveal-card:not(.show)').forEach(function(el){
          var r=el.getBoundingClientRect();
          if(r.top < window.innerHeight + 780) el.classList.add('show');
        });
      },70);
    },{passive:true});
  }

  function cleanNumber(raw){
    var s=String(raw||'').replace(/<br\s*\/?>/gi,'\n').trim();
    var acc=s.match(/Account\s*:?\s*([0-9]+)/i);
    if(acc) return acc[1];
    var m=s.match(/[0-9]{5,}/);
    return m?m[0]:s;
  }
  function defaultPayLogo(p){
    var low=String((p&&p.name)||'').toLowerCase();
    if(low.includes('bkash')&&low.includes('merchant')) return 'https://i.postimg.cc/Ls2xMBd3/4899.jpg';
    if(low.includes('bkash')) return 'https://i.postimg.cc/d0w5KmMB/4888.jpg';
    if(low.includes('nagad')) return 'https://i.postimg.cc/cJ0FNMqc/4889.jpg';
    if(low.includes('rocket')) return 'https://i.postimg.cc/8CXXBJ37/4890-(1).jpg';
    if(low.includes('bank')||low.includes('dbbl')) return 'https://i.postimg.cc/d0w5KmMn/4891.jpg';
    if(low.includes('binance')) return 'https://i.postimg.cc/XvSTByRX/images.jpg';
    return 'https://placehold.co/200x120/eff6ff/3b82f6?text=PAY';
  }
  function defaultInstruction(p){
    var low=String((p&&p.name)||'').toLowerCase();
    if(low.includes('bkash')&&low.includes('merchant')) return 'নিচের নির্দেশনা দেখে বিকাশ পেমেন্ট সম্পন্ন করুন।\n1. *247# ডায়াল করুন অথবা অ্যাপে লগইন করুন।\n2. “Make Payment” নির্বাচন করুন।\n3. Receiver Number: {number} লিখুন।\n4. টাকার পরিমাণ লিখুন।\n5. bKash PIN দিয়ে নিশ্চিত করুন।\n6. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('bkash')) return 'নিচের নির্দেশনা দেখে বিকাশ সেন্ড মানি সম্পন্ন করুন।\n1. *247# ডায়াল করুন অথবা অ্যাপে লগইন করুন।\n2. “Send Money” নির্বাচন করুন।\n3. Receiver Number: {number} লিখুন।\n4. টাকার পরিমাণ লিখুন।\n5. bKash PIN দিয়ে নিশ্চিত করুন।\n6. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('nagad')) return 'নিচের নির্দেশনা দেখে নগদ সেন্ড মানি সম্পন্ন করুন।\n1. *167# ডায়াল করুন অথবা অ্যাপে লগইন করুন।\n2. “Send Money” নির্বাচন করুন।\n3. Receiver Number: {number} লিখুন।\n4. টাকার পরিমাণ লিখুন।\n5. Nagad PIN দিয়ে নিশ্চিত করুন।\n6. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('rocket')) return 'নিচের নির্দেশনা দেখে রকেট সেন্ড মানি সম্পন্ন করুন।\n1. *322# ডায়াল করুন অথবা অ্যাপে লগইন করুন।\n2. “Send Money” নির্বাচন করুন।\n3. Receiver Number: {number} লিখুন।\n4. টাকার পরিমাণ লিখুন।\n5. Rocket PIN দিয়ে নিশ্চিত করুন।\n6. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('bank')||low.includes('dbbl')) return 'নিচের নির্দেশনা দেখে ব্যাংক ট্রান্সফার সম্পন্ন করুন।\n1. অনলাইন ব্যাংকিং অথবা অ্যাপে লগইন করুন।\n2. “Fund Transfer” নির্বাচন করুন।\n3. Account Number: {number} লিখুন।\n4. Account Name: MOST ROKSNA BEGUM লিখুন।\n5. Branch: Dhap Branch সিলেক্ট করুন।\n6. টাকার পরিমাণ লিখুন।\n7. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n8. Order Place বাটনে ক্লিক করুন।';
    if(low.includes('binance')) return 'নিচের নির্দেশনা দেখে Binance Pay সম্পন্ন করুন।\n1. Binance অ্যাপে লগইন করুন।\n2. Pay / Send অপশনে যান।\n3. Binance ID: {number} লিখুন।\n4. ডলারে Amount লিখুন।\n5. Payment complete করে Transaction/Order ID লিখুন।\n6. স্ক্রিনশট আপলোড করুন।\n7. Order Place বাটনে ক্লিক করুন।';
    return 'নির্বাচিত পেমেন্ট মেথডে টাকা পাঠান।\n1. Receiver Number: {number} লিখুন।\n2. Amount + Transaction ID লিখুন এবং স্ক্রিনশট আপলোড করুন।\n3. Order Place বাটনে ক্লিক করুন।';
  }
  function refreshAdminKeepScroll(){
    var root=appRoot(), y=root?root.scrollTop:0;
    if(typeof renderAdminKeepV10==='function') renderAdminKeepV10();
    else if(typeof renderAdmin==='function') renderAdmin();
    setTimeout(function(){var r=appRoot(); if(r) r.scrollTop=y;},0);
  }
  function closePaymentEditor(){
    var m=byId('v221-payment-editor-modal');
    if(m) m.remove();
    var root=appRoot(); if(root) root.style.overflowY='auto';
  }
  window.closePaymentEditorV221=closePaymentEditor;
  function openPaymentEditor(id){
    var editing=id!=null;
    var p=editing?(paymentGateways||[]).find(function(x){return Number(x.id)===Number(id);}):null;
    if(editing&&!p){return typeof err==='function'?err('Payment method not found.'):alert('Payment method not found.');}
    p=p||{name:'',logo:'',number:'',description:'',instructions:''};
    var old=byId('v221-payment-editor-modal'); if(old) old.remove();
    var root=appRoot(); if(root) root.style.overflowY='hidden';
    var wrap=document.createElement('div');
    wrap.id='v221-payment-editor-modal';
    wrap.className='v221-pay-editor-modal';
    wrap.innerHTML='<div class="v221-pay-editor-head"><div class="v221-pay-editor-title"><i class="fas fa-money-bill-wave text-primary"></i> '+(editing?'Edit Payment Method':'Add Payment Method')+'</div><button onclick="closePaymentEditorV221()" class="v221-pay-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>'
      +'<div class="v221-pay-editor-body"><div class="v221-pay-editor-card">'
      +'<label class="v221-editor-label">Method Name</label><input id="v221-pay-name" class="v221-editor-field" placeholder="Enter Method Name" value="'+A(p.name||'')+'">'
      +'<label class="v221-editor-label">Method Photo Link</label><input id="v221-pay-logo" class="v221-editor-field" placeholder="Enter Photo Link" value="'+A(p.logo||defaultPayLogo(p))+'">'
      +'<label class="v221-editor-label">Method Number / Account Info</label><textarea id="v221-pay-number" rows="4" class="v221-editor-field" placeholder="Enter Number Or Account Info">'+E(String(p.number||'').replace(/<br\s*\/?>/gi,'\n'))+'</textarea>'
      +'<label class="v221-editor-label">Method Description</label><textarea id="v221-pay-desc" rows="3" class="v221-editor-field" placeholder="Enter Short Description">'+E(p.description||'')+'</textarea>'
      +'<label class="v221-editor-label">Instruction Box</label><textarea id="v221-pay-inst" rows="9" class="v221-editor-field" placeholder="Write payment instructions.">'+E(p.instructions||defaultInstruction(p))+'</textarea>'
      +''
      +'<div class="v221-editor-actions"><button onclick="closePaymentEditorV221()" class="v221-editor-cancel">Cancel</button><button onclick="savePaymentEditorV221('+(editing?Number(id):'null')+')" class="v221-editor-save">Save Method</button></div>'
      +'</div></div>';
    (byId('app-wrapper')||document.body).appendChild(wrap);
    setTimeout(function(){var inp=byId('v221-pay-name'); if(inp) inp.focus();},50);
  }
  window.addPayment=function(){openPaymentEditor(null);};
  window.editPayment=function(id){openPaymentEditor(id);};
  window.savePaymentEditorV221=function(id){
    var n=byId('v221-pay-name').value.trim();
    var logo=byId('v221-pay-logo').value.trim();
    var number=byId('v221-pay-number').value.trim();
    var desc=byId('v221-pay-desc').value.trim();
    var inst=byId('v221-pay-inst').value.trim();
    if(!n) return typeof err==='function'?err('Method name is required.'):alert('Method name is required.');
    if(!number) return typeof err==='function'?err('Method number/info is required.'):alert('Method number/info is required.');
    if(!inst) inst=defaultInstruction({name:n,number:number});
    if(id==null){
      paymentGateways.push({id:Date.now(),name:n,type:n.split(' ')[0]||'Misc',logo:logo||defaultPayLogo({name:n}),number:number.replace(/\n/g,'<br>'),description:desc,instructions:inst,active:true,isEditing:false});
      if(typeof toast==='function') toast('Payment method added');
    }else{
      var p=(paymentGateways||[]).find(function(x){return Number(x.id)===Number(id);});
      if(!p) return;
      p.name=n; p.type=n.split(' ')[0]||'Misc'; p.logo=logo||defaultPayLogo({name:n}); p.number=number.replace(/\n/g,'<br>'); p.description=desc; p.instructions=inst; p.isEditing=false;
      if(typeof toast==='function') toast('Payment method updated');
    }
    try{if(typeof saveAll==='function') saveAll();}catch(e){}
    closePaymentEditor();
    refreshAdminKeepScroll();
  };

  /* Keep checkout using full admin-added logo/instruction data */
  var prevPaymentMeta=window.paymentMeta;
  window.paymentMeta=function(p){
    if(p&&p.logo&&p.instructions){
      var low=String(p.name||'').toLowerCase();
      var label='Receiver Number', amountLabel='Amount (BDT)', amountCurrency='BDT', sub='Payment';
      if(low.includes('merchant')) sub='Make Payment';
      else if(low.includes('bkash')||low.includes('nagad')||low.includes('rocket')) sub='Send Money';
      if(low.includes('bank')||low.includes('dbbl')){label='Account Number'; sub='Bank Transfer';}
      if(low.includes('binance')){label='Binance ID'; amountLabel='Amount (USD)'; amountCurrency='USD'; sub='Binance Pay';}
      var num=cleanNumber(p.number);
      var inst=String(p.instructions||defaultInstruction(p)).replace(/\{number\}/g,num).replace(/\{method\}/g,p.name||'Payment').split(/\r?\n/).map(function(x){return x.trim();}).filter(Boolean).map(function(x){return x.replace(/^\d+\.\s*/,'');});
      return {logo:p.logo,sub:sub,label:label,num:num,inst:inst,amountLabel:amountLabel,amountCurrency:amountCurrency};
    }
    return typeof prevPaymentMeta==='function'?prevPaymentMeta(p):{logo:defaultPayLogo(p),sub:'Payment',label:'Receiver Number',num:cleanNumber(p&&p.number),inst:String(defaultInstruction(p)).split(/\r?\n/),amountLabel:'Amount (BDT)',amountCurrency:'BDT'};
  };
})();

(function(){
  function E(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){
    if(typeof attr==='function') return attr(v);
    return E(v);
  }
  function titleCaseV19Only(s){
    s=String(s||'').trim();
    if(!s) return 'Menu';
    var special={bd:'BD',ai:'AI',vpn:'VPN',id:'ID',dbbl:'DBBL'};
    return s.toLowerCase().split(/\s+/).map(function(w){return special[w]||w.charAt(0).toUpperCase()+w.slice(1);}).join(' ');
  }
  function cleanMenuIconV19Only(label,icon){
    var l=String(label||'').toLowerCase();
    if(l.includes('home')) return 'fas fa-house';
    if(l.includes('shop')) return 'fas fa-store';
    if(l.includes('reseller')) return 'fas fa-handshake';
    if(l.includes('blog')) return 'fas fa-book-open';
    if(l.includes('about')) return 'fas fa-circle-info';
    if(l.includes('login')||l.includes('register')||l.includes('profile')) return 'fas fa-user-circle';
    if(l.includes('cart')) return 'fas fa-shopping-bag';
    return icon&&String(icon).includes('fa-')?icon:'fas fa-link';
  }
  function getMenuItemsV19Only(){
    var defaults=[
      {id:301,label:'Home',icon:'fas fa-house',type:'page',target:'home',active:true},
      {id:302,label:'Shop',icon:'fas fa-store',type:'page',target:'shop',active:true},
      {id:303,label:'Reseller',icon:'fas fa-handshake',type:'page',target:'reseller',active:true},
      {id:304,label:'Blog',icon:'fas fa-book-open',type:'page',target:'blog',active:true},
      {id:305,label:'About Us',icon:'fas fa-circle-info',type:'page',target:'about',active:true},
      {id:306,label:'Login / Register',icon:'fas fa-user-circle',type:'page',target:'auth',active:true,login:true}
    ];
    var banned=/^(proofs?|order tracking|product request)$/i;
    var byKey=new Map();
    defaults.forEach(function(d){ byKey.set(String(d.label).toLowerCase(),Object.assign({},d)); });
    var existing=Array.isArray(window.appConfig&&appConfig.menuItems)?appConfig.menuItems:[];
    existing.forEach(function(m){
      if(!m) return;
      var label=String(m.label||'').trim();
      if(!label || banned.test(label)) return;
      if(/login|register|profile/i.test(label)) return;
      var key=label.toLowerCase();
      if(!byKey.has(key)){
        var copy=Object.assign({},m);
        copy.id=copy.id||Date.now()+Math.floor(Math.random()*9999);
        copy.label=titleCaseV19Only(label);
        copy.icon=cleanMenuIconV19Only(label,copy.icon);
        copy.active=copy.active!==false;
        byKey.set(key,copy);
      }else{
        var def=byKey.get(key);
        def.active=m.active!==false;
        def.type=m.type||def.type;
        def.target=m.target||def.target;
        byKey.set(key,def);
      }
    });
    return Array.from(byKey.values()).filter(function(m){return m&&m.active!==false;});
  }
  window.updateSidebarCategories=function(){
    var box=document.getElementById('sidebar-categories'); if(!box) return;
    var h='<button onclick="goToCategory(-1)" class="sidebar-cat-v161"><span><i class="fas fa-layer-group"></i>All Products</span><i class="fas fa-chevron-right chev"></i></button>';
    (window.appCategories||[]).forEach(function(c,i){
      var ic=(typeof icon==='function')?icon(c):'fas fa-folder';
      h+='<button onclick="goToCategory('+i+')" class="sidebar-cat-v161"><span><i class="'+A(ic)+'"></i>'+E(c)+'</span><i class="fas fa-chevron-right chev"></i></button>';
    });
    box.innerHTML=h;
  };
  window.updateSidebarMenuV161=function(){
    var box=document.getElementById('sidebar-menu'); if(!box) return;
    var h='<div class="menu-v161">';
    getMenuItemsV19Only().forEach(function(m){
      var iconCls=cleanMenuIconV19Only(m.label,m.icon);
      h+='<button onclick="runMenuItemV19Only('+Number(m.id)+');toggleSidebar()" class="menu-v161-item '+(m.login?'login':'')+'"><i class="'+A(iconCls)+'"></i><span>'+E(titleCaseV19Only(m.label||'Menu'))+'</span></button>';
    });
    h+='</div>';
    box.innerHTML=h;
  };
  window.runMenuItemV19Only=function(id){
    var m=getMenuItemsV19Only().find(function(x){return Number(x.id)===Number(id);});
    if(!m) return;
    var target=String(m.target||'').trim();
    if(m.type==='category'){
      var idx=(window.appCategories||[]).indexOf(target);
      if(typeof goToCategory==='function') goToCategory(idx<0?-1:idx);
      return;
    }
    if(m.type==='url' && target && target!=='#'){
      window.open(target,'_blank','noopener,noreferrer');
      return;
    }
    if(['home','shop','cart','auth','admin'].includes(target)){
      if(typeof navigate==='function') navigate(target);
      return;
    }
    if(target==='about'){
      if(typeof renderAboutPageV161==='function') renderAboutPageV161();
      else if(typeof renderInfoPageV161==='function') renderInfoPageV161('about');
      else if(typeof navigate==='function') navigate('home');
      return;
    }
    if(target==='reseller'){
      if(typeof renderResellerPageV161==='function') renderResellerPageV161();
      else if(typeof renderInfoPageV161==='function') renderInfoPageV161('reseller');
      else if(typeof navigate==='function') navigate('home');
      return;
    }
    if(target==='blog'){
      if(typeof renderInfoPageV161==='function') renderInfoPageV161('blog');
      else if(typeof navigate==='function') navigate('home');
      return;
    }
    if(typeof navigate==='function') navigate('home');
  };
  window.switchSidebarTab=function(t){
    var cat=document.getElementById('sidebar-categories'), menu=document.getElementById('sidebar-menu'), catBtn=document.getElementById('tab-btn-cat'), menuBtn=document.getElementById('tab-btn-menu');
    if(cat) cat.classList.toggle('hidden',t!=='categories');
    if(menu) menu.classList.toggle('hidden',t==='categories');
    var active='flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary';
    var normal='flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
    if(catBtn) catBtn.className=t==='categories'?active:normal;
    if(menuBtn) menuBtn.className=t==='menu'?active:normal;
    if(t==='menu') updateSidebarMenuV161();
    else updateSidebarCategories();
  };
  window.toggleSidebar=function(){
    var side=document.getElementById('sidebar'), over=document.getElementById('sidebar-overlay');
    if(side) side.classList.toggle('side-open');
    if(over) over.classList.toggle('hidden');
    updateSidebarCategories();
    updateSidebarMenuV161();
  };
  document.addEventListener('DOMContentLoaded',function(){
    try{ updateSidebarCategories(); updateSidebarMenuV161(); }catch(e){ console.warn('V22.2 menu restore skipped',e); }
  });
  try{ updateSidebarCategories(); updateSidebarMenuV161(); }catch(e){}
})();

(function(){
  function E(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){ if(typeof attr==='function') return attr(v); return E(v); }
  function titleCase(s){
    s=String(s||'').trim(); if(!s) return '';
    var keep={bd:'BD',ai:'AI',vpn:'VPN',id:'ID',dbbl:'DBBL',url:'URL'};
    return s.toLowerCase().split(/\s+/).map(function(w){return keep[w]||w.charAt(0).toUpperCase()+w.slice(1);}).join(' ');
  }
  function iconForMenu(label,ic){
    var l=String(label||'').toLowerCase();
    if(l.includes('home')) return 'fas fa-home';
    if(l.includes('shop')) return 'fas fa-store';
    if(l.includes('reseller')) return 'fas fa-handshake';
    if(l.includes('blog')) return 'fas fa-book-open';
    if(l.includes('about')) return 'fas fa-circle-info';
    if(l.includes('login')||l.includes('register')||l.includes('profile')) return 'fas fa-user';
    if(l.includes('cart')) return 'fas fa-shopping-bag';
    return (ic&&String(ic).includes('fa-'))?ic:'fas fa-link';
  }
  function getCats(){
    var out=[];
    function add(x){
      x=String(x||'').trim();
      if(!x || /^(all|all products)$/i.test(x)) return;
      if(!out.some(function(y){return y.toLowerCase()===x.toLowerCase();})) out.push(x);
    }
    try{ if(Array.isArray(appCategories)) appCategories.forEach(add); }catch(e){}
    try{ if(Array.isArray(allProducts)) allProducts.forEach(function(p){add(p&&p.cat);}); }catch(e){}
    try{ if(typeof rawDataString!=='undefined' && rawDataString) Object.keys(rawDataString).forEach(add); }catch(e){}
    if(out.length<2){['Streaming Service','AI ProductivityTools','Cloud Storage','Music service','Software & PC Key','VPN Services','Editing Tools'].forEach(add);}
    return out;
  }
  function getMenuItems(){
    var defaults=[
      {id:301,label:'Home',icon:'fas fa-home',type:'page',target:'home',active:true},
      {id:302,label:'Shop',icon:'fas fa-store',type:'page',target:'shop',active:true},
      {id:303,label:'Reseller',icon:'fas fa-handshake',type:'page',target:'reseller',active:true},
      {id:304,label:'Blog',icon:'fas fa-book-open',type:'page',target:'blog',active:true},
      {id:305,label:'About Us',icon:'fas fa-circle-info',type:'page',target:'about',active:true},
      {id:306,label:'Login / Register',icon:'fas fa-user',type:'page',target:'auth',active:true,login:true}
    ];
    var banned=/^(proofs?|order tracking|product request)$/i;
    var byKey={};
    defaults.forEach(function(d){byKey[d.label.toLowerCase()]=Object.assign({},d);});
    try{
      var arr=(appConfig&&Array.isArray(appConfig.menuItems))?appConfig.menuItems:[];
      arr.forEach(function(m){
        if(!m) return;
        var label=String(m.label||'').trim();
        if(!label || banned.test(label)) return;
        if(/login|register|profile/i.test(label)) return;
        var key=label.toLowerCase();
        if(!byKey[key]){
          var copy=Object.assign({},m);
          copy.id=copy.id||Date.now()+Math.floor(Math.random()*9999);
          copy.label=titleCase(label);
          copy.icon=iconForMenu(label,copy.icon);
          copy.active=copy.active!==false;
          byKey[key]=copy;
        }else{
          byKey[key].active=m.active!==false;
          byKey[key].type=m.type||byKey[key].type;
          byKey[key].target=m.target||byKey[key].target;
        }
      });
    }catch(e){}
    return Object.keys(byKey).map(function(k){return byKey[k];}).filter(function(m){return m&&m.active!==false;});
  }
  window.updateSidebarCategories=function(){
    var box=document.getElementById('sidebar-categories'); if(!box) return;
    var cats=getCats();
    try{ appCategories=cats.slice(); localStorage.setItem('userpanel_sg_categories',JSON.stringify(appCategories)); }catch(e){}
    var h='<button onclick="goToCategory(-1)" class="sidebar-cat-v161"><span><i class="fas fa-layer-group"></i>All Products</span><i class="fas fa-chevron-right chev"></i></button>';
    cats.forEach(function(c,i){
      var ic='fas fa-folder'; try{ if(typeof icon==='function') ic=icon(c); }catch(e){}
      h+='<button onclick="goToCategory('+i+')" class="sidebar-cat-v161"><span><i class="'+A(ic)+'"></i>'+E(c)+'</span><i class="fas fa-chevron-right chev"></i></button>';
    });
    box.innerHTML=h;
  };
  window.updateSidebarMenuV161=function(){
    var box=document.getElementById('sidebar-menu'); if(!box) return;
    var h='<div class="menu-v161">';
    getMenuItems().forEach(function(m){
      h+='<button onclick="runMenuItemV22Real('+Number(m.id)+');toggleSidebar()" class="menu-v161-item '+(m.login?'login':'')+'"><i class="'+A(iconForMenu(m.label,m.icon))+'"></i><span>'+E(titleCase(m.label))+'</span></button>';
    });
    h+='</div>'; box.innerHTML=h;
  };
  window.runMenuItemV22Real=function(id){
    var m=getMenuItems().find(function(x){return Number(x.id)===Number(id);}); if(!m) return;
    var target=String(m.target||'').trim();
    if(m.type==='category'){var idx=getCats().indexOf(target); if(typeof goToCategory==='function') goToCategory(idx<0?-1:idx); return;}
    if(m.type==='url' && target && target!=='#'){window.open(target,'_blank','noopener,noreferrer'); return;}
    if(['home','shop','cart','auth','admin'].includes(target)){ if(typeof navigate==='function') navigate(target); return; }
    if(target==='about'){ if(typeof renderAboutPageV161==='function') renderAboutPageV161(); else if(typeof renderInfoPageV161==='function') renderInfoPageV161('about'); else navigate('home'); return; }
    if(target==='reseller'){ if(typeof renderResellerPageV161==='function') renderResellerPageV161(); else if(typeof renderInfoPageV161==='function') renderInfoPageV161('reseller'); else navigate('home'); return; }
    if(target==='blog'){ if(typeof renderInfoPageV161==='function') renderInfoPageV161('blog'); else navigate('home'); return; }
    if(typeof navigate==='function') navigate('home');
  };
  window.switchSidebarTab=function(t){
    var cat=document.getElementById('sidebar-categories'), menu=document.getElementById('sidebar-menu'), catBtn=document.getElementById('tab-btn-cat'), menuBtn=document.getElementById('tab-btn-menu');
    if(cat) cat.classList.toggle('hidden',t!=='categories');
    if(menu) menu.classList.toggle('hidden',t==='categories');
    var active='flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary';
    var normal='flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
    if(catBtn) catBtn.className=t==='categories'?active:normal;
    if(menuBtn) menuBtn.className=t==='menu'?active:normal;
    if(t==='menu') updateSidebarMenuV161(); else updateSidebarCategories();
  };
  window.toggleSidebar=function(){
    var side=document.getElementById('sidebar'), over=document.getElementById('sidebar-overlay');
    if(side) side.classList.toggle('side-open');
    if(over) over.classList.toggle('hidden');
    updateSidebarCategories(); updateSidebarMenuV161();
  };
  document.addEventListener('DOMContentLoaded',function(){try{updateSidebarCategories(); updateSidebarMenuV161();}catch(e){console.warn(e);}});
  setTimeout(function(){try{updateSidebarCategories(); updateSidebarMenuV161();}catch(e){}},0);
})();

(function(){
  function E(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){ if(typeof attr==='function') return attr(v); return E(v); }
  function titleCase(s){
    s=String(s||'').trim();
    if(!s) return '';
    var keep={bd:'BD',ai:'AI',vpn:'VPN',pc:'PC',id:'ID',dbbl:'DBBL',url:'URL'};
    return s.toLowerCase().split(/\s+/).map(function(w){return keep[w]||w.charAt(0).toUpperCase()+w.slice(1);}).join(' ');
  }
  function iconForCategory(c){
    try{ if(typeof icon==='function') return icon(c); }catch(e){}
    var l=String(c||'').toLowerCase();
    if(l.includes('stream')) return 'fas fa-play-circle';
    if(l.includes('ai')) return 'fas fa-robot';
    if(l.includes('cloud')) return 'fas fa-cloud';
    if(l.includes('music')) return 'fas fa-music';
    if(l.includes('software')) return 'fas fa-key';
    if(l.includes('vpn')) return 'fas fa-shield-alt';
    if(l.includes('editing')) return 'fas fa-pen-nib';
    return 'fas fa-folder';
  }
  function iconForMenu(label,ic){
    var l=String(label||'').toLowerCase();
    if(l.includes('home')) return 'fas fa-home';
    if(l.includes('shop')) return 'fas fa-store';
    if(l.includes('reseller')) return 'fas fa-handshake';
    if(l.includes('blog')) return 'fas fa-book-open';
    if(l.includes('about')) return 'fas fa-circle-info';
    if(l.includes('login')||l.includes('register')||l.includes('profile')) return 'fas fa-user';
    if(l.includes('cart')) return 'fas fa-shopping-bag';
    return (ic&&String(ic).includes('fa-'))?ic:'fas fa-link';
  }
  function getCats(){
    var out=[];
    function add(x){
      x=String(x||'').trim();
      if(!x || /^(all|all products)$/i.test(x)) return;
      if(!out.some(function(y){return y.toLowerCase()===x.toLowerCase();})) out.push(x);
    }
    try{ if(Array.isArray(appCategories)) appCategories.forEach(add); }catch(e){}
    try{ if(Array.isArray(allProducts)) allProducts.forEach(function(p){add(p&&p.cat);}); }catch(e){}
    try{ if(typeof rawDataString!=='undefined' && rawDataString) Object.keys(rawDataString).forEach(add); }catch(e){}
    if(!out.length){['Streaming Service','AI ProductivityTools','Cloud Storage','Music service','Software & PC Key','VPN Services','Editing Tools'].forEach(add);}
    return out;
  }
  function getMenuItems(){
    var defaults=[
      {id:301,label:'Home',icon:'fas fa-home',type:'page',target:'home',active:true},
      {id:302,label:'Shop',icon:'fas fa-store',type:'page',target:'shop',active:true},
      {id:303,label:'Reseller',icon:'fas fa-handshake',type:'page',target:'reseller',active:true},
      {id:304,label:'Blog',icon:'fas fa-book-open',type:'page',target:'blog',active:true},
      {id:305,label:'About Us',icon:'fas fa-circle-info',type:'page',target:'about',active:true},
      {id:306,label:'Login / Register',icon:'fas fa-user',type:'page',target:'auth',active:true,login:true}
    ];
    var banned=/^(proofs?|order tracking|product request)$/i;
    var byKey={};
    defaults.forEach(function(d){byKey[d.label.toLowerCase()]=Object.assign({},d);});
    try{
      var arr=(appConfig&&Array.isArray(appConfig.menuItems))?appConfig.menuItems:[];
      arr.forEach(function(m){
        if(!m) return;
        var label=String(m.label||'').trim();
        if(!label || banned.test(label)) return;
        if(/login|register|profile/i.test(label)) return;
        var key=label.toLowerCase();
        if(!byKey[key]){
          var copy=Object.assign({},m);
          copy.id=copy.id||Date.now()+Math.floor(Math.random()*9999);
          copy.label=titleCase(label);
          copy.icon=iconForMenu(label,copy.icon);
          copy.active=copy.active!==false;
          byKey[key]=copy;
        }else{
          byKey[key].active=m.active!==false;
          byKey[key].type=m.type||byKey[key].type;
          byKey[key].target=m.target||byKey[key].target;
        }
      });
    }catch(e){}
    return Object.keys(byKey).map(function(k){return byKey[k];}).filter(function(m){return m&&m.active!==false;});
  }
  window.updateSidebarCategories=function(){
    var box=document.getElementById('sidebar-categories');
    if(!box) return;
    var cats=getCats();
    try{ appCategories=cats.slice(); localStorage.setItem('userpanel_sg_categories',JSON.stringify(appCategories)); }catch(e){}
    var h='<button onclick="goToCategory(-1)" class="sg-final-menu-row"><i class="fas fa-layer-group sg-icon"></i><span class="sg-label">All Products</span><i class="fas fa-chevron-right sg-chev"></i></button>';
    cats.forEach(function(c,i){
      h+='<button onclick="goToCategory('+i+')" class="sg-final-menu-row"><i class="'+A(iconForCategory(c))+' sg-icon"></i><span class="sg-label">'+E(c)+'</span><i class="fas fa-chevron-right sg-chev"></i></button>';
    });
    box.innerHTML=h;
  };
  window.updateSidebarMenuV161=function(){
    var box=document.getElementById('sidebar-menu');
    if(!box) return;
    var h='<div class="menu-v161">';
    getMenuItems().forEach(function(m){
      h+='<button onclick="runMenuItemSgFinal('+Number(m.id)+');toggleSidebar()" class="sg-final-menu-row '+(m.login?'sg-login':'')+'"><i class="'+A(iconForMenu(m.label,m.icon))+' sg-icon"></i><span class="sg-label">'+E(titleCase(m.label))+'</span><i class="fas fa-chevron-right sg-chev"></i></button>';
    });
    h+='</div>';
    box.innerHTML=h;
  };
  window.runMenuItemSgFinal=function(id){
    var m=getMenuItems().find(function(x){return Number(x.id)===Number(id);});
    if(!m) return;
    var target=String(m.target||'').trim();
    if(m.type==='category'){
      var idx=getCats().indexOf(target);
      if(typeof goToCategory==='function') goToCategory(idx<0?-1:idx);
      return;
    }
    if(m.type==='url' && target && target!=='#'){
      window.open(target,'_blank','noopener,noreferrer');
      return;
    }
    if(['home','shop','cart','auth','admin'].includes(target)){
      if(typeof navigate==='function') navigate(target);
      return;
    }
    if(target==='about'){
      if(typeof renderAboutPageV161==='function') renderAboutPageV161();
      else if(typeof renderInfoPageV161==='function') renderInfoPageV161('about');
      else navigate('home');
      return;
    }
    if(target==='reseller'){
      if(typeof renderResellerPageV161==='function') renderResellerPageV161();
      else if(typeof renderInfoPageV161==='function') renderInfoPageV161('reseller');
      else navigate('home');
      return;
    }
    if(target==='blog'){
      if(typeof renderInfoPageV161==='function') renderInfoPageV161('blog');
      else navigate('home');
      return;
    }
    if(typeof navigate==='function') navigate('home');
  };
  window.switchSidebarTab=function(t){
    var cat=document.getElementById('sidebar-categories'), menu=document.getElementById('sidebar-menu'), catBtn=document.getElementById('tab-btn-cat'), menuBtn=document.getElementById('tab-btn-menu');
    if(cat) cat.classList.toggle('hidden',t!=='categories');
    if(menu) menu.classList.toggle('hidden',t==='categories');
    var active='flex-1 py-4 text-sm font-bold text-primary border-b-2 border-primary';
    var normal='flex-1 py-4 text-sm font-bold text-gray-500 border-b-2 border-transparent';
    if(catBtn) catBtn.className=t==='categories'?active:normal;
    if(menuBtn) menuBtn.className=t==='menu'?active:normal;
    if(t==='menu') updateSidebarMenuV161(); else updateSidebarCategories();
  };
  window.toggleSidebar=function(){
    var side=document.getElementById('sidebar'), over=document.getElementById('sidebar-overlay');
    if(side) side.classList.toggle('side-open');
    if(over) over.classList.toggle('hidden');
    updateSidebarCategories();
    updateSidebarMenuV161();
  };
  document.addEventListener('DOMContentLoaded',function(){try{updateSidebarCategories();updateSidebarMenuV161();}catch(e){console.warn(e);}});
  setTimeout(function(){try{updateSidebarCategories();updateSidebarMenuV161();}catch(e){}},50);
})();
/* SG menu open final safety patch: make sidebar open/close independent of generated Tailwind arbitrary classes. */
(function(){
  function ensureSidebarContent(){
    try{ if(typeof updateSidebarCategories==='function') updateSidebarCategories(); }catch(e){}
    try{ if(typeof updateSidebarMenuV161==='function') updateSidebarMenuV161(); }catch(e){}
  }
  window.toggleSidebar = function(){
    var side=document.getElementById('sidebar');
    var over=document.getElementById('sidebar-overlay');
    if(!side) return;
    ensureSidebarContent();
    side.classList.toggle('side-open');
    if(over) over.classList.toggle('hidden', !side.classList.contains('side-open'));
  };
  window.openSidebar = function(){
    var side=document.getElementById('sidebar');
    var over=document.getElementById('sidebar-overlay');
    if(!side) return;
    ensureSidebarContent();
    side.classList.add('side-open');
    if(over) over.classList.remove('hidden');
  };
  window.closeSidebar = function(){
    var side=document.getElementById('sidebar');
    var over=document.getElementById('sidebar-overlay');
    if(side) side.classList.remove('side-open');
    if(over) over.classList.add('hidden');
  };
  document.addEventListener('DOMContentLoaded',function(){
    ensureSidebarContent();
    var side=document.getElementById('sidebar');
    if(side && !side.classList.contains('side-open')) side.style.transform='translateX(100%)';
  });
})();

/* SUBGALLERYBD1 FINAL MENU OPEN FIX
   Uses CSS translate directly so the sidebar cannot remain off-screen behind the overlay. */
(function(){
  function refreshSidebarContent(){
    try{ if(typeof updateSidebarCategories === 'function') updateSidebarCategories(); }catch(e){ console.warn('Category menu refresh failed', e); }
    try{ if(typeof updateSidebarMenuV161 === 'function') updateSidebarMenuV161(); }catch(e){ console.warn('Main menu refresh failed', e); }
  }
  function setSidebarState(open){
    var side = document.getElementById('sidebar');
    var over = document.getElementById('sidebar-overlay');
    if(!side) return;
    refreshSidebarContent();
    side.classList.toggle('side-open', !!open);
    side.style.translate = open ? '0 0' : '100% 0';
    side.style.transform = 'none';
    side.style.right = '0';
    side.style.top = '0';
    side.style.zIndex = '70';
    if(over){
      over.classList.toggle('hidden', !open);
      over.style.zIndex = '65';
      over.style.display = open ? 'block' : 'none';
    }
  }
  window.openSidebar = function(){ setSidebarState(true); };
  window.closeSidebar = function(){ setSidebarState(false); };
  window.toggleSidebar = function(){
    var side = document.getElementById('sidebar');
    setSidebarState(!(side && side.classList.contains('side-open')));
  };
  document.addEventListener('DOMContentLoaded', function(){
    refreshSidebarContent();
    setSidebarState(false);
  });
})();


/* ================= SG FINAL USER REQUEST PATCH 2026-05-08 ================= */
(function(){
  function E(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){
    if(typeof attr==='function') return attr(v);
    return E(v);
  }
  function getPluginColor(key,p){
    var k=String(key||'').toLowerCase(), n=String((p&&p.name)||'').toLowerCase(), l=String((p&&p.link)||'').toLowerCase();
    if(k.includes('telegram')||n.includes('telegram')||l.includes('t.me')) return '#229ED9';
    if(k.includes('whatsapp')||n.includes('whatsapp')||l.includes('wa.me')) return '#25D366';
    if(k.includes('messenger')||n.includes('messenger')||l.includes('m.me')) return '#0084FF';
    if(k.includes('call')||n.includes('call')||String((p&&p.link)||'').startsWith('tel:')) return '#14b8a6';
    return '#6b7280';
  }
  function getPluginClass(key,p){
    var k=String(key||'').toLowerCase(), n=String((p&&p.name)||'').toLowerCase(), l=String((p&&p.link)||'').toLowerCase();
    if(k.includes('telegram')||n.includes('telegram')||l.includes('t.me')) return 'sg-plugin-telegram';
    if(k.includes('whatsapp')||n.includes('whatsapp')||l.includes('wa.me')) return 'sg-plugin-whatsapp';
    if(k.includes('messenger')||n.includes('messenger')||l.includes('m.me')) return 'sg-plugin-messenger';
    if(k.includes('call')||n.includes('call')||String((p&&p.link)||'').startsWith('tel:')) return 'sg-plugin-call';
    return 'sg-plugin-other';
  }

  /* Re-render plugin buttons with official colors and centered icons. */
  var oldApplyConfig = window.applyConfig;
  window.applyConfig = function(){
    if(typeof oldApplyConfig === 'function') oldApplyConfig.apply(this, arguments);
    var menu=document.getElementById('help-menu');
    var help=document.getElementById('help-widget-container');
    if(!menu || !window.appConfig) return;
    var html='';
    Object.entries(appConfig.plugins||{}).forEach(function(entry){
      var key=entry[0], p=entry[1]||{};
      if(!p.active) return;
      var icon=p.icon || 'fas fa-link';
      html+='<a href="'+A(p.link||'#')+'" target="_blank" rel="noopener noreferrer" aria-label="'+A(p.name||key)+'" class="sg-plugin-btn widget-icon '+getPluginClass(key,p)+' w-12 h-12 rounded-full text-white text-xl shadow-lg" style="background:'+getPluginColor(key,p)+'"><i class="'+A(icon)+'"></i></a>';
    });
    menu.innerHTML=html;
    if(help) help.style.display=Object.values(appConfig.plugins||{}).some(function(p){return p&&p.active;})?'flex':'none';
    document.querySelectorAll('#help-menu i').forEach(function(i){i.style.transform='none';i.style.margin='0';i.style.lineHeight='1';});
  };

  /* Footer contact hit area: only the contact text/link is clickable. */
  window.footerContactLineV161 = function(c){
    c=c||{};
    var type=String(c.type||'').toLowerCase();
    var href=(typeof footerContactHrefV161==='function')?footerContactHrefV161(c):'#';
    var icon=(typeof footerContactIconV161==='function')?footerContactIconV161(c.type):'fas fa-link';
    var text=c.displayText||c.value||c.label||'Contact';
    var target=(type==='phone'||type==='call'||type==='email')?'_self':'_blank';
    return '<div class="footer-v161-contact-row"><i class="'+A(icon)+'"></i><span><b>'+E(c.label||'Contact')+':</b> <a class="footer-v161-contact-link" href="'+A(href)+'" target="'+target+'" rel="noopener noreferrer">'+E(text)+'</a></span></div>';
  };
  window.footerContactLineV15 = function(c){ return window.footerContactLineV161(c); };

  window.googleAuthNotice = function(){
    if(typeof toast==='function') toast('Google authentication button is ready for UI. Connect OAuth to enable live Google login.','info');
  };

  /* Auth page: Login/Sign Up selector first, Google button second, OR divider, then email/password form. */
  var oldRenderAuth = window.renderAuth;
  window.renderAuth = function(){
    try{ if(typeof slideTimer!=='undefined') clearInterval(slideTimer); }catch(e){}
    if((typeof isAdminLoggedIn!=='undefined') && isAdminLoggedIn){ if(typeof navigate==='function') navigate('admin'); return; }
    if((typeof isLoggedIn!=='undefined') && isLoggedIn && (typeof currentUser!=='undefined') && currentUser && typeof oldRenderAuth==='function'){
      oldRenderAuth.apply(this, arguments);
      return;
    }
    var log=((typeof authMode!=='undefined'?authMode:'login')||'login')==='login';
    var title=log?'Welcome Back':'Create Account';
    var helper=log?'Login or sign in with Google to track orders, save delivery details, and manage your account easily.':'Create your account or sign up with Google. After signup, you can login anytime to track your orders.';
    var googleText=log?'Sign in with Google':'Sign up with Google';
    var form = log
      ? '<input id="log-identifier" placeholder="Email or Phone Number" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="log-pass" type="password" placeholder="Password" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-4"><button onclick="processLogin()" class="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-lg"><i class="fas fa-right-to-bracket"></i> Login</button><div class="text-center"><button onclick="openForgotModalV15()" class="forgot-link-v15">Forgot password?</button></div><p class="text-center text-xs text-gray-500 mt-4">Don\'t have an account? <button onclick="switchAuthMode(\'register\')" class="text-primary font-bold">Sign Up Now</button></p>'
      : '<input id="reg-name" placeholder="Full Name" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="reg-phone" placeholder="WhatsApp Number" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="reg-email" type="email" placeholder="Email Address" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="reg-pass" type="password" placeholder="Create Password" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-4"><button onclick="processRegister()" class="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-lg"><i class="fas fa-magic"></i> Complete Sign Up</button><p class="text-center text-xs text-gray-500 mt-5">Already have an account? <button onclick="switchAuthMode(\'login\')" class="text-primary font-bold">Login Here</button></p>';
    var html='<div class="page-zoom bg-gray-50 min-h-full flex flex-col items-center justify-center px-4 py-4"><div class="w-full max-w-md bg-white rounded-3xl shadow-xl p-5 md:p-7 relative">'
      +'<button onclick="navigate(\'home\')" class="page-close-v161"><i class="fas fa-times"></i></button>'
      +'<div class="w-14 h-14 md:w-16 md:h-16 bg-purple-100 text-primary rounded-2xl flex items-center justify-center text-3xl mx-auto mt-4 mb-3"><i class="'+(log?'fas fa-fingerprint':'fas fa-user-plus')+'"></i></div>'
      +'<h2 class="text-xl md:text-2xl font-bold text-gray-800 text-center mb-1">'+E(title)+'</h2>'
      +'<p class="auth-helper-v15">'+E(helper)+'</p>'
      +'<div class="sg-auth-mode-tabs"><button onclick="switchAuthMode(\'login\')" class="'+(log?'active':'')+'"><i class="fas fa-right-to-bracket"></i> Login</button><button onclick="switchAuthMode(\'register\')" class="'+(!log?'active':'')+'"><i class="fas fa-user-plus"></i> Sign Up</button></div>'
      +'<button onclick="googleAuthNotice()" class="sg-google-btn"><span class="sg-google-g">G</span><span>'+E(googleText)+'</span></button>'
      +'<div class="sg-auth-divider"><span>or</span></div>'
      +form+'</div></div>';
    if(typeof setApp==='function') setApp(html); else if(window.app) app.innerHTML=html;
    try{ if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80); }catch(e){}
  };

  /* Payment screen state + spacing safety. */
  var oldRenderPaymentPage = window.renderPaymentPage;
  window.renderPaymentPage = function(){
    window.__sgCurrentScreen='payment';
    try{ currentView='payment'; if(typeof setupLayout==='function') setupLayout('cart'); }catch(e){}
    var out = (typeof oldRenderPaymentPage==='function') ? oldRenderPaymentPage.apply(this, arguments) : undefined;
    setTimeout(function(){
      document.querySelectorAll('.pay-card').forEach(function(card){card.style.overflow='visible';});
    },0);
    return out;
  };
  var oldRenderCart = window.renderCart;
  window.renderCart = function(){ window.__sgCurrentScreen='cart'; return typeof oldRenderCart==='function'?oldRenderCart.apply(this, arguments):undefined; };
  var oldNavigate = window.navigate;
  window.navigate = function(v){ window.__sgCurrentScreen=v; return typeof oldNavigate==='function'?oldNavigate.apply(this, arguments):undefined; };

  /* Soft pull-to-refresh: reload data and re-render the same screen, then restore scroll position. */
  function ensurePullIndicator(){
    var wrap=document.getElementById('app-wrapper');
    if(!wrap) return null;
    var el=document.getElementById('sg-pull-refresh');
    if(!el){
      el=document.createElement('div');
      el.id='sg-pull-refresh';
      el.className='sg-pull-refresh';
      el.innerHTML='<i class="fas fa-rotate-right"></i>';
      wrap.appendChild(el);
    }
    return el;
  }
  function renderSameScreen(savedY){
    var screen=window.__sgCurrentScreen || (typeof currentView!=='undefined'?currentView:'home') || 'home';
    try{ if(typeof loadAll==='function') loadAll(); }catch(e){}
    try{ if(typeof applyConfig==='function') applyConfig(); }catch(e){}
    try{ if(typeof updateBadges==='function') updateBadges(); }catch(e){}
    try{ if(typeof updateSidebarCategories==='function') updateSidebarCategories(); }catch(e){}
    try{ if(typeof updateSidebarMenuV161==='function') updateSidebarMenuV161(); }catch(e){}
    try{
      if(screen==='payment' && typeof renderPaymentPage==='function') renderPaymentPage();
      else if((screen==='product' || (typeof currentView!=='undefined' && currentView==='product')) && (typeof viewProd!=='undefined') && viewProd && typeof updateProduct==='function') updateProduct();
      else if(screen==='shop' && typeof renderShop==='function') renderShop();
      else if(screen==='cart' && typeof renderCart==='function') renderCart();
      else if(screen==='auth' && typeof renderAuth==='function') renderAuth();
      else if(screen==='admin' && typeof renderAdmin==='function') renderAdmin();
      else if(typeof renderHome==='function') { currentView='home'; renderHome(); }
    }catch(e){ console.warn('Refresh render failed', e); }
    setTimeout(function(){
      var sc=document.getElementById('app-content');
      if(sc) sc.scrollTo(0, Math.max(0, savedY||0));
      
    },40);
  }
  function initPullRefresh(){
    var sc=document.getElementById('app-content');
    if(!sc || sc.__sgPullRefreshReady) return;
    sc.__sgPullRefreshReady=true;
    var startY=0, startT=0, pulling=false, dist=0;
    var indicator=ensurePullIndicator();
    function blocked(target){
      if(!target) return false;
      if(document.getElementById('sidebar')?.classList.contains('side-open')) return true;
      if(document.querySelector('.modal:not(.hidden)')) return true;
      return !!target.closest('input,textarea,select,button,a,.file-box,.pay-card,.product-photo-box');
    }
    sc.addEventListener('touchstart',function(e){
      if(blocked(e.target)) return;
      if(sc.scrollTop<=0){ startY=e.touches[0].clientY; startT=Date.now(); pulling=true; dist=0; }
    },{passive:true});
    sc.addEventListener('touchmove',function(e){
      if(!pulling) return;
      dist=e.touches[0].clientY-startY;
      if(dist<=0){ if(indicator) indicator.classList.remove('show','ready'); return; }
      if(dist>18){
        /* no preventDefault: keep native mobile scroll safe */
        if(indicator){
          indicator.classList.add('show');
          indicator.classList.toggle('ready', dist>78 && (Date.now()-startT)>500);
          indicator.innerHTML=(dist>78 && (Date.now()-startT)>500)?'<i class="fas fa-rotate-right fa-spin"></i>':'<i class="fas fa-rotate-right"></i>';
        }
      }
    },{passive:false});
    sc.addEventListener('touchend',function(){
      if(!pulling) return;
      var ok=dist>78 && (Date.now()-startT)>500;
      pulling=false;
      if(indicator){indicator.classList.remove('ready'); indicator.innerHTML='<i class="fas fa-rotate-right fa-spin"></i>'; indicator.classList.toggle('show', ok);}
      if(ok){ var y=sc.scrollTop; setTimeout(function(){renderSameScreen(y); if(indicator) setTimeout(function(){indicator.classList.remove('show');},420);},180); }
      else if(indicator){ indicator.classList.remove('show'); }
    },{passive:true});
  }
  /* Native browser refresh requested: old custom pull refresh disabled. */
  setTimeout(function(){try{if(typeof applyConfig==='function') applyConfig();}catch(e){}},80);
})();

/* SG final binding sync for global function declarations. */
try{
  if(window.applyConfig) applyConfig = window.applyConfig;
  if(window.renderAuth) renderAuth = window.renderAuth;
  if(window.renderPaymentPage) renderPaymentPage = window.renderPaymentPage;
  if(window.renderCart) renderCart = window.renderCart;
  if(window.navigate) navigate = window.navigate;
  if(window.footerContactLineV161) footerContactLineV161 = window.footerContactLineV161;
  if(window.footerContactLineV15) footerContactLineV15 = window.footerContactLineV15;
}catch(e){console.warn('SG final binding sync skipped',e);}

/* SG footer contact href/icon correction for call type and exact link hit-area. */
(function(){
  function E(v){return (typeof esc==='function')?esc(v):String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function A(v){return (typeof attr==='function')?attr(v):E(v);}
  function href(c){
    var type=String((c&&c.type)||'').toLowerCase(), val=String((c&&c.value)||'').trim();
    if(type==='phone'||type==='call') return 'tel:'+val.replace(/\s+/g,'');
    if(type==='whatsapp'){var n=val.replace(/\D/g,''); if(n.startsWith('0')) n='88'+n; if(!n.startsWith('88')) n='88'+n; return 'https://wa.me/'+n;}
    if(type==='email') return 'mailto:'+val;
    if(type==='telegram') return val.startsWith('http')?val:'https://t.me/'+val.replace(/^@/,'');
    if(type==='facebook') return val.startsWith('http')?val:'https://facebook.com/'+val.replace(/^@/,'');
    if(type==='address') return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(val);
    return val.startsWith('http')?val:'#';
  }
  function icon(type){
    type=String(type||'').toLowerCase();
    if(type==='phone'||type==='call') return 'fas fa-phone';
    if(type==='whatsapp') return 'fab fa-whatsapp';
    if(type==='facebook') return 'fab fa-facebook-f';
    if(type==='email') return 'fas fa-envelope';
    if(type==='telegram') return 'fab fa-telegram-plane';
    if(type==='address') return 'fas fa-location-dot';
    return 'fas fa-link';
  }
  window.footerContactLineV161=function(c){
    c=c||{}; var type=String(c.type||'').toLowerCase(); var target=(type==='phone'||type==='call'||type==='email')?'_self':'_blank'; var text=c.displayText||c.value||c.label||'Contact';
    return '<div class="footer-v161-contact-row"><i class="'+A(icon(type))+'"></i><span><b>'+E(c.label||'Contact')+':</b> <a class="footer-v161-contact-link" href="'+A(href(c))+'" target="'+target+'" rel="noopener noreferrer">'+E(text)+'</a></span></div>';
  };
  window.footerContactLineV15=window.footerContactLineV161;
  try{footerContactLineV161=window.footerContactLineV161; footerContactLineV15=window.footerContactLineV15;}catch(e){}
})();


/* ================= SubGalleryBD_v1 FINAL UPDATE PATCH ================= */
(function(){
  function E(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){
    if(typeof attr==='function') return attr(v);
    return E(v).replace(/`/g,'&#96;');
  }
  function appRoot(){return document.getElementById('app-content') || (typeof app!=='undefined'?app:null);}
  function nowText(){try{return new Date().toLocaleDateString();}catch(e){return '';}}
  function googleLogo(){
    return '<svg class="sg-google-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c10 0 19-7.3 19-20 0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.1 0 9.8-1.9 13.3-5.1l-6.1-5.2C29.2 35.2 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.7l6.1 5.2C36.9 39.2 43 34.7 43 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  }
  function passwordField(id,placeholder,value,extra){
    return '<div class="sg-pass-wrap '+(extra||'')+'"><input id="'+A(id)+'" type="password" placeholder="'+A(placeholder)+'" value="'+A(value||'')+'" class="w-full bg-gray-50 border rounded-xl py-3 pl-4 pr-12 text-sm outline-none"><button type="button" onclick="togglePasswordV1(\''+A(id)+'\',this)" class="sg-pass-toggle" aria-label="Show password"><i class="far fa-eye"></i></button></div>';
  }
  window.togglePasswordV1=function(id,btn){
    var input=document.getElementById(id); if(!input) return;
    var show=input.type==='password'; input.type=show?'text':'password';
    var ic=btn&&btn.querySelector('i'); if(ic) ic.className=show?'far fa-eye-slash':'far fa-eye';
  };
  function updateSavedUser(u, oldEmail, oldPhone){
    if(!u) return;
    appCustomers=Array.isArray(appCustomers)?appCustomers:[];
    var idx=appCustomers.findIndex(function(c){return Number(c.id)===Number(u.id);});
    if(idx>=0) appCustomers[idx]=Object.assign({}, appCustomers[idx], u); else appCustomers.push(u);
    currentUser=Object.assign({}, currentUser||{}, u);
    var emails=Array.isArray(currentUser.previousEmails)?currentUser.previousEmails:[];
    var phones=Array.isArray(currentUser.previousPhones)?currentUser.previousPhones:[];
    if(oldEmail && oldEmail!==currentUser.email && !emails.includes(oldEmail)) emails.push(oldEmail);
    if(oldPhone && oldPhone!==currentUser.phone && !phones.includes(oldPhone)) phones.push(oldPhone);
    currentUser.previousEmails=emails; currentUser.previousPhones=phones;
    idx=appCustomers.findIndex(function(c){return Number(c.id)===Number(currentUser.id);});
    if(idx>=0) appCustomers[idx]=currentUser;
    try{localStorage.setItem('userpanel_sg_user',JSON.stringify(currentUser));}catch(e){}
    try{if(typeof saveAll==='function') saveAll();}catch(e){}
  }
  window.sgReadProfilePhoto=function(input){
    var file=input&&input.files&&input.files[0]; if(!file) return;
    if(!/^image\//.test(file.type||'')) return (typeof err==='function'?err('Please upload an image file.'):alert('Please upload an image file.'));
    var reader=new FileReader();
    reader.onload=function(){
      currentUser=currentUser||{}; currentUser.photo=String(reader.result||'');
      updateSavedUser(currentUser);
      if(typeof toast==='function') toast('Profile photo updated');
      renderAuth();
    };
    reader.readAsDataURL(file);
  };
  window.saveProfileV1=function(){
    if(!currentUser) return;
    var oldEmail=currentUser.email, oldPhone=currentUser.phone;
    var name=(document.getElementById('profile-name-v1')||{}).value?.trim()||'';
    var phone=typeof normalizePhone==='function'?normalizePhone((document.getElementById('profile-phone-v1')||{}).value?.trim()||''):((document.getElementById('profile-phone-v1')||{}).value||'').trim();
    var email=(document.getElementById('profile-email-v1')||{}).value?.trim()||'';
    var pass=(document.getElementById('profile-pass-v1')||{}).value?.trim()||'';
    if(typeof validName==='function' && !validName(name)) return err('Please enter a valid full name.');
    if(typeof validPhone==='function' && !validPhone(phone)) return err('Please enter a valid WhatsApp number.');
    if(typeof validEmail==='function' && !validEmail(email)) return err('Please enter a valid email.');
    if(pass.length<6) return err('Password must be at least 6 characters.');
    var duplicate=(appCustomers||[]).some(function(c){return Number(c.id)!==Number(currentUser.id) && (c.email===email || c.phone===phone);});
    if(duplicate) return err('Email or phone already exists.');
    updateSavedUser(Object.assign({}, currentUser, {name:name,phone:phone,email:emailss}), oldEmail, oldPhone);
    if(typeof toast==='function') toast('Profile updated successfully');
    renderAuth();
  };
  function getUserOrdersV1(){
    var local=[]; try{local=safe('userpanel_myLocalOrders',[]);}catch(e){}
    var emails=[currentUser&&currentUser.email].concat((currentUser&&currentUser.previousEmails)||[]).filter(Boolean);
    var phones=[currentUser&&currentUser.phone].concat((currentUser&&currentUser.previousPhones)||[]).filter(Boolean);
    var seen={};
    return (adminOrders||[]).concat(local||[]).filter(function(o){
      if(!o||seen[o.id]) return false;
      var ok=emails.includes(o.email)||emails.includes(o.userEmail)||phones.includes(o.phone)||phones.includes(o.userPhone);
      if(ok){seen[o.id]=true; return true;}
      return false;
    }).sort(function(a,b){return Number(b.id||0)-Number(a.id||0);});
  }
  function syncLocalOrderV1(id, updater){
    var changed=false;
    (adminOrders||[]).forEach(function(o){if(Number(o.id)===Number(id)){updater(o); changed=true;}});
    try{
      var local=safe('userpanel_myLocalOrders',[]);
      local.forEach(function(o){if(Number(o.id)===Number(id)){updater(o); changed=true;}});
      localStorage.setItem('userpanel_myLocalOrders',JSON.stringify(local));
    }catch(e){}
    try{if(typeof saveAll==='function') saveAll();}catch(e){}
    return changed;
  }
  window.requestCancelOrderV1=function(id){
    var ok=syncLocalOrderV1(id,function(o){o.cancelRequest=true;o.cancelRequestedAt=nowText();o.cancelRequestBy='Customer';});
    if(ok){ if(typeof toast==='function') toast('Cancel request sent'); renderAuth(); }
  };
  window.approveFakeRequestV1=function(id){
    var ok=syncLocalOrderV1(id,function(o){o.status='Fake';o.cancelRequest=false;o.fakeApprovedAt=nowText();});
    if(ok){ if(typeof toast==='function') toast('Order marked as fake'); if(typeof renderAdmin==='function') renderAdmin(); }
  };
  var oldChangeStatus=window.changeOrderStatus;
  window.changeOrderStatus=function(id,s){
    var ok=syncLocalOrderV1(id,function(o){o.status=s;if(s==='Fake')o.cancelRequest=false;});
    if(!ok && typeof oldChangeStatus==='function') return oldChangeStatus(id,s);
    if(typeof toast==='function') toast('Order status updated');
    if(typeof renderAdmin==='function') renderAdmin();
  };
  try{changeOrderStatus=window.changeOrderStatus;}catch(e){}

  window.processRegister=function(){
    var n=(document.getElementById('reg-name')||{}).value?.trim()||'',
        p=typeof normalizePhone==='function'?normalizePhone((document.getElementById('reg-phone')||{}).value?.trim()||''):((document.getElementById('reg-phone')||{}).value||'').trim(),
        e=(document.getElementById('reg-email')||{}).value?.trim()||'',
        pw=(document.getElementById('reg-pass')||{}).value?.trim()||'';
    if(typeof validName==='function' && !validName(n)) return err('Please enter a valid full name.');
    if(typeof validPhone==='function' && !validPhone(p)) return err('Please enter a valid WhatsApp number.');
    if(typeof validEmail==='function' && (!validEmail(e)||!e)) return err('Please enter a valid email.');
    if(pw.length<6) return err('Password must be at least 6 characters.');
    if(e===appConfig.adminEmail) return err('This email is reserved for admin.');
    if((appCustomers||[]).find(function(c){return c.email===e||c.phone===p;})) return err('Email or phone already exists.');
    var u={id:Date.now(),name:n,phone:p,email:e,photo:'',previousEmails:[],previousPhones:[],isEditing:false};
    appCustomers.push(u); currentUser=u; isLoggedIn=true;
    try{localStorage.setItem('userpanel_sg_user',JSON.stringify(u));}catch(x){}
    try{if(typeof saveAll==='function') saveAll();}catch(x){}
    if(typeof toast==='function') toast('Account created successfully');
    renderAuth();
  };
  try{processRegister=window.processRegister;}catch(e){}

  window.googleAuthNotice=function(){
    if(typeof toast==='function') toast('Google authentication button is ready for UI. Connect OAuth to enable live Google login.','info');
  };

  function renderProfileV1(){
    var u=currentUser||{};
    var photo=u.photo?'<img src="'+A(u.photo)+'" alt="Profile" class="sg-profile-img">':'<div class="sg-profile-img sg-profile-empty"><i class="fas fa-user"></i></div>';
    var orders=getUserOrdersV1();
    var orderHtml=orders.length?orders.map(function(o){
      var canReq=o.status!=='Delivered' && o.status!=='Cancelled' && o.status!=='Fake' && !o.cancelRequest;
      var badge=o.cancelRequest?'Cancel Requested':(o.status||'Pending');
      var items=(o.items||[]).map(function(i){return '<span>'+E(i.name||'Product')+' ('+E(i.duration||'')+') x'+(Number(i.qty)||1)+'</span>';}).join('');
      return '<div class="sg-order-card"><div class="sg-order-top"><b>Order #'+E(o.id)+'</b><span class="'+(o.cancelRequest?'req':'')+'">'+E(badge)+'</span></div><div class="sg-order-meta"><span>Date: '+E(o.date||'')+'</span><b>৳'+(Number(o.total)||0)+'</b></div><div class="sg-order-items">'+items+'</div><div class="sg-order-actions"><button onclick="requestCancelOrderV1('+Number(o.id)+')" '+(canReq?'':'disabled')+'><i class="fas fa-ban"></i> Cancel Request</button></div></div>';
    }).join(''):'<div class="sg-empty-orders">No orders found yet.</div>';
    var html='<div class="sg-profile-page page-zoom"><div class="sg-profile-hero"><button onclick="navigate(\'home\')" class="sg-profile-back"><i class="fas fa-arrow-left"></i></button><button onclick="logout()" class="sg-profile-logout">Logout</button><div class="sg-photo-wrap">'+photo+'<label class="sg-photo-upload"><i class="fas fa-camera"></i><input type="file" accept="image/*" onchange="sgReadProfilePhoto(this)"></label></div><h2>'+E(u.name||'User Profile')+'</h2><p>'+E(u.phone||'')+' | '+E(u.email||'')+'</p></div><div class="sg-profile-body"><div class="sg-profile-card"><h3><i class="fas fa-user-pen text-primary"></i> Edit Profile</h3><div class="sg-profile-grid"><input id="profile-name-v1" class="inputx" placeholder="Full Name" value="'+A(u.name||'')+'"><input id="profile-phone-v1" class="inputx" placeholder="WhatsApp Number" value="'+A(u.phone||'')+'"><input id="profile-email-v1" class="inputx" placeholder="Email Address" value="'+A(u.email||'')+'">'+passwordField('profile-pass-v1','Password',u.password||'','')+'</div><button onclick="saveProfileV1()" class="main-btn sg-profile-save"><i class="fas fa-save"></i> Save Changes</button></div><div class="sg-profile-card"><h3><i class="fas fa-truck-fast text-primary"></i> Order Tracking</h3><div class="sg-order-list">'+orderHtml+'</div></div></div></div>'+(typeof footer==='function'?footer():'');
    if(typeof setApp==='function') setApp(html); else {var r=appRoot(); if(r) r.innerHTML=html;}
    try{if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80);}catch(e){}
  }

  window.renderAuth=function(){
    try{ if(typeof slideTimer!=='undefined') clearInterval(slideTimer); }catch(e){}
    if((typeof isAdminLoggedIn!=='undefined') && isAdminLoggedIn){ if(typeof navigate==='function') navigate('admin'); return; }
    if((typeof isLoggedIn!=='undefined') && isLoggedIn && currentUser){ return renderProfileV1(); }
    var log=((typeof authMode!=='undefined'?authMode:'login')||'login')==='login';
    var title=log?'Welcome Back':'Create Account';
    var helper=log?'Login or sign in with Google to track orders, save delivery details, and manage your account easily.':'Create your account or sign up with Google. After signup, you can login anytime to track your orders.';
    var googleText=log?'Sign in with Google':'Sign up with Google';
    var form=log
      ? '<input id="log-identifier" placeholder="Email or Phone Number" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3">'+passwordField('log-pass','Password','','mb-4')+'<button onclick="processLogin()" class="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-lg"><i class="fas fa-right-to-bracket"></i> Login</button><div class="text-center"><button onclick="openForgotModalV15()" class="forgot-link-v15">Forgot password?</button></div><p class="text-center text-xs text-gray-500 mt-4">Don\'t have an account? <button onclick="switchAuthMode(\'register\')" class="text-primary font-bold">Sign Up Now</button></p>'
      : '<input id="reg-name" placeholder="Full Name" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="reg-phone" placeholder="WhatsApp Number" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3"><input id="reg-email" type="email" placeholder="Email Address" class="w-full bg-gray-50 border rounded-xl py-3 px-4 text-sm outline-none mb-3">'+passwordField('reg-pass','Create Password','','mb-4')+'<button onclick="processRegister()" class="w-full bg-primary text-white font-bold py-3 rounded-xl shadow-lg"><i class="fas fa-magic"></i> Complete Sign Up</button><p class="text-center text-xs text-gray-500 mt-5">Already have an account? <button onclick="switchAuthMode(\'login\')" class="text-primary font-bold">Login Here</button></p>';
    var html='<div class="page-zoom bg-gray-50 min-h-full flex flex-col items-center justify-center px-4 py-4"><div class="w-full max-w-md bg-white rounded-3xl shadow-xl p-5 md:p-7 relative"><button onclick="navigate(\'home\')" class="page-close-v161"><i class="fas fa-times"></i></button><div class="w-14 h-14 md:w-16 md:h-16 bg-purple-100 text-primary rounded-2xl flex items-center justify-center text-3xl mx-auto mt-4 mb-3"><i class="'+(log?'fas fa-fingerprint':'fas fa-user-plus')+'"></i></div><h2 class="text-xl md:text-2xl font-bold text-gray-800 text-center mb-1">'+E(title)+'</h2><p class="auth-helper-v15">'+E(helper)+'</p><div class="sg-auth-mode-tabs"><button onclick="switchAuthMode(\'login\')" class="'+(log?'active':'')+'"><i class="fas fa-right-to-bracket"></i> Login</button><button onclick="switchAuthMode(\'register\')" class="'+(!log?'active':'')+'"><i class="fas fa-user-plus"></i> Sign Up</button></div><button onclick="googleAuthNotice()" class="sg-google-btn"><span class="sg-google-mark">'+googleLogo()+'</span><span>'+E(googleText)+'</span></button><div class="sg-auth-divider"><span>or</span></div>'+form+'</div></div>';
    if(typeof setApp==='function') setApp(html); else {var root=appRoot(); if(root) root.innerHTML=html;}
    try{if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80);}catch(e){}
  };
  try{renderAuth=window.renderAuth;}catch(e){}

  /* Native-like pull refresh: no toast text, only compact spinner, stays on the current screen. */
  function sameScreenRefresh(savedY){
    var screen=window.__sgCurrentScreen || (typeof currentView!=='undefined'?currentView:'home') || 'home';
    try{ if(typeof loadAll==='function') loadAll(); }catch(e){}
    try{ if(typeof applyConfig==='function') applyConfig(); }catch(e){}
    try{
      if(screen==='payment' && typeof renderPaymentPage==='function') renderPaymentPage();
      else if(screen==='product' || (typeof currentView!=='undefined'&&currentView==='product')){ if(typeof updateProduct==='function') updateProduct(); }
      else if(screen==='shop' && typeof renderShop==='function') renderShop();
      else if(screen==='cart' && typeof renderCart==='function') renderCart();
      else if(screen==='auth' && typeof renderAuth==='function') renderAuth();
      else if(screen==='admin' && typeof renderAdmin==='function') renderAdmin();
      else if(typeof renderHome==='function') renderHome();
    }catch(e){console.warn('Refresh render failed',e);}
    setTimeout(function(){var root=appRoot(); if(root) root.scrollTo(0,Math.max(0,savedY||0));},40);
  }
  function initNativePullV1(){
    var sc=appRoot(), wrap=document.getElementById('app-wrapper'); if(!sc||!wrap||sc.__nativePullV1) return; sc.__nativePullV1=true;
    var ind=document.getElementById('sg-native-refresh');
    if(!ind){ind=document.createElement('div'); ind.id='sg-native-refresh'; ind.innerHTML='<span></span>'; wrap.appendChild(ind);}
    var start=0, dist=0, pulling=false, saved=0;
    function blocked(t){return !t || document.querySelector('.modal:not(.hidden)') || document.getElementById('sidebar')?.classList.contains('side-open') || !!t.closest('input,textarea,select,button,a,.file-box,.pay-card');}
    sc.addEventListener('touchstart',function(e){ if(blocked(e.target)) return; if(sc.scrollTop<=0){pulling=true; start=e.touches[0].clientY; dist=0; saved=sc.scrollTop||0;} },true);
    sc.addEventListener('touchmove',function(e){ if(!pulling) return; dist=e.touches[0].clientY-start; if(dist<=0){ind.classList.remove('show','ready'); return;} if(dist>10){/* no preventDefault */ ind.classList.add('show'); ind.style.transform='translateX(-50%) translateY('+Math.min(dist*0.38,46)+'px)'; ind.classList.toggle('ready',dist>74);} },{capture:true,passive:false});
    sc.addEventListener('touchend',function(e){ if(!pulling) return; var ok=dist>74; pulling=false; if(ok){ind.classList.add('loading','show'); ind.style.transform='translateX(-50%) translateY(46px)'; setTimeout(function(){sameScreenRefresh(saved); ind.classList.remove('show','ready','loading'); ind.style.transform='translateX(-50%) translateY(-120%)';},260);} else {ind.classList.remove('show','ready','loading'); ind.style.transform='translateX(-50%) translateY(-120%)';} },true);
  }
  /* Old native-like pull refresh disabled. */
  /* Old native-like pull refresh timer disabled. */

  function ensureContentV1(){
    try{ if(typeof ensureSiteConfig==='function') ensureSiteConfig(); }catch(e){}
    appConfig.footerInfo=appConfig.footerInfo||{};
    appConfig.footerInfo.policies=appConfig.footerInfo.policies||{};
    appConfig.footerInfo.policies.delivery={title:'Delivery Information',active:true,body:'SubGallery BD sells digital subscriptions, software access, cloud storage, VPN, music, streaming, and productivity services. After a successful order and payment verification, delivery details are sent to the customer\'s WhatsApp number or email. Most orders are processed within a few minutes, but manual verification or provider-side delays may take longer. No physical shipping is required for digital products. Customers should keep their payment transaction ID and screenshot until the subscription is delivered.'};
    appConfig.footerInfo.policies.privacy={title:'Privacy Policy',active:true,body:'We collect only the information needed to process and support your order: name, WhatsApp number, email address, payment method, transaction ID, and uploaded payment proof. This information is used for order confirmation, delivery, support, and fraud prevention. We do not sell customer information. Access to order information is limited to the store administrator. Customers should avoid sharing account credentials or personal OTP codes through public comments or unknown links.'};
    appConfig.footerInfo.policies.terms={title:'Terms & Condition',active:true,body:'By placing an order, customers agree to provide correct contact and payment information. Digital subscription access is provided according to the selected package duration and product rules. Customers must not change passwords, recovery information, family/group settings, or subscription ownership unless support allows it. Warranty or replacement support may be void if product rules are broken, access is shared beyond the allowed limit, or the account is misused.'};
    appConfig.footerInfo.policies.return={title:'Order & Return',active:true,body:'Because subscriptions and digital services are delivered electronically, completed and working orders are not normally refundable. If a delivered product does not work, customers should contact support with order ID, transaction ID, screenshot, and issue details. We will try to fix the issue or provide a replacement according to the product warranty. If the order cannot be delivered or replaced after verification, refund or cancellation can be handled by support. Customers can submit a cancel request from the profile order tracking section before final delivery.'};
  }
  var loadAllBeforeSGBDV1=typeof loadAll==='function'?loadAll:null;
  if(loadAllBeforeSGBDV1){
    loadAll=function(){ loadAllBeforeSGBDV1(); ensureContentV1(); };
  }
  ensureContentV1();

  function renderBlogV1(){
    previousView=currentView; currentView='blog'; if(typeof setupLayout==='function') setupLayout('blog');
    var posts=[
      ['Streaming Subscriptions','Choose plans based on screen count, content library, renewal period, and support availability. A clear plan reduces confusion after purchase.','fas fa-tv'],
      ['Productivity Tools','AI, grammar, design, meeting, and document tools help students, freelancers, and teams work faster when the correct package is selected.','fas fa-wand-magic-sparkles'],
      ['Secure Digital Delivery','Always keep your order ID, transaction ID, and payment screenshot. These details help support verify and deliver your subscription quickly.','fas fa-shield-halved'],
      ['Subscription Care','Do not change passwords or recovery settings unless the product instruction allows it. Following rules keeps warranty active.','fas fa-circle-check']
    ];
    var html='<div class="sg-blog-page page-zoom"><section class="sg-blog-hero"><button onclick="navigate(\'home\')" class="page-close-v161"><i class="fas fa-times"></i></button><span>SubGallery BD Blog</span><h1>Digital Subscription Guide & Updates</h1><p>Helpful guides for choosing, using, and managing premium digital subscriptions safely.</p></section><section class="sg-blog-feature"><div><h2>How to choose the right digital subscription</h2><p>Before buying any subscription, check the package duration, delivery method, allowed usage, support rules, and renewal option. A good subscription store should make payment, delivery, and warranty rules easy to understand.</p></div><div class="sg-blog-feature-icon"><i class="fas fa-layer-group"></i></div></section><section class="sg-blog-grid">'+posts.map(function(p){return '<article class="sg-blog-card"><i class="'+p[2]+'"></i><h3>'+E(p[0])+'</h3><p>'+E(p[1])+'</p></article>';}).join('')+'</section><section class="sg-blog-note"><h3>Customer Reminder</h3><p>For fastest support, always provide your order ID, WhatsApp number, selected product, and transaction ID when contacting SubGallery BD.</p></section></div>'+(typeof footer==='function'?footer():'');
    var root=appRoot(); if(root){root.innerHTML=html; root.scrollTo(0,0);} 
    try{if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80);}catch(e){}
  }
  function renderPolicyPageV1(type){
    ensureContentV1();
    var p=(appConfig.footerInfo&&appConfig.footerInfo.policies&&appConfig.footerInfo.policies[type])||{};
    previousView=currentView; currentView='policy'; if(typeof setupLayout==='function') setupLayout('policy');
    var icons={delivery:'fas fa-truck-fast',privacy:'fas fa-user-shield',terms:'fas fa-file-contract',return:'fas fa-rotate-left'};
    var title=p.title||'Information', body=p.body||'';
    var points=String(body).split(/(?<=\.)\s+/).filter(Boolean).slice(0,6);
    var html='<div class="sg-policy-page page-zoom"><button onclick="navigate(\'home\')" class="page-close-v161"><i class="fas fa-times"></i></button><div class="sg-policy-head"><i class="'+(icons[type]||'fas fa-circle-info')+'"></i><span>SubGallery BD</span><h1>'+E(title)+'</h1><p>Professional information for digital subscription customers.</p></div><div class="sg-policy-card"><p class="sg-policy-lead">'+E(body)+'</p><div class="sg-policy-points">'+points.map(function(x,i){return '<div><b>0'+(i+1)+'</b><span>'+E(x)+'</span></div>';}).join('')+'</div></div></div>'+(typeof footer==='function'?footer():'');
    var root=appRoot(); if(root){root.innerHTML=html; root.scrollTo(0,0);} 
    try{if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80);}catch(e){}
  }
  window.policy=function(type){return renderPolicyPageV1(type);};
  try{policy=window.policy;}catch(e){}
  var oldInfoV1=window.renderInfoPageV161;
  window.renderInfoPageV161=function(kind){
    if(kind==='blog') return renderBlogV1();
    if(kind==='about' && typeof renderAboutPageV161==='function') return renderAboutPageV161();
    if(kind==='reseller' && typeof renderResellerPageV161==='function') return renderResellerPageV161();
    return typeof oldInfoV1==='function'?oldInfoV1(kind):undefined;
  };
  window.renderInfoPageV15=function(k){return window.renderInfoPageV161(k);};
  window.renderInfoPageV14=function(k){return window.renderInfoPageV161(k);};
  try{renderInfoPageV161=window.renderInfoPageV161; renderInfoPageV15=window.renderInfoPageV15; renderInfoPageV14=window.renderInfoPageV14;}catch(e){}

  window.dashboardAdminHTML=function(){
    var totalO=(adminOrders||[]).length,
        pending=(adminOrders||[]).filter(function(o){return o.status==='Pending';}).length,
        processing=(adminOrders||[]).filter(function(o){return o.status==='Processing';}).length,
        delivered=(adminOrders||[]).filter(function(o){return o.status==='Delivered';}).length,
        cancelled=(adminOrders||[]).filter(function(o){return o.status==='Cancelled';}).length,
        fake=(adminOrders||[]).filter(function(o){return o.status==='Fake'||o.cancelRequest;}).length;
    var stock=(allProducts||[]).filter(function(p){return p.stockStatus==='stock';}).length,
        sold=(allProducts||[]).filter(function(p){return p.stockStatus==='soldout';}).length;
    return '<div class="admin-card"><div class="admin-title"><i class="fas fa-receipt text-primary"></i> Order Information</div><div class="admin-grid">'+stat('Total Order',totalO,"filterOrders('All')",'linear-gradient(135deg,#eff6ff,#dbeafe)')+stat('Pending Order',pending,"filterOrders('Pending')",'linear-gradient(135deg,#fffbeb,#fef3c7)')+stat('Processing Order',processing,"filterOrders('Processing')",'linear-gradient(135deg,#eef2ff,#e0e7ff)')+stat('Delivered Order',delivered,"filterOrders('Delivered')",'linear-gradient(135deg,#ecfdf5,#d1fae5)')+stat('Cancel Order',cancelled,"filterOrders('Cancelled')",'linear-gradient(135deg,#f8fafc,#e2e8f0)')+stat('Fake Order',fake,"filterOrders('Fake')",'linear-gradient(135deg,#fff1f2,#fee2e2)')+'</div></div><div class="admin-card"><div class="admin-title"><i class="fas fa-box text-primary"></i> Product Information</div><div class="admin-grid">'+stat('Total Product',(allProducts||[]).length,"setProductFilterV5('all')",'linear-gradient(135deg,#faf5ff,#f3e8ff)')+stat('Stock Product',stock,"setProductFilterV5('stock')",'linear-gradient(135deg,#ecfdf5,#d1fae5)')+stat('Sold Out Product',sold,"setProductFilterV5('soldout')",'linear-gradient(135deg,#fff1f2,#fee2e2)')+stat('Categories',(appCategories||[]).length,"switchAdminTab('categories')",'linear-gradient(135deg,#eef2ff,#dbeafe)')+'</div></div>';
  };
  try{dashboardAdminHTML=window.dashboardAdminHTML;}catch(e){}

  window.adminOrdersHTML=function(){
    var h='<div class="bg-white p-4 rounded-2xl shadow-sm border mb-5"><div class="flex flex-col md:flex-row gap-3"><input placeholder="Search by name, phone, email, ID..." class="flex-1 border p-3 rounded-xl" value="'+A(currentAdminSearchTerm||'')+'" oninput="currentAdminSearchTerm=this.value;renderAdmin()"><select class="border p-3 rounded-xl font-bold" onchange="currentAdminOrderFilter=this.value;renderAdmin()">'+['All','Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option '+(currentAdminOrderFilter===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select></div></div>';
    var orders=(adminOrders||[]).slice();
    if(currentAdminOrderFilter==='Fake') orders=orders.filter(function(o){return o.status==='Fake'||o.cancelRequest;});
    else if(currentAdminOrderFilter!=='All') orders=orders.filter(function(o){return o.status===currentAdminOrderFilter;});
    if(currentAdminSearchTerm){var q=String(currentAdminSearchTerm).toLowerCase();orders=orders.filter(function(o){return String(o.customerName||'').toLowerCase().includes(q)||String(o.email||'').toLowerCase().includes(q)||String(o.phone||'').includes(q)||String(o.id||'').includes(q);});}
    if(!orders.length) return h+'<div class="bg-white p-10 rounded-2xl text-center font-bold text-gray-400">No Orders Found</div>';
    h+='<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    orders.forEach(function(o){
      var items=(o.items||[]).map(function(i){return '<div class="bg-white border rounded p-2 mb-1 flex justify-between text-xs"><b>'+E(i.name)+' <span class="text-gray-500">'+E(i.duration)+'</span> x'+(Number(i.qty)||1)+'</b><b class="text-primary">৳'+(Number(i.totalLinePrice)||0)+'</b></div>';}).join('');
      var shot=String(o.screenshot||'').startsWith('data:image/')?'<img src="'+A(o.screenshot)+'" class="mt-3 w-full h-40 object-cover rounded-lg border cursor-pointer" onclick="viewScreenshot('+Number(o.id)+')">':'<div class="text-xs text-red-500 font-bold mt-2 bg-red-50 p-2 rounded">'+E(o.screenshot&&o.screenshot!=='None'?o.screenshot:'No Screenshot Uploaded')+'</div>';
      var wa=typeof formatWa==='function'?formatWa(o.phone):String(o.phone||'');
      var req=o.cancelRequest?'<div class="sg-admin-cancel-req"><i class="fas fa-triangle-exclamation"></i><span>Customer requested cancellation. Review this order before marking it fake.</span><button onclick="approveFakeRequestV1('+Number(o.id)+')">Approve Fake</button></div>':'';
      h+='<div class="bg-white p-4 rounded-2xl shadow-sm border flex flex-col"><div class="flex justify-between border-b pb-3 mb-3"><b>Order #'+E(o.id)+'</b><span class="text-[10px] font-bold px-3 py-1 rounded-full '+(o.status==='Fake'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-700')+'">'+E(o.cancelRequest?'Cancel Request':(o.status||'Pending'))+'</span></div>'+req+'<div class="text-xs bg-gray-50 p-3 rounded-xl border mb-3"><div><b>Name:</b> '+E(o.customerName)+'</div><div><b>WhatsApp:</b> '+E(o.phone)+' <a href="https://wa.me/'+A(wa)+'" target="_blank" rel="noopener noreferrer" class="text-green-600 font-bold">Chat</a></div><div><b>Email:</b> '+E(o.email)+'</div></div><div class="bg-purple-50 p-3 rounded-xl mb-3 border"><b class="text-xs text-primary">Payment Proof</b><div class="text-xs mt-2"><b>Method:</b> '+E(o.paymentMethod||'N/A')+'<br><b>TrxID:</b> <span class="font-mono">'+E(o.trxId||'N/A')+'</span><br><b>Paid:</b> '+(o.paidCurrency==='USD'?'$':'৳')+(Number(o.paidAmount)||Number(o.total)||0)+'</div>'+shot+'</div><div class="bg-gray-50 p-3 rounded-xl mb-3 flex-1">'+items+'<div class="text-right font-black pt-2 border-t">Total: <span class="text-primary">৳'+(Number(o.total)||0)+'</span></div></div><div class="flex gap-2 mt-auto"><select class="border rounded-lg p-2 font-bold flex-1" onchange="changeOrderStatus('+Number(o.id)+',this.value)"><option value="" disabled selected>Update Status</option>'+['Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option>'+s+'</option>';}).join('')+'</select><button onclick="deleteOrder('+Number(o.id)+')" class="bg-red-50 text-red-600 p-2 rounded-lg px-4 border"><i class="fas fa-trash"></i></button></div></div>';
    });
    return h+'</div>';
  };
  try{adminOrdersHTML=window.adminOrdersHTML;}catch(e){}
})();

/* ================= SG V2 FINAL PATCH =================
   Requested only:
   - Suggested products: desktop 8, mobile 6.
   - Admin plugin call/telegram icons fixed.
   - Desktop active/edit/delete in one top line.
   - Customer cancel request feature removed.
*/
(function(){
  function E(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){ if(typeof attr==='function') return attr(v); return E(v); }
  function JS(v){return String(v==null?'':v).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n').replace(/\r/g,'');}
  function appRoot(){return document.getElementById('app-content') || (typeof app!=='undefined'?app:null);}
  function nowTextV2(){ try{return new Date().toLocaleString();}catch(e){return '';} }

  function pluginKindV2(key,p){
    var s=(String(key||'')+' '+String((p&&p.name)||'')+' '+String((p&&p.link)||'')).toLowerCase();
    if(s.includes('telegram')||s.includes('t.me')) return 'telegram';
    if(s.includes('call')||s.includes('phone')||s.includes('tel:')) return 'call';
    if(s.includes('whatsapp')||s.includes('wa.me')) return 'whatsapp';
    if(s.includes('messenger')||s.includes('m.me')) return 'messenger';
    return 'other';
  }
  function pluginIconV2(key,p){
    var k=pluginKindV2(key,p);
    if(k==='telegram') return 'fab fa-telegram-plane';
    if(k==='call') return 'fas fa-phone-alt';
    if(k==='whatsapp') return 'fab fa-whatsapp';
    if(k==='messenger') return 'fab fa-facebook-messenger';
    var ic=String((p&&p.icon)||'').trim();
    return ic&&ic.includes('fa-')?ic:'fas fa-link';
  }
  function pluginColorV2(key,p){
    var k=pluginKindV2(key,p);
    if(k==='telegram') return '#229ED9';
    if(k==='call') return '#14b8a6';
    if(k==='whatsapp') return '#25D366';
    if(k==='messenger') return '#0084FF';
    return '#6b7280';
  }
  function normalizePluginsV2(){
    if(!window.appConfig) return;
    appConfig.plugins=appConfig.plugins||{};
    Object.keys(appConfig.plugins).forEach(function(key){
      var p=appConfig.plugins[key]||{};
      p.icon=pluginIconV2(key,p);
      p.color=p.color||'bg-gray-500';
      appConfig.plugins[key]=p;
    });
    try{ if(typeof saveAll==='function') saveAll(); }catch(e){}
  }

  /* Fix admin plugin icons and keep buttons clear. */
  window.pluginsHTML=function(){
    normalizePluginsV2();
    var entries=Object.entries(appConfig.plugins||{});
    var cards=entries.map(function(entry){
      var k=entry[0], p=entry[1]||{}, icon=pluginIconV2(k,p), color=pluginColorV2(k,p);
      if(p.isEditing){
        return '<div class="admin-payment-card border-primary bg-purple-50">'
          +'<input id="plug-name-'+A(k)+'" value="'+A(p.name||'')+'" class="border p-2.5 rounded w-full mb-3">'
          +'<input id="plug-link-'+A(k)+'" value="'+A(p.link||'')+'" class="border p-2.5 rounded w-full mb-3">'
          +'<input id="plug-icon-'+A(k)+'" value="'+A(icon)+'" class="border p-2.5 rounded w-full mb-3">'
          +'<button onclick="savePlugin(\''+A(k)+'\')" class="bg-green-500 text-white px-5 py-2 rounded-lg font-bold w-full">Save</button>'
          +'</div>';
      }
      return '<div class="admin-payment-card">'
        +'<div class="admin-payment-top"><div class="admin-payment-name flex items-center gap-2"><span class="sg-admin-plugin-icon" style="background:'+A(color)+'"><i class="'+A(icon)+'"></i></span><span class="truncate">'+E(p.name||k)+'</span></div><button onclick="togglePlugin(\''+A(k)+'\')" class="admin-active-btn '+(p.active?'on':'off')+'">'+(p.active?'ACTIVE':'INACTIVE')+'</button></div>'
        +'<div class="admin-actions-text"><button onclick="editPlugin(\''+A(k)+'\')" class="admin-text-btn edit">Edit</button><button onclick="deletePlugin(\''+A(k)+'\')" class="admin-text-btn delete">Delete</button></div>'
        +'<div class="admin-payment-info">'+E(p.link||'')+'</div>'
        +'</div>';
    }).join('');
    return '<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addPlugin()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Plugin</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">'+cards+'</div></div>';
  };
  try{pluginsHTML=window.pluginsHTML;}catch(e){}

  var oldSavePluginV2=window.savePlugin;
  window.savePlugin=function(k){
    var p=appConfig.plugins[k];
    if(!p) return;
    var n=document.getElementById('plug-name-'+k), l=document.getElementById('plug-link-'+k), ic=document.getElementById('plug-icon-'+k);
    p.name=n?n.value:p.name;
    p.link=l?l.value:p.link;
    p.icon=(ic&&ic.value&&ic.value.includes('fa-'))?ic.value:pluginIconV2(k,p);
    p.isEditing=false;
    try{saveAll();}catch(e){}
    try{if(typeof applyConfig==='function') applyConfig();}catch(e){}
    if(typeof toast==='function') toast('Plugin saved');
    if(typeof renderAdminKeepV10==='function') renderAdminKeepV10(); else if(typeof renderAdmin==='function') renderAdmin();
  };
  try{savePlugin=window.savePlugin;}catch(e){}

  var prevApplyConfigV2=window.applyConfig;
  window.applyConfig=function(){
    normalizePluginsV2();
    if(typeof prevApplyConfigV2==='function') prevApplyConfigV2.apply(this,arguments);
    var menu=document.getElementById('help-menu'), help=document.getElementById('help-widget-container');
    if(!menu||!window.appConfig) return;
    var html='';
    Object.entries(appConfig.plugins||{}).forEach(function(entry){
      var key=entry[0], p=entry[1]||{};
      if(!p.active) return;
      html+='<a href="'+A(p.link||'#')+'" target="_blank" rel="noopener noreferrer" aria-label="'+A(p.name||key)+'" class="sg-plugin-btn widget-icon w-12 h-12 rounded-full text-white text-xl shadow-lg" style="background:'+A(pluginColorV2(key,p))+';display:flex;align-items:center;justify-content:center"><i class="'+A(pluginIconV2(key,p))+'"></i></a>';
    });
    menu.innerHTML=html;
    if(help) help.style.display=Object.values(appConfig.plugins||{}).some(function(p){return p&&p.active;})?'flex':'none';
  };
  try{applyConfig=window.applyConfig;}catch(e){}
  normalizePluginsV2();

  /* Suggested products: 8 on desktop, 6 on mobile through CSS hide after 6. */
  window.updateProduct=function(){
    var p=(typeof viewProd!=='undefined')?viewProd:null; if(!p) return;
    var basePrice=(p.price||viewPrice||1);
    var orig=p.originalPrice?Math.floor(viewPrice*(p.originalPrice/basePrice)):0;
    var sug=(allProducts||[]).filter(function(x){return x.cat===p.cat&&x.id!==p.id;}).slice(0,8);
    var wi=typeof waInfo==='function'?waInfo():{num:'8801837322393',msg:''};
    var sold=p.stockStatus==='soldout';
    var wa=sold?'#':'https://wa.me/'+wi.num+'?text='+wi.msg;
    var descBlock='<div class="border rounded-xl p-4 bg-white shadow-sm mb-4 product-desc-panel-v161"><h3 class="font-bold text-gray-800 mb-2 desc-title-v161"><i class="fas fa-align-left text-primary"></i> Description</h3><p class="desc-text text-sm text-gray-600 leading-relaxed">'+E(p.description||'')+'</p></div>';
    var sugHtml=sug.length?'<div class="mt-6 pt-5 border-t"><h3 class="font-bold text-gray-800 mb-4 text-lg md:text-2xl">Suggested Products</h3><div class="sg-v2-suggest-grid grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5">'+sug.map(function(x){return productCard(x);}).join('')+'</div></div>':'';
    var variants=(p.variants||[{duration:'1 Month',price:p.price}]).map(function(v){return versionBtn(v);}).join('');
    var stock=typeof stockBadge==='function'?stockBadge(p):'';
    var root=appRoot(); if(!root) return;
    root.innerHTML='<div class="page-zoom bg-white pb-8 min-h-full product-page-v18">'
      +'<button onclick="productBack()" class="product-close-btn"><i class="fas fa-times"></i></button>'
      +'<div class="product-left-v18">'
        +'<div class="product-photo-box w-full shrink-0" onclick="openProductImagePreviewV161(\''+JS(p.imgUrl||'')+'\')"><img src="'+A(p.imgUrl)+'" loading="eager" alt="'+A(p.name)+'"></div>'
        +'<div class="desktop-desc-v18">'+descBlock+'</div>'
      +'</div>'
      +'<div class="p-5 md:p-0 product-right-v18 product-detail-col-v161">'
        +'<div class="flex justify-between items-start gap-3 mb-2 border-b pb-3"><h1 class="text-2xl md:text-4xl font-bold text-gray-800 leading-tight pr-2 flex-1">'+E(p.name)+'</h1><div class="shrink-0 mt-1">'+stock+'</div></div>'
        +'<p class="text-xs md:text-sm text-green-600 font-bold mb-4"><i class="fas fa-bolt"></i> Delivery: 3-5 Mins (Instant)</p>'
        +'<div class="border bg-purple-50 flex justify-between items-center shadow-sm p-3 rounded-xl mb-3"><div><p class="text-[10px] text-gray-500 uppercase font-bold">Total Price</p><div id="prod-price" class="text-2xl font-bold text-primary">৳'+viewPrice+(orig>viewPrice?' <span class="text-xs text-gray-400 line-through">৳'+orig+'</span>':'')+'</div></div><div class="text-right"><p class="text-[10px] text-gray-500 uppercase font-bold">Duration</p><div id="prod-duration" class="font-bold text-gray-700">'+E(viewDuration)+'</div></div></div>'
        +'<h3 class="font-bold text-gray-800 flex items-center gap-2 mb-3"><i class="fas fa-box-open text-primary"></i>Select Package</h3>'
        +'<div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">'+variants+'</div>'
        +'<div class="flex flex-col gap-2"><div class="flex gap-2"><button '+(sold?'disabled':'')+' onclick="addToCart(true)" class="flex-1 bg-primary text-white font-bold py-2.5 rounded-lg shadow-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fas fa-bolt"></i> Buy Now</button><button '+(sold?'disabled':'')+' onclick="addToCart(false)" class="flex-1 bg-white text-primary border-2 border-primary font-bold py-2.5 rounded-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fas fa-shopping-cart"></i> Add to Cart</button></div><a id="wa-order-link" href="'+A(wa)+'" '+(sold?'onclick="event.preventDefault();err(&quot;This product is currently sold out.&quot;)"':'')+' target="_blank" rel="noopener noreferrer" class="w-full bg-[#25D366] text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fab fa-whatsapp text-xl"></i> Order Via WhatsApp</a></div>'
        +'<div class="mt-4 border-t pt-4"><div class="bg-primary rounded-xl p-2.5 text-white flex items-center justify-between mb-3"><div class="flex items-center gap-3"><div class="w-9 h-9 bg-white text-primary rounded-full flex items-center justify-center"><i class="fas fa-check"></i></div><div><p class="text-[10px] font-bold text-purple-200">We\'re Govt. Certified</p><p class="text-xs font-bold">Digital Business Provider</p></div></div><div class="text-right border-l border-white/30 pl-3"><p class="text-xs font-bold">Secure & Verified</p><p class="text-[10px] text-purple-200">Buy with Confidence</p></div></div>'
        +'<div class="grid grid-cols-3 gap-2 mb-4"><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-shield-alt text-green-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Secure Payment</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-bolt text-yellow-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Instant Delivery</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-sync text-blue-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">24/7 Support</span></div></div>'
        +'<div class="mobile-desc-v18">'+descBlock+'</div>'+sugHtml+'</div>'
      +'</div></div>'+(typeof footer==='function'?footer():'');
    root.style.overflowY='auto'; root.style.scrollBehavior='auto'; root.scrollTo(0,0);
    if(typeof reveal==='function') reveal();
    if(typeof updateSupportVisibilityV161==='function') setTimeout(updateSupportVisibilityV161,80);
  };
  try{updateProduct=window.updateProduct;}catch(e){}

  /* Remove cancel request feature from customer UI and admin logic. */
  function removeCancelRequestFlagsV2(){
    try{(adminOrders||[]).forEach(function(o){if(o) delete o.cancelRequest;});}catch(e){}
    try{var local=safe('userpanel_myLocalOrders',[]); local.forEach(function(o){if(o) delete o.cancelRequest;}); localStorage.setItem('userpanel_myLocalOrders',JSON.stringify(local));}catch(e){}
    try{if(typeof saveAll==='function') saveAll();}catch(e){}
  }
  window.requestCancelOrderV1=function(){return false;};
  window.approveFakeRequestV1=function(){return false;};
  try{requestCancelOrderV1=window.requestCancelOrderV1; approveFakeRequestV1=window.approveFakeRequestV1;}catch(e){}

  var oldRenderAuthV2=window.renderAuth;
  window.renderAuth=function(){
    if(typeof oldRenderAuthV2==='function') oldRenderAuthV2.apply(this,arguments);
    setTimeout(function(){
      document.querySelectorAll('.sg-order-actions').forEach(function(el){el.remove();});
      document.querySelectorAll('[onclick^="requestCancelOrderV1"]').forEach(function(el){el.remove();});
    },0);
  };
  try{renderAuth=window.renderAuth;}catch(e){}

  window.dashboardAdminHTML=function(){
    var totalO=(adminOrders||[]).length,
      pending=(adminOrders||[]).filter(function(o){return o.status==='Pending';}).length,
      processing=(adminOrders||[]).filter(function(o){return o.status==='Processing';}).length,
      delivered=(adminOrders||[]).filter(function(o){return o.status==='Delivered';}).length,
      cancelled=(adminOrders||[]).filter(function(o){return o.status==='Cancelled';}).length,
      fake=(adminOrders||[]).filter(function(o){return o.status==='Fake';}).length;
    var stock=(allProducts||[]).filter(function(p){return p.stockStatus==='stock';}).length,
      sold=(allProducts||[]).filter(function(p){return p.stockStatus==='soldout';}).length;
    return '<div class="admin-card"><div class="admin-title"><i class="fas fa-receipt text-primary"></i> Order Information</div><div class="admin-grid">'+stat('Total Order',totalO,"filterOrders('All')",'linear-gradient(135deg,#eff6ff,#dbeafe)')+stat('Pending Order',pending,"filterOrders('Pending')",'linear-gradient(135deg,#fffbeb,#fef3c7)')+stat('Processing Order',processing,"filterOrders('Processing')",'linear-gradient(135deg,#eef2ff,#e0e7ff)')+stat('Delivered Order',delivered,"filterOrders('Delivered')",'linear-gradient(135deg,#ecfdf5,#d1fae5)')+stat('Cancel Order',cancelled,"filterOrders('Cancelled')",'linear-gradient(135deg,#f8fafc,#e2e8f0)')+stat('Fake Order',fake,"filterOrders('Fake')",'linear-gradient(135deg,#fff1f2,#fee2e2)')+'</div></div><div class="admin-card"><div class="admin-title"><i class="fas fa-box text-primary"></i> Product Information</div><div class="admin-grid">'+stat('Total Product',(allProducts||[]).length,"setProductFilterV5('all')",'linear-gradient(135deg,#faf5ff,#f3e8ff)')+stat('Stock Product',stock,"setProductFilterV5('stock')",'linear-gradient(135deg,#ecfdf5,#d1fae5)')+stat('Sold Out Product',sold,"setProductFilterV5('soldout')",'linear-gradient(135deg,#fff1f2,#fee2e2)')+stat('Categories',(appCategories||[]).length,"switchAdminTab('categories')",'linear-gradient(135deg,#eef2ff,#dbeafe)')+'</div></div>';
  };
  try{dashboardAdminHTML=window.dashboardAdminHTML;}catch(e){}

  window.adminOrdersHTML=function(){
    var h='<div class="bg-white p-4 rounded-2xl shadow-sm border mb-5"><div class="flex flex-col md:flex-row gap-3"><input placeholder="Search by name, phone, email, ID..." class="flex-1 border p-3 rounded-xl" value="'+A(currentAdminSearchTerm||'')+'" oninput="currentAdminSearchTerm=this.value;renderAdmin()"><select class="border p-3 rounded-xl font-bold" onchange="currentAdminOrderFilter=this.value;renderAdmin()">'+['All','Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option '+(currentAdminOrderFilter===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select></div></div>';
    var orders=(adminOrders||[]).slice();
    if(currentAdminOrderFilter!=='All') orders=orders.filter(function(o){return o.status===currentAdminOrderFilter;});
    if(currentAdminSearchTerm){var q=String(currentAdminSearchTerm).toLowerCase();orders=orders.filter(function(o){return String(o.customerName||'').toLowerCase().includes(q)||String(o.email||'').toLowerCase().includes(q)||String(o.phone||'').includes(q)||String(o.id||'').includes(q);});}
    if(!orders.length) return h+'<div class="bg-white p-10 rounded-2xl text-center font-bold text-gray-400">No Orders Found</div>';
    h+='<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    orders.forEach(function(o){
      var items=(o.items||[]).map(function(i){return '<div class="bg-white border rounded p-2 mb-1 flex justify-between text-xs"><b>'+E(i.name)+' <span class="text-gray-500">'+E(i.duration)+'</span> x'+(Number(i.qty)||1)+'</b><b class="text-primary">৳'+(Number(i.totalLinePrice)||0)+'</b></div>';}).join('');
      var shot=String(o.screenshot||'').startsWith('data:image/')?'<img src="'+A(o.screenshot)+'" class="mt-3 w-full h-40 object-cover rounded-lg border cursor-pointer" onclick="viewScreenshot('+Number(o.id)+')">':'<div class="text-xs text-red-500 font-bold mt-2 bg-red-50 p-2 rounded">'+E(o.screenshot&&o.screenshot!=='None'?o.screenshot:'No Screenshot Uploaded')+'</div>';
      var wa=typeof formatWa==='function'?formatWa(o.phone):String(o.phone||'');
      h+='<div class="bg-white p-4 rounded-2xl shadow-sm border flex flex-col"><div class="flex justify-between border-b pb-3 mb-3"><b>Order #'+E(o.id)+'</b><span class="text-[10px] font-bold px-3 py-1 rounded-full '+(o.status==='Fake'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-700')+'">'+E(o.status||'Pending')+'</span></div><div class="text-xs bg-gray-50 p-3 rounded-xl border mb-3"><div><b>Name:</b> '+E(o.customerName)+'</div><div><b>WhatsApp:</b> '+E(o.phone)+' <a href="https://wa.me/'+A(wa)+'" target="_blank" rel="noopener noreferrer" class="text-green-600 font-bold">Chat</a></div><div><b>Email:</b> '+E(o.email)+'</div></div><div class="bg-purple-50 p-3 rounded-xl mb-3 border"><b class="text-xs text-primary">Payment Proof</b><div class="text-xs mt-2"><b>Method:</b> '+E(o.paymentMethod||'N/A')+'<br><b>TrxID:</b> <span class="font-mono">'+E(o.trxId||'N/A')+'</span><br><b>Paid:</b> '+(o.paidCurrency==='USD'?'$':'৳')+(Number(o.paidAmount)||Number(o.total)||0)+'</div>'+shot+'</div><div class="bg-gray-50 p-3 rounded-xl mb-3 flex-1">'+items+'<div class="text-right font-black pt-2 border-t">Total: <span class="text-primary">৳'+(Number(o.total)||0)+'</span></div></div><div class="flex gap-2 mt-auto"><select class="border rounded-lg p-2 font-bold flex-1" onchange="changeOrderStatus('+Number(o.id)+',this.value)"><option value="" disabled selected>Update Status</option>'+['Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option>'+s+'</option>';}).join('')+'</select><button onclick="deleteOrder('+Number(o.id)+')" class="bg-red-50 text-red-600 p-2 rounded-lg px-4 border"><i class="fas fa-trash"></i></button></div></div>';
    });
    return h+'</div>';
  };
  try{adminOrdersHTML=window.adminOrdersHTML;}catch(e){}

  function updateReturnTextV2(){
    try{
      if(appConfig&&appConfig.footerInfo&&appConfig.footerInfo.policies&&appConfig.footerInfo.policies.return){
        appConfig.footerInfo.policies.return.body='Because subscriptions and digital services are delivered electronically, completed and working orders are not normally refundable. If a delivered product does not work, customers should contact support with order ID, transaction ID, screenshot, and issue details. We will try to fix the issue or provide a replacement according to the product warranty. If the order cannot be delivered or replaced after verification, refund or cancellation can be handled by support.';
      }
    }catch(e){}
  }
  updateReturnTextV2();
  var oldLoadAllV2=typeof loadAll==='function'?loadAll:null;
  if(oldLoadAllV2){
    loadAll=function(){ oldLoadAllV2(); removeCancelRequestFlagsV2(); normalizePluginsV2(); updateReturnTextV2(); };
    try{window.loadAll=loadAll;}catch(e){}
  }
  removeCancelRequestFlagsV2();
})();

/* ================= SUBGALLERY BD V002 CLEAN FIX =================
   Requested clean update: no jumping loader, Firebase background sync, Google auth rules,
   product reorder, profile edit page, footer/contact fixes, blog/about polish.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD-v002';
  var bootStart=Date.now(), lastNavKey='', lastNavAt=0, syncTimer=null, remoteLoaded=false;
  function fb(){return window.SG_FIREBASE||null;}
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function E(v){try{return typeof esc==='function'?esc(v):String(v??'').replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});}catch(e){return String(v??'');}}
  function A(v){try{return typeof attr==='function'?attr(v):E(v).replace(/`/g,'&#96;');}catch(e){return String(v??'');}}
  function okToast(m){try{toast(m,'success');}catch(e){}}
  function bad(m){try{toast(m,'error');}catch(e){alert(m);}}
  function read(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function emailOk(e){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(S(e));}
  function normPhone(p){try{return typeof normalizePhone==='function'?normalizePhone(p):S(p).replace(/[\s\-()]/g,'');}catch(e){return S(p);}}
  function ensureCfg(){try{if(typeof ensureV10Config==='function')ensureV10Config(); else if(typeof ensureSiteConfig==='function')ensureSiteConfig();}catch(e){} appConfig.footerInfo=appConfig.footerInfo||{}; appConfig.site=appConfig.site||{}; appConfig.footerInfo.developerName=appConfig.footerInfo.developerName||'Meraz Hossen'; appConfig.footerInfo.developerLink=appConfig.footerInfo.developerLink||'http://meraz-bio.netlify.app'; appConfig.footerInfo.contacts=Array.isArray(appConfig.footerInfo.contacts)?appConfig.footerInfo.contacts:[]; appConfig.footerInfo.policies=appConfig.footerInfo.policies||{}; appConfig.footerInfo.extraPages=appConfig.footerInfo.extraPages||{}; appConfig.menuItems=Array.isArray(appConfig.menuItems)?appConfig.menuItems:[]; appConfig.admins=Array.isArray(appConfig.admins)&&appConfig.admins.length?appConfig.admins:[{id:1,email:appConfig.adminEmail,password:appConfig.adminPassword,active:true,isEditing:false}];}
  function isAdminEmail(email){email=L(email); ensureCfg(); return !!email && ((L(appConfig.adminEmail)===email)||((appConfig.admins||[]).some(function(a){return a&&a.active!==false&&L(a.email)===email;})));}
  function customerKey(c){return L(c&&c.email)||normPhone(c&&c.phone)||String(c&&c.id||'');}
  function findCustomerByEmail(email){email=L(email); return (appCustomers||[]).find(function(c){return L(c.email)===email;});}
  function findCustomerByPhone(phone){var p=normPhone(phone); return (appCustomers||[]).find(function(c){return normPhone(c.phone)===p;});}

  function injectCSS(){
    if(document.getElementById('sg-v002-css'))return;
    var css=`
      #sg-v31-loader,.sg-v31-loader,#sg-native-refresh{display:none!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;}
      .reveal-card h3,.product-card h3,.product-title,.product-name{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important;line-height:1.25!important;display:block!important;}
      @media(max-width:767px){.reveal-card h3{font-size:13px!important;min-height:16px!important;}}
      #admin-product-list .drag-handle{cursor:grab!important;touch-action:none!important;}
      #admin-product-list .sortable-ghost{opacity:.45!important;background:#f3e8ff!important;}
      .del-btn{min-width:42px!important;min-height:42px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;touch-action:manipulation!important;position:relative!important;z-index:20!important;}
      .sum-row{touch-action:pan-y!important;}
      .footer-v002{background:var(--footer,#111827);color:#cbd5e1;border-top:4px solid var(--primary,#8b21f5);margin-top:2rem;}
      .footer-v002-wrap{padding:1.4rem 1rem 1rem;display:grid;grid-template-columns:1fr;gap:1.25rem;}
      @media(min-width:768px){.footer-v002-wrap{grid-template-columns:1fr 1fr 1fr;gap:2rem;align-items:start;padding:2.2rem 2.6rem 1.1rem;}}
      .footer-v002 h3{color:#fff;font-size:1rem;font-weight:900;margin:0 0 .9rem;display:flex;gap:.5rem;align-items:center;}
      .footer-v002 .contact-line{display:flex;align-items:flex-start;gap:.55rem;margin:.45rem 0;font-size:.82rem;line-height:1.5;}
      .footer-v002 .contact-line i{color:var(--primary,#8b21f5);width:17px;text-align:center;line-height:1.5;flex-shrink:0;}
      .footer-v002 .contact-line b{color:#e5e7eb;font-weight:800;margin-right:.25rem;}
      .footer-v002 .contact-line a{display:inline!important;width:auto!important;color:#e5e7eb!important;text-decoration:none;font-weight:700;padding:0!important;margin:0!important;background:transparent!important;border:0!important;}
      .footer-v002 .contact-line a:hover{text-decoration:underline;color:#fff!important;}
      .footer-v002-info{font-size:.82rem;line-height:1.65;color:#b7c0cc;}
      .footer-v002-logo{height:4rem;width:auto;object-fit:contain;margin-bottom:.7rem;display:block;}
      .footer-v002-links,.footer-v002-cats{display:flex;flex-wrap:wrap;gap:.5rem;}
      .footer-v002-links button,.footer-v002-cats button{font-size:.8rem;color:#e5e7eb;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);padding:.45rem .7rem;border-radius:999px;font-weight:800;line-height:1.2;}
      .footer-v002-links button:hover,.footer-v002-cats button:hover{background:rgba(255,255,255,.12);color:#fff;}
      .footer-v002-pay{width:100%;max-width:520px;background:#fff;border-radius:12px;padding:.35rem;margin-top:1rem;object-fit:contain;}
      .footer-v002-bottom{text-align:center;border-top:1px solid rgba(255,255,255,.1);padding:1rem;color:#9aa4b2;font-size:.84rem;line-height:1.8;}
      .footer-v002-bottom a{color:#fff;font-weight:900;text-decoration:none;}
      .footer-v002-bottom a:hover{color:var(--primary,#8b21f5);text-decoration:underline;}
      .sg-profile-v002{background:#f8fafc;min-height:100%;}
      .sg-profile-hero-v002{background:linear-gradient(135deg,var(--primary,#8b21f5),#b02cff);color:#fff;padding:1.5rem 1rem 2.3rem;text-align:center;border-bottom-left-radius:1.5rem;border-bottom-right-radius:1.5rem;position:sticky;top:0;z-index:4;transition:.25s ease;}
      .sg-profile-avatar-v002{width:70px;height:70px;border-radius:50%;background:#fff;color:var(--primary,#8b21f5);display:flex;align-items:center;justify-content:center;overflow:hidden;margin:.3rem auto .65rem;font-size:2.2rem;box-shadow:0 10px 24px rgba(0,0,0,.12);}
      .sg-profile-avatar-v002 img{width:100%;height:100%;object-fit:cover;}
      .sg-profile-editlink-v002{margin-top:.65rem;color:#fff;background:rgba(255,255,255,.17);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:.42rem .85rem;font-weight:800;font-size:.78rem;display:inline-flex;align-items:center;gap:.35rem;}
      .sg-profile-shell-v002{max-width:760px;margin:-1.3rem auto 0;padding:0 1rem 2rem;position:relative;z-index:5;}
      .sg-profile-card-v002{background:#fff;border:1px solid #edf2f7;border-radius:20px;padding:1rem;box-shadow:0 10px 30px rgba(15,23,42,.05);margin-bottom:1rem;}
      .sg-profile-card-v002 h3{font-weight:900;color:#1f2937;margin-bottom:.8rem;border-bottom:1px solid #eef2f7;padding-bottom:.55rem;}
      .sg-edit-page-v002,.sg-forgot-page-v002{min-height:100%;background:#f8fafc;display:flex;justify-content:center;align-items:center;padding:1rem;}
      .sg-edit-card-v002,.sg-forgot-card-v002{width:100%;max-width:480px;background:#fff;border-radius:26px;border:1px solid #edf2f7;box-shadow:0 20px 60px rgba(15,23,42,.08);padding:1.3rem;position:relative;}
      .sg-page-close-v002{position:absolute;right:1rem;top:1rem;width:38px;height:38px;border-radius:50%;background:#f3f4f6;color:#475569;display:flex;align-items:center;justify-content:center;}
      .sg-forgot-icon-v002{width:64px;height:64px;background:#f3e8ff;color:var(--primary,#8b21f5);border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:1.8rem;margin:0 auto .8rem;}
      .sg-success-confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:1.5rem;}
      .sg-success-confetti span{position:absolute;top:-30px;animation:sgFall 1.6s ease-in forwards;font-size:1.25rem;}
      @keyframes sgFall{to{transform:translateY(360px) rotate(260deg);opacity:0;}}
      .footer-contact-card .footer-contact-view{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:12px!important;}
      @media(min-width:768px){.footer-v17-grid,.footer-info-grid,.admin-panel .footer-v17-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:1rem!important}.footer-contact-card,.footer-editor-card{min-width:0!important}.admin-actions-right{flex-shrink:0!important;display:flex!important;gap:.5rem!important;align-items:center!important;}}
    `;
    var st=document.createElement('style');st.id='sg-v002-css';st.textContent=css;document.head.appendChild(st);
  }

  // Stop visible double-jump from repeated boot listeners by ignoring same navigation very close together.
  var oldNavigate=typeof navigate==='function'?navigate:null;
  if(oldNavigate){
    window.navigate=function(v){
      var now=Date.now(), key=String(v||'home');
      if(now-bootStart<2500 && key===lastNavKey && now-lastNavAt<650){return;}
      lastNavKey=key; lastNavAt=now;
      return oldNavigate.apply(this,arguments);
    };
    try{navigate=window.navigate;}catch(e){}
  }

  // Firebase background save. No live snapshots, no automatic re-render.
  var oldSaveAll=typeof saveAll==='function'?saveAll:null;
  function scheduleFirebaseSync(reason){
    clearTimeout(syncTimer);
    syncTimer=setTimeout(async function(){
      var b=fb(); if(!b) return;
      try{
        ensureCfg();
        var state={products:allProducts||[],categories:appCategories||[],categoryData:categoryData||{},payments:paymentGateways||[],sliders:appSliders||[],config:appConfig||{},idCounter:idCounter||Date.now(),schemaVersion:VERSION,updatedFrom:reason||'saveAll'};
        if(typeof b.saveSiteState==='function') await b.saveSiteState(state);
        if(typeof b.saveProduct==='function' && Array.isArray(allProducts)){
          // mirror changed list without blocking UI; supports large product lists.
          (allProducts||[]).slice(0,1000).forEach(function(p){try{b.saveProduct(p).catch(function(){});}catch(e){}});
        }
      }catch(e){try{console.warn('V002 Firebase background sync failed',e);}catch(x){}}
    },500);
  }
  if(oldSaveAll){
    window.saveAll=function(){ensureCfg(); var r=oldSaveAll.apply(this,arguments); scheduleFirebaseSync('saveAll'); return r;};
    try{saveAll=window.saveAll;}catch(e){}
  }
  async function loadFirebaseSilently(){
    if(remoteLoaded)return; remoteLoaded=true;
    var b=fb(); if(!b)return;
    try{
      var state=typeof b.loadSiteState==='function'?await b.loadSiteState():null;
      var products=null;
      try{if(typeof b.loadProducts==='function')products=await b.loadProducts(1200);}catch(e){}
      // Merge remote into memory only if it has real data; don't re-render current page to avoid jumping.
      if(state){
        if(Array.isArray(state.categories)&&state.categories.length)appCategories=state.categories.map(String);
        if(state.categoryData&&typeof state.categoryData==='object')categoryData=state.categoryData;
        if(Array.isArray(state.payments)&&state.payments.length)paymentGateways=state.payments;
        if(Array.isArray(state.sliders))appSliders=state.sliders;
        if(state.config&&typeof state.config==='object')appConfig=Object.assign({},appConfig,state.config,{plugins:Object.assign({},appConfig.plugins||{},(state.config||{}).plugins||{})});
      }
      if(Array.isArray(products)&&products.length){
        allProducts=products.map(function(p){return Object.assign({},p,{id:Number(p.id)||p.id});});
      }else if(state&&Array.isArray(state.products)&&state.products.length){
        allProducts=state.products;
      }
      try{normalize();}catch(e){}
      write('userpanel_sg_products',allProducts||[]); write('userpanel_sg_categories',appCategories||[]); write('userpanel_sg_categoryData',categoryData||{}); write('userpanel_sg_payments',paymentGateways||[]); write('userpanel_sg_sliders',appSliders||[]); write('userpanel_sg_config',appConfig||{});
      try{updateSidebarCategories();applyConfig();updateBadges();}catch(e){}
    }catch(e){try{console.warn('V002 silent Firebase load failed',e);}catch(x){}}
  }
  window.addEventListener('sg-firebase-ready',function(){setTimeout(loadFirebaseSilently,350);});
  setTimeout(loadFirebaseSilently,1800);

  // Product reorder from actual DOM order; works with filtered lists and saves locally + Firebase.
  window.initSortable=function(){
    try{
      var el=document.getElementById('admin-product-list');
      if(el&&window.Sortable&&!el.dataset.v002Sortable){
        el.dataset.v002Sortable='1';
        new Sortable(el,{handle:'.drag-handle',animation:140,ghostClass:'sortable-ghost',onEnd:function(){
          var ids=[].slice.call(el.children).map(function(ch){return String(ch.getAttribute('data-id')||'');}).filter(Boolean);
          if(!ids.length)return;
          var moved=[], rest=[];
          (allProducts||[]).forEach(function(p){ if(ids.indexOf(String(p.id))>=0)moved.push(p); else rest.push(p); });
          var by={}; moved.forEach(function(p){by[String(p.id)]=p;});
          var ordered=ids.map(function(id){return by[id];}).filter(Boolean);
          allProducts=ordered.concat(rest);
          try{saveAll();}catch(e){}
          okToast('Product order updated');
        }});
      }
      var cat=document.getElementById('admin-category-list');
      if(cat&&window.Sortable&&!cat.dataset.v002Sortable){
        cat.dataset.v002Sortable='1';
        new Sortable(cat,{handle:'.drag-handle',animation:120,ghostClass:'sortable-ghost',onEnd:function(e){var m=appCategories.splice(e.oldIndex,1)[0];appCategories.splice(e.newIndex,0,m);saveAll();updateSidebarCategories();renderAdmin();}});
      }
    }catch(e){console.warn('Sortable init failed',e);}
  };
  try{initSortable=window.initSortable;}catch(e){}

  // Required email in order form + cart remove without losing typed information.
  var oldRenderCart=typeof renderCart==='function'?renderCart:null;
  if(oldRenderCart){window.renderCart=function(){var r=oldRenderCart.apply(this,arguments);setTimeout(function(){var e=document.getElementById('checkout-email');if(e){e.placeholder='Email Address';e.required=true;}},0);return r;};try{renderCart=window.renderCart;}catch(e){}}
  window.validateCustomer=function(){try{if(typeof saveDraft==='function')saveDraft();}catch(e){} var name=S(checkoutDraft&&checkoutDraft.name), phone=normPhone(checkoutDraft&&checkoutDraft.phone), email=S(checkoutDraft&&checkoutDraft.email); if(typeof validName==='function'?!validName(name):name.length<2){bad('Please enter a valid full name.');return false;} if(typeof validPhone==='function'?!validPhone(phone):!phone){bad('Please enter a valid WhatsApp number.');return false;} if(!emailOk(email)){bad('Please enter a valid email address.');return false;} checkoutDraft.name=name;checkoutDraft.phone=phone;checkoutDraft.email=email;return true;}; try{validateCustomer=window.validateCustomer;}catch(e){}
  window.removeCart=function(i){try{if(typeof saveDraft==='function')saveDraft();}catch(e){} var y=0;try{y=app&&app.scrollTop||0;}catch(e){} if(!Array.isArray(cart)||!cart[i])return; cart.splice(i,1); try{if(typeof saveCart==='function')saveCart();else write('userpanel_sg_cart',cart);}catch(e){} if(typeof renderCart==='function')renderCart(); setTimeout(function(){try{if(app)app.scrollTop=Math.max(0,y-10);}catch(e){}},30);}; try{removeCart=window.removeCart;}catch(e){}

  async function refreshCustomers(){
    var b=fb();
    try{if(b&&typeof b.loadInitialData==='function'){var data=await b.loadInitialData(); if(data&&Array.isArray(data.customers)){var map={};(appCustomers||[]).forEach(function(c){map[customerKey(c)||Math.random()]=c;}); data.customers.forEach(function(c){map[customerKey(c)||Math.random()]=Object.assign({},map[customerKey(c)]||{},c);}); appCustomers=Object.keys(map).map(function(k){return map[k];}); write('userpanel_sg_customers',appCustomers);}}}catch(e){}
    return appCustomers||[];
  }

  // Google Auth: existing customer can sign in; new Google email must use signup; admin email opens admin.
  window.googleAuthNotice=async function(){
    var b=fb(); if(!b||typeof b.signInWithGoogle!=='function')return bad('Firebase Auth ready হয়নি. Page refresh করুন.');
    var mode=(typeof authMode!=='undefined'?authMode:'login')||'login';
    try{
      var g=await b.signInWithGoogle(); if(!g||!g.email)throw new Error('Google email not found');
      await refreshCustomers();
      if(isAdminEmail(g.email)){isAdminLoggedIn=true;isLoggedIn=false;currentUser=null;localStorage.removeItem('userpanel_sg_user');localStorage.setItem('userpanel_sg_admin_until',String(Date.now()+30*24*60*60*1000));okToast('Admin login successful');if(typeof navigate==='function')navigate('admin');return;}
      var existing=findCustomerByEmail(g.email);
      if(mode==='login'&&!existing){try{if(typeof b.logoutGoogle==='function')await b.logoutGoogle();}catch(e){} return bad('এই Google email দিয়ে account নেই. আগে Sign Up করুন.');}
      var u=existing||{id:'google_'+(g.uid||Date.now()),uid:g.uid||'',name:g.name||g.displayName||g.email.split('@')[0],phone:g.phone||'',email:g.email,provider:'google',photo:g.photo||g.photoURL||g.profilePhotoUrl||'',profilePhotoUrl:g.profilePhotoUrl||g.photoURL||g.photo||'',isEditing:false,updatedAtMs:Date.now()};
      if(existing){Object.assign(existing,u);} else {appCustomers.push(u);} currentUser=existing||u;isLoggedIn=true;isAdminLoggedIn=false;localStorage.setItem('userpanel_sg_user',JSON.stringify(currentUser));write('userpanel_sg_customers',appCustomers); if(b.saveCustomer)try{await b.saveCustomer(currentUser);}catch(e){} try{saveAll();}catch(e){} okToast(mode==='register'?'Google account created successfully':'Google login successful'); if(typeof renderAuth==='function')renderAuth();
    }catch(e){var info=b&&b.firebaseErrorInfo?b.firebaseErrorInfo(e):{code:e&&e.code,reason:e&&e.message};bad('Google login failed: '+(info.code||'error'));try{console.warn(e,info);}catch(x){}}
  }; try{googleAuthNotice=window.googleAuthNotice;}catch(e){}

  // Register requires all fields and creates Firebase Auth if available.
  window.processRegister=async function(){
    var n=S((document.getElementById('reg-name')||{}).value), p=normPhone((document.getElementById('reg-phone')||{}).value), e=S((document.getElementById('reg-email')||{}).value), pw=S((document.getElementById('reg-pass')||{}).value);
    if(!n||!p||!e)return bad('Name, phone, email and password are required.');
    if(!emailOk(e))return bad('Please enter a valid email.'); if(pw.length<6)return bad('Password must be at least 6 characters.'); await refreshCustomers(); if(findCustomerByEmail(e)||findCustomerByPhone(p))return bad('Email or phone already exists.');
    var b=fb(), uid=''; if(b&&typeof b.createEmailAccount==='function'){try{var au=await b.createEmailAccount(e,pw,{name:n});uid=au&&au.uid||'';}catch(ex){var code=String(ex&&ex.code||''); if(/auth\/email-already-in-use/.test(code))return bad('এই email দিয়ে account আগে থেকেই আছে. Login/Forgot Password ব্যবহার করুন.'); return bad('Firebase account create failed: '+code);}}
    var u={id:uid?('email_'+uid):Date.now(),uid:uid,name:n,phone:p,email:e,provider:'password',photo:'',profilePhotoUrl:'',isEditing:false,updatedAtMs:Date.now()}; appCustomers.push(u); currentUser=u; isLoggedIn=true; isAdminLoggedIn=false; localStorage.setItem('userpanel_sg_user',JSON.stringify(u)); write('userpanel_sg_customers',appCustomers); if(b&&b.saveCustomer)try{await b.saveCustomer(u);}catch(e){} try{saveAll();}catch(e){} okToast('Account created successfully'); if(typeof renderAuth==='function')renderAuth();
  }; try{processRegister=window.processRegister;}catch(e){}

  // Forgot password: verify customer exists before sending Firebase reset link.
  window.openForgotModalV15=function(){try{previousView=currentView;currentView='forgot';if(typeof setupLayout==='function')setupLayout('auth');}catch(e){} var html='<div class="sg-forgot-page-v002 page-zoom"><div class="sg-forgot-card-v002"><button onclick="closeForgotModalV002()" class="sg-page-close-v002"><i class="fas fa-times"></i></button><div class="sg-forgot-icon-v002"><i class="fas fa-key"></i></div><h2 class="text-center text-2xl font-black text-gray-800 mb-2">Forgot Password</h2><p class="text-center text-sm text-gray-500 mb-4 leading-relaxed">Enter your registered email or phone number. If we find your account, a password reset link will be sent to your email.</p><input id="forgot-key-v002" type="text" placeholder="Email or phone number" class="inputx mb-3"><button onclick="sendForgotResetV002()" class="main-btn"><i class="fas fa-paper-plane mr-2"></i> Send Reset Link</button><div id="forgot-result-v002" class="mt-4 text-sm"></div></div></div>'; if(typeof setApp==='function')setApp(html); else app.innerHTML=html;};
  window.closeForgotModalV002=function(){try{currentView='auth'; if(typeof renderAuth==='function')renderAuth();}catch(e){if(typeof navigate==='function')navigate('auth');}};
  window.sendForgotResetV002=async function(){var key=S((document.getElementById('forgot-key-v002')||{}).value), box=document.getElementById('forgot-result-v002'); if(!key){if(box)box.innerHTML='<div class="text-red-600 font-bold">Please enter email or phone number.</div>';return;} await refreshCustomers(); var u=emailOk(key)?findCustomerByEmail(key):findCustomerByPhone(key); if(!u||!emailOk(u.email||key)){if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">এই email/phone দিয়ে কোনো account খোলা নেই.</div>';return;} var email=S(u.email||key), b=fb(); if(!b||typeof b.sendPasswordReset!=='function'){if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">Firebase reset service ready নয়. Refresh করে আবার চেষ্টা করুন.</div>';return;} try{await b.sendPasswordReset(email); if(box)box.innerHTML='<div class="bg-green-50 border border-green-100 rounded-xl p-3 text-green-700 font-bold">Password reset link sent to '+E(email)+'. Inbox না পেলে Spam/Junk folder check করুন.</div>';}catch(e){var info=b.firebaseErrorInfo?b.firebaseErrorInfo(e):{code:e&&e.code,reason:e&&e.message}; if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">Reset failed: '+E(info.code||'error')+'</div>';}};
  try{openForgotModalV15=window.openForgotModalV15;}catch(e){}

  // Profile: compact view + separate full-screen edit page.
  function orderTrackingHtml(){var mine=(adminOrders||[]).filter(function(o){return (currentUser&&((L(o.userEmail||o.email)===L(currentUser.email))||(normPhone(o.userPhone||o.phone)===normPhone(currentUser.phone))));}).sort(function(a,b){return (+b.id||0)-(+a.id||0);}); if(!mine.length)return '<div class="text-center text-gray-400 font-bold py-8">No order found.</div>'; return mine.map(function(o){var items=(o.items||[]).map(function(i){return E(i.name)+' x'+(i.qty||1);}).join(', ');return '<div class="border rounded-xl p-3 mb-2 bg-gray-50"><div class="flex justify-between gap-3"><b>#'+E(o.id)+'</b><span class="text-xs font-black px-2 py-1 rounded-full bg-purple-50 text-primary">'+E(o.status||'Pending')+'</span></div><div class="text-xs text-gray-600 mt-1">'+items+'</div><div class="text-sm font-black text-primary mt-1">৳'+(Number(o.total)||0)+'</div></div>';}).join('');}
  window.renderProfileV002=function(){if(!currentUser)return; var u=currentUser, photo=(u.profilePhotoUrl||u.photoURL||u.photo)?'<img src="'+A(u.profilePhotoUrl||u.photoURL||u.photo)+'" alt="Profile">':'<i class="fas fa-user"></i>'; setApp('<div class="sg-profile-v002 page-zoom"><div class="sg-profile-hero-v002"><button onclick="navigate(\'home\')" class="absolute top-4 left-4 text-white/90"><i class="fas fa-arrow-left"></i></button><button onclick="logout()" class="absolute top-4 right-4 bg-white/15 text-white px-4 py-2 rounded-full text-xs font-bold border border-white/20">Logout</button><div class="sg-profile-avatar-v002">'+photo+'</div><h2 class="text-xl font-black">'+E(u.name||'User Profile')+'</h2><p class="text-xs text-purple-100 mt-1">'+E(u.email||'')+'</p><p class="text-xs text-purple-100">'+E(u.phone||'')+'</p><button onclick="openProfileEditV002()" class="sg-profile-editlink-v002"><i class="fas fa-pen"></i> Edit</button></div><div class="sg-profile-shell-v002"><div class="sg-profile-card-v002"><h3><i class="fas fa-truck-fast text-primary"></i> Order Tracking</h3>'+orderTrackingHtml()+'</div></div></div>'+footer());};
  var prevRenderAuth=typeof renderAuth==='function'?renderAuth:null;
  if(prevRenderAuth){window.renderAuth=function(){if(isLoggedIn&&currentUser){currentView='auth';try{setupLayout('auth');}catch(e){} return window.renderProfileV002();} return prevRenderAuth.apply(this,arguments);};try{renderAuth=window.renderAuth;}catch(e){}}
  window.openProfileEditV002=function(){var u=currentUser||{}; var photo=(u.profilePhotoUrl||u.photoURL||u.photo)?'<img src="'+A(u.profilePhotoUrl||u.photoURL||u.photo)+'" style="width:86px;height:86px;border-radius:50%;object-fit:cover;margin:0 auto 12px;display:block">':'<div style="width:86px;height:86px;border-radius:50%;background:#f3e8ff;color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:34px;margin:0 auto 12px"><i class="fas fa-user"></i></div>'; var html='<div class="sg-edit-page-v002 page-zoom"><div class="sg-edit-card-v002"><button onclick="renderAuth()" class="sg-page-close-v002"><i class="fas fa-times"></i></button>'+photo+'<h2 class="text-center text-2xl font-black text-gray-800 mb-4">Edit Profile</h2><input id="profile-name-v002" class="inputx mb-3" placeholder="Full Name" value="'+A(u.name||'')+'"><input id="profile-phone-v002" class="inputx mb-3" placeholder="WhatsApp Number" value="'+A(u.phone||'')+'"><input id="profile-email-v002" class="inputx mb-3" placeholder="Email Address" value="'+A(u.email||'')+'"><input id="profile-photo-v002" class="inputx mb-3" placeholder="Profile Photo URL" value="'+A(u.profilePhotoUrl||u.photoURL||u.photo||'')+'"><input id="profile-pass-v002" class="inputx mb-4" placeholder="Password" value="'+A(u.password||'')+'"><button onclick="saveProfileV002()" class="main-btn"><i class="fas fa-save mr-2"></i> Save Changes</button></div></div>'; if(typeof setApp==='function')setApp(html);else app.innerHTML=html;};
  window.saveProfileV002=async function(){if(!currentUser)return; var n=S(document.getElementById('profile-name-v002').value), p=normPhone(document.getElementById('profile-phone-v002').value), e=S(document.getElementById('profile-email-v002').value), ph=S(document.getElementById('profile-photo-v002').value), pw=S(document.getElementById('profile-pass-v002').value); if(!n||!p||!emailOk(e))return bad('Name, phone and valid email are required.'); Object.assign(currentUser,{name:n,phone:p,email:e,profilePhotoUrl:ph,photo:ph||currentUser.password,updatedAtMs:Date.now()}); var idx=(appCustomers||[]).findIndex(function(c){return String(c.id)===String(currentUser.id)||L(c.email)===L(e);}); if(idx>=0)appCustomers[idx]=currentUser; else appCustomers.push(currentUser); localStorage.setItem('userpanel_sg_user',JSON.stringify(currentUser)); write('userpanel_sg_customers',appCustomers); var b=fb(); if(b&&b.saveCustomer)try{await b.saveCustomer(currentUser);}catch(x){} try{saveAll();}catch(e){} okToast('Profile updated'); renderAuth();};

  // Site info: editable logos and developer link from admin panel.
  window.siteInfoHTMLV15=function(){ensureCfg();return '<div class="site-info-v11-card bg-white p-5 rounded-2xl shadow-sm border max-w-3xl mx-auto"><div class="grid gap-4"><div><label>Website Name</label><input id="site-name" value="'+A(appConfig.site.name||'SubGallery BD')+'" placeholder="Website name"></div><div><label>Website Logo URL</label><input id="site-logo" value="'+A(appConfig.site.logo||'')+'" placeholder="Website logo URL"></div><div><label>Footer / Admin Logo URL</label><input id="site-footer-logo" value="'+A(appConfig.site.footerLogo||appConfig.site.logo||'')+'" placeholder="Footer/Admin logo URL"></div><div><label>Developed By Link</label><input id="site-dev-link" value="'+A(appConfig.footerInfo.developerLink||'')+'" placeholder="Developer profile URL"></div><div><label>Website Description</label><textarea id="site-desc" rows="5" placeholder="Website description">'+E(appConfig.site.description||'')+'</textarea></div><button onclick="saveSiteInfoV15()" class="admin-add-btn w-full">Save Website Information</button></div></div>';};
  window.siteInfoHTML=window.siteInfoHTMLV15; window.siteInfoHTMLV5=window.siteInfoHTMLV15; window.siteInfoHTMLV11=window.siteInfoHTMLV15;
  window.saveSiteInfoV15=function(){ensureCfg();appConfig.site.name=S(document.getElementById('site-name').value)||'SubGallery BD';appConfig.site.logo=S(document.getElementById('site-logo').value)||appConfig.site.logo;appConfig.site.footerLogo=S(document.getElementById('site-footer-logo').value)||appConfig.site.logo;appConfig.site.description=document.getElementById('site-desc').value||'';appConfig.footerInfo.developerLink=S(document.getElementById('site-dev-link').value)||appConfig.footerInfo.developerLink;saveAll();try{applyConfig();}catch(e){}okToast('Website information updated');if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else renderAdmin();}; window.saveSiteInfo=window.saveSiteInfoV15; window.saveSiteInfoV11=window.saveSiteInfoV15; try{siteInfoHTMLV15=window.siteInfoHTMLV15;siteInfoHTML=window.siteInfoHTMLV15;siteInfoHTMLV5=window.siteInfoHTMLV15;saveSiteInfoV15=window.saveSiteInfoV15;}catch(e){}

  // Footer: contact link is only the value text; not whole line. Footer order: About, Blog, Reseller then policies/categories.
  function contactHref(c){var type=L(c&&c.type), v=S(c&&c.value); if(type==='call'||type==='phone')return 'tel:'+v.replace(/\s/g,''); if(type==='whatsapp'){var n=v.replace(/\D/g,''); if(n.startsWith('0'))n='88'+n; if(n&&!n.startsWith('88'))n='88'+n; return v.startsWith('http')?v:'https://wa.me/'+n;} if(type==='email')return v.indexOf('mailto:')===0?v:'mailto:'+v; if(type==='telegram')return v.startsWith('http')?v:'https://t.me/'+v.replace(/^@/,''); if(type==='address')return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v); return v.startsWith('http')?v:'#';}
  function cIcon(type){type=L(type); if(type==='call'||type==='phone')return'fas fa-phone'; if(type==='whatsapp')return'fab fa-whatsapp'; if(type==='messenger')return'fab fa-facebook-messenger'; if(type==='facebook')return'fab fa-facebook-f'; if(type==='email')return'fas fa-envelope'; if(type==='telegram')return'fab fa-telegram-plane'; if(type==='address')return'fas fa-location-dot'; return'fas fa-link';}
  window.footer=function(){ensureCfg(); var info=appConfig.footerInfo||{}, site=appConfig.site||{}; var contacts=(info.contacts||[]).filter(function(c){return c&&c.active!==false&&S(c.value);}).map(function(c){var t=L(c.type), target=(t==='call'||t==='phone'||t==='email')?'_self':'_blank'; var text=E(c.displayText||c.text||c.value||''); return '<div class="contact-line"><i class="'+A(cIcon(c.type))+'"></i><span><b>'+E(c.label||'Contact')+':</b><a href="'+A(contactHref(c))+'" target="'+target+'" rel="noopener noreferrer">'+text+'</a></span></div>';}).join(''); var address=(info.addresses||[]).find(function(a){return a&&a.active!==false&&S(a.value);}); if(address)contacts+='<div class="contact-line"><i class="fas fa-location-dot"></i><span><b>'+E(address.label||'Address')+':</b><a href="'+A(contactHref({type:'address',value:address.value}))+'" target="_blank" rel="noopener noreferrer">'+E(address.value)+'</a></span></div>'; var logo=site.footerLogo||site.logo||'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png'; var desc=site.description||'Premium digital subscriptions, software keys, VPN, music, cloud, and productivity tools at affordable prices.'; var pageBtns='<button onclick="renderAboutPageV002()">About us</button><button onclick="renderBlogV002()">Blog page</button><button onclick="renderResellerPageV161()">Reseller</button>'; var policies=Object.entries(info.policies||{}).filter(function(x){return x[1]&&x[1].active!==false;}).map(function(x){return '<button onclick="policy(\''+String(x[0]).replace(/'/g,"\\'")+'\')">'+E(x[1].title||x[0])+'</button>';}).join(''); var cats=(appCategories||[]).map(function(c,i){return '<button onclick="goFooterCategoryV10('+i+')">'+E(c)+'</button>';}).join(''); var pay=info.paymentImage||'https://i.postimg.cc/Gp4MHcKN/Picsart-26-05-07-23-25-34-719.png'; return '<footer class="footer-v002"><div class="footer-v002-wrap"><section><h3><i class="fas fa-address-book"></i> Contact Information</h3>'+contacts+'</section><section><img src="'+A(logo)+'" class="footer-v002-logo" alt="'+A(site.name||'SubGallery BD')+'"><div class="footer-v002-info">'+E(desc)+'</div><div class="footer-v002-links" style="margin-top:.9rem">'+pageBtns+policies+'</div><img src="'+A(pay)+'" class="footer-v002-pay" alt="Payment Methods"></section><section><h3><i class="fas fa-layer-group"></i> Categories</h3><div class="footer-v002-cats">'+cats+'</div></section></div><div class="footer-v002-bottom">© 2023 - 2026 <a onclick="navigate(\'home\')">'+E(site.name||'SubGallery BD')+'</a>. All rights reserved.<br>Developed By - <a href="'+A(info.developerLink||'http://meraz-bio.netlify.app')+'" target="_blank" rel="noopener noreferrer">'+E(info.developerName||'Meraz Hossen')+'</a></div></footer>';}; try{footer=window.footer;}catch(e){}

  // Admin footer info: remove About/Blog/Reseller admin editing block; keep contact/policies only.
  var prevFooterInfoHTML=typeof footerInfoHTML==='function'?footerInfoHTML:null;
  window.footerInfoHTML=function(){ensureCfg(); var contacts=(appConfig.footerInfo.contacts||[]).map(function(c){return typeof footerContactRowV17==='function'?footerContactRowV17(c):(typeof footerContactRowV11==='function'?footerContactRowV11(c):'');}).join(''); var policies=Object.entries(appConfig.footerInfo.policies||{}).map(function(pair){return typeof footerPolicyRowV15==='function'?footerPolicyRowV15(pair[0],pair[1],'policy'):'<div class="footer-editor-card">'+E(pair[1].title||pair[0])+'</div>';}).join(''); return '<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="footer-v17-section-title"><i class="fas fa-address-book text-primary"></i> Contact Information</div><div class="admin-add-wrap mb-4"><button onclick="addFooterContact()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Contact</button></div><div class="footer-v17-grid mb-6">'+(contacts||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No contact information found.</p>')+'</div><div class="footer-v17-section-title"><i class="fas fa-file-lines text-primary"></i> Footer Information</div><div class="admin-add-wrap mb-4"><button onclick="addFooterPolicyV15()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Footer Info</button></div><div class="footer-v17-grid">'+(policies||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No footer information found.</p>')+'</div></div>';}; try{footerInfoHTML=window.footerInfoHTML;}catch(e){}

  // Better About and Blog pages, static not admin-controlled.
  window.renderAboutPageV002=function(){previousView=currentView;currentView='about';try{setupLayout('about');}catch(e){} var html='<div class="page-zoom bg-white min-h-full"><section style="background:linear-gradient(135deg,var(--primary),#b02cff);color:#fff;padding:2.2rem 1.2rem 3rem;text-align:center"><button onclick="navigate(\'home\')" class="page-close-v161"><i class="fas fa-times"></i></button><h1 class="text-3xl md:text-5xl font-black mb-3">About SubGallery BD</h1><p class="max-w-2xl mx-auto text-purple-100">A trusted digital subscription store for premium streaming, AI tools, software keys, VPN, cloud storage and productivity services.</p></section><section class="p-4 md:p-8 max-w-5xl mx-auto grid md:grid-cols-3 gap-4 -mt-8 relative z-10"><div class="bg-white border rounded-2xl shadow p-5"><i class="fas fa-bolt text-primary text-3xl mb-3"></i><h3 class="font-black text-lg mb-2">Fast Delivery</h3><p class="text-sm text-gray-600">Most verified digital orders are delivered within 3-5 minutes after payment confirmation.</p></div><div class="bg-white border rounded-2xl shadow p-5"><i class="fas fa-shield-halved text-primary text-3xl mb-3"></i><h3 class="font-black text-lg mb-2">Secure Support</h3><p class="text-sm text-gray-600">We keep order details organized and provide support through WhatsApp and official contact channels.</p></div><div class="bg-white border rounded-2xl shadow p-5"><i class="fas fa-layer-group text-primary text-3xl mb-3"></i><h3 class="font-black text-lg mb-2">Many Categories</h3><p class="text-sm text-gray-600">Streaming, AI productivity, editing tools, music, cloud storage, VPN and software licenses in one place.</p></div></section><section class="p-4 md:p-8 max-w-4xl mx-auto"><h2 class="text-2xl font-black mb-3">Our Mission</h2><p class="text-gray-600 leading-relaxed">SubGallery BD helps customers buy digital services easily, affordably and with clear communication. We focus on quick delivery, simple checkout, transparent payment rules and helpful after-sales support.</p></section></div>'+footer(); app.innerHTML=html;};
  window.renderBlogV002=function(){previousView=currentView;currentView='blog';try{setupLayout('blog');}catch(e){} var posts=[['How to choose a subscription','Check duration, delivery rules, support policy and renewal option before ordering.','fas fa-list-check'],['Safe digital account use','Never change shared account passwords unless support tells you to do so.','fas fa-shield-halved'],['Payment proof tips','Always upload clear screenshot and correct transaction ID for fast verification.','fas fa-receipt'],['Renewal reminder','Keep your order ID and WhatsApp number saved for smooth renewal and support.','fas fa-clock']]; var html='<div class="page-zoom bg-gray-50 min-h-full"><section style="background:#111827;color:#fff;padding:2.2rem 1.2rem 3rem;text-align:center"><button onclick="navigate(\'home\')" class="page-close-v161"><i class="fas fa-times"></i></button><span class="text-primary font-black uppercase tracking-widest text-xs">SubGallery BD Blog</span><h1 class="text-3xl md:text-5xl font-black mt-2 mb-3">Digital Subscription Guide</h1><p class="max-w-2xl mx-auto text-gray-300">Helpful short guides for buying and using premium subscriptions safely.</p></section><section class="p-4 md:p-8 max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-4 -mt-8 relative z-10">'+posts.map(function(p){return '<article class="bg-white border rounded-2xl shadow p-5"><i class="'+p[2]+' text-primary text-3xl mb-4"></i><h3 class="font-black text-lg mb-2">'+E(p[0])+'</h3><p class="text-sm text-gray-600 leading-relaxed">'+E(p[1])+'</p></article>';}).join('')+'</section><section class="p-4 md:p-8 max-w-4xl mx-auto"><div class="bg-white border rounded-2xl p-5 shadow-sm"><h2 class="font-black text-xl mb-2">Customer Reminder</h2><p class="text-gray-600 text-sm leading-relaxed">For fastest support, provide your order ID, product name, WhatsApp number, payment method and transaction ID when contacting us.</p></div></section></div>'+footer(); app.innerHTML=html;};
  var oldRenderInfo=typeof renderInfoPageV161==='function'?renderInfoPageV161:null;
  window.renderInfoPageV161=function(kind){if(kind==='about')return renderAboutPageV002(); if(kind==='blog')return renderBlogV002(); if(kind==='reseller'&&typeof renderResellerPageV161==='function')return renderResellerPageV161(); if(oldRenderInfo)return oldRenderInfo.apply(this,arguments);}; try{renderInfoPageV161=window.renderInfoPageV161;}catch(e){}

  // Order success buttons + falling emoji celebration.
  window.renderSuccess=function(o){var wa=typeof buildWa==='function'?buildWa(o):'#'; var emojis=['🎉','🎊','🎈','🌟','🌺','✨']; var conf=''; for(var i=0;i<22;i++){conf+='<span style="left:'+((i*13)%96)+'%;animation-delay:'+(i*0.055)+'s">'+emojis[i%emojis.length]+'</span>'; } setApp('<div class="page-zoom checkout min-h-full p-5 flex items-center justify-center"><div class="bg-white border rounded-3xl shadow-xl p-6 text-center max-w-xl relative overflow-hidden"><div class="sg-success-confetti">'+conf+'</div><div class="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center text-5xl mx-auto mb-5 border relative z-10"><i class="fas fa-check"></i></div><h2 class="text-2xl md:text-3xl font-extrabold text-gray-800 mb-4 relative z-10">Ordar Successfully Submitted</h2><p class="text-sm md:text-base text-gray-600 leading-relaxed mb-4 relative z-10">ধন্যবাদ আপনার অর্ডারটি সফলভাবে সাবমিট হয়েছে। আপনার পেমেন্টের তথ্য সঠিক থাকলে 3 থেকে 5 মিনিটের মধ্যেই আপনার দেওয়া হোয়াটসঅ্যাপ নাম্বারে যোগাযোগ করে আপনার কাঙ্খিত সাবস্ক্রিপশনটি প্রদান করা হবে।</p><p class="text-sm md:text-base font-bold text-gray-700 mb-6 relative z-10">সাবস্ক্রিপশনটি সফল ভাবে বুঝে পেতে দয়া করে হোয়াটসঅ্যাপ এ মেসেজ করুন।</p><a href="'+A(wa)+'" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 bg-[#25D366] text-white rounded-full py-3.5 font-black mb-3 relative z-10"><i class="fab fa-whatsapp text-xl"></i> Send Message</a><button onclick="navigate(\'home\')" class="main-btn relative z-10"><i class="fas fa-home"></i> Go Home page</button></div></div>');}; try{renderSuccess=window.renderSuccess;}catch(e){}

  // Save new orders to Firebase too.
  var prevPlaceOrder=typeof placeOrder==='function'?placeOrder:null;
  if(prevPlaceOrder){window.placeOrder=function(){var before=(adminOrders||[]).length; var r=prevPlaceOrder.apply(this,arguments); setTimeout(function(){try{var order=(adminOrders||[])[0]; if(order&&fb()&&fb().saveOrder)fb().saveOrder(order).catch(function(){});}catch(e){}},80); return r;}; try{placeOrder=window.placeOrder;}catch(e){}}

  // Apply requested help order.
  var oldApply=typeof applyConfig==='function'?applyConfig:null;
  if(oldApply){window.applyConfig=function(){var r=oldApply.apply(this,arguments); try{var menu=document.getElementById('help-menu'); var keys=['call','whatsapp','messenger','telegram']; if(menu&&appConfig&&appConfig.plugins){var html=''; keys.forEach(function(k){var p=appConfig.plugins[k]; if(p&&p.active!==false){html+='<a href="'+A(p.link||'#')+'" target="_blank" rel="noopener noreferrer" class="widget-icon w-12 h-12 rounded-full '+A(p.color||'bg-gray-500')+' text-white flex items-center justify-center text-xl shadow-lg"><i class="'+A(p.icon||'fas fa-link')+'"></i></a>';}}); menu.innerHTML=html;}}catch(e){} return r;}; try{applyConfig=window.applyConfig;}catch(e){}}

  function init(){injectCSS(); ensureCfg(); try{document.querySelectorAll('#sg-v31-loader,.sg-v31-loader,#sg-native-refresh').forEach(function(x){x.remove();});}catch(e){} try{applyConfig();}catch(e){} }
  document.addEventListener('DOMContentLoaded',function(){init(); setTimeout(init,800);},true);
  if(document.readyState!=='loading')init();

  window.sgV002Check=function(){var s={version:VERSION,products:(allProducts||[]).length,customers:(appCustomers||[]).length,orders:(adminOrders||[]).length,firebaseBridge:!!fb(),noLiveRerender:true,files:'5'}; try{console.table(s);}catch(e){console.log(s);} return s;};
})();

/* ================= V003 EXACT USER FIX: ENGLISH FORGOT MESSAGE + CLEAN 3-COLUMN FOOTER ================= */
(function(){
  const VERSION='SubGalleryBD003-footer-forgot-fix';
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function E(v){try{return typeof esc==='function'?esc(v):S(v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});}catch(e){return S(v);}}
  function A(v){try{return typeof attr==='function'?attr(v):E(v).replace(/`/g,'&#96;');}catch(e){return S(v);}}
  function emailOk(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(S(v));}
  function phoneKey(v){return S(v).replace(/[^0-9]/g,'').replace(/^88/,'').replace(/^0/,'');}
  function fb(){return window.SG_FIREBASE||null;}
  function ensureCfg003(){
    try{if(typeof ensureV10Config==='function')ensureV10Config(); else if(typeof ensureSiteConfig==='function')ensureSiteConfig();}catch(e){}
    appConfig.footerInfo=appConfig.footerInfo||{};
    appConfig.site=appConfig.site||{};
    appConfig.footerInfo.contacts=Array.isArray(appConfig.footerInfo.contacts)?appConfig.footerInfo.contacts:[];
    appConfig.footerInfo.addresses=Array.isArray(appConfig.footerInfo.addresses)?appConfig.footerInfo.addresses:[];
    appConfig.footerInfo.policies=appConfig.footerInfo.policies||{};
    appConfig.footerInfo.developerName=appConfig.footerInfo.developerName||'Meraz Hossen';
    appConfig.footerInfo.developerLink=appConfig.footerInfo.developerLink||'http://meraz-bio.netlify.app';
  }
  function cIcon(type){type=L(type); if(type==='call'||type==='phone')return'fas fa-phone'; if(type==='whatsapp')return'fab fa-whatsapp'; if(type==='messenger')return'fab fa-facebook-messenger'; if(type==='facebook')return'fab fa-facebook-f'; if(type==='email')return'fas fa-envelope'; if(type==='telegram')return'fab fa-telegram-plane'; if(type==='address')return'fas fa-location-dot'; return'fas fa-link';}
  function contactHref(c){var type=L(c&&c.type), v=S(c&&c.value); if(type==='call'||type==='phone')return 'tel:'+v.replace(/\s/g,''); if(type==='whatsapp'){var n=v.replace(/\D/g,''); if(n.startsWith('0'))n='88'+n; if(n&&!n.startsWith('88'))n='88'+n; return /^https?:\/\//i.test(v)?v:'https://wa.me/'+n;} if(type==='email')return v.indexOf('mailto:')===0?v:'mailto:'+v; if(type==='telegram')return /^https?:\/\//i.test(v)?v:'https://t.me/'+v.replace(/^@/,''); if(type==='address')return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v); return /^https?:\/\//i.test(v)?v:'#';}
  function findLocalCustomer(key){
    const val=S(key), low=L(val), ph=phoneKey(val);
    return (appCustomers||[]).find(function(c){return L(c&&c.email)===low || (ph && phoneKey(c&&c.phone)===ph);});
  }
  async function refreshCustomers003(){
    try{
      const b=fb();
      if(b&&typeof b.loadInitialData==='function'){
        const d=await b.loadInitialData();
        if(d&&Array.isArray(d.customers)&&d.customers.length){
          const by={};
          (appCustomers||[]).forEach(function(c){by[L(c.email)||phoneKey(c.phone)||String(c.id||Math.random())]=c;});
          d.customers.forEach(function(c){by[L(c.email)||phoneKey(c.phone)||String(c.id||Math.random())]=Object.assign({},by[L(c.email)||phoneKey(c.phone)]||{},c);});
          appCustomers=Object.values(by);
          try{localStorage.setItem('userpanel_sg_customers',JSON.stringify(appCustomers));}catch(e){}
        }
      }
    }catch(e){}
  }
  function injectCss003(){
    if(document.getElementById('sg-v003-css'))return;
    const css=`
      .footer-v003{background:var(--footer,#211e2b)!important;color:#cbd5e1!important;border-top:4px solid var(--primary,#9b2cfa)!important;margin-top:2rem!important;}
      .footer-v003-wrap{max-width:1180px!important;margin:0 auto!important;padding:1.45rem 1rem 1rem!important;display:grid!important;grid-template-columns:1fr!important;gap:1.35rem!important;align-items:start!important;}
      @media(min-width:768px){.footer-v003-wrap{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:2.2rem!important;padding:2.25rem 2.4rem 1.2rem!important;}.footer-v003-section{min-width:0!important;}}
      .footer-v003 h3{color:#fff!important;font-size:1rem!important;font-weight:900!important;margin:0 0 .85rem!important;display:flex!important;align-items:center!important;gap:.5rem!important;line-height:1.25!important;}
      .footer-v003 h3 i{color:var(--primary,#9b2cfa)!important;}
      .footer-v003-contact{display:flex!important;align-items:flex-start!important;gap:.55rem!important;margin:.42rem 0!important;font-size:.82rem!important;line-height:1.48!important;color:#cbd5e1!important;background:transparent!important;border:0!important;padding:0!important;width:auto!important;max-width:100%!important;}
      .footer-v003-contact>i{width:17px!important;min-width:17px!important;text-align:center!important;color:var(--primary,#9b2cfa)!important;margin-top:2px!important;line-height:1.45!important;}
      .footer-v003-contact span{display:block!important;min-width:0!important;}
      .footer-v003-contact b{color:#e5e7eb!important;font-weight:800!important;margin-right:.22rem!important;}
      .footer-v003-contact a{display:inline!important;width:auto!important;max-width:100%!important;padding:0!important;margin:0!important;background:transparent!important;border:0!important;color:#e5e7eb!important;text-decoration:none!important;font-weight:700!important;word-break:break-word!important;line-height:inherit!important;}
      .footer-v003-contact a:hover{color:#fff!important;text-decoration:underline!important;}
      .footer-v003-logo{height:4.2rem!important;width:auto!important;max-width:100%!important;object-fit:contain!important;display:block!important;margin:0 0 .75rem!important;cursor:pointer!important;}
      .footer-v003-desc{font-size:.82rem!important;line-height:1.65!important;color:#b9c3d1!important;margin:0 0 .85rem!important;}
      .footer-v003-links,.footer-v003-cats{display:flex!important;flex-wrap:wrap!important;gap:.5rem!important;align-items:flex-start!important;}
      .footer-v003-links button,.footer-v003-cats button{font-size:.8rem!important;color:#e5e7eb!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.08)!important;padding:.42rem .68rem!important;border-radius:999px!important;font-weight:800!important;line-height:1.18!important;box-shadow:none!important;text-align:left!important;}
      .footer-v003-links button:hover,.footer-v003-cats button:hover{background:rgba(255,255,255,.12)!important;color:#fff!important;}
      .footer-v003-pay{width:100%!important;max-width:420px!important;background:#fff!important;border-radius:12px!important;padding:.35rem!important;margin:.95rem 0 0!important;display:block!important;object-fit:contain!important;}
      .footer-v003-bottom{text-align:center!important;border-top:1px solid rgba(255,255,255,.1)!important;padding:1rem!important;color:#9aa4b2!important;font-size:.84rem!important;line-height:1.8!important;}
      .footer-v003-bottom a{color:#fff!important;font-weight:900!important;text-decoration:none!important;cursor:pointer!important;}
      .footer-v003-bottom a:hover{color:var(--primary,#9b2cfa)!important;text-decoration:underline!important;}
    `;
    const st=document.createElement('style');st.id='sg-v003-css';st.textContent=css;document.head.appendChild(st);
  }
  window.sendForgotResetV002=async function(){
    var input=document.getElementById('forgot-key-v002'), box=document.getElementById('forgot-result-v002');
    var key=S(input&&input.value);
    if(!key){if(box)box.innerHTML='<div class="text-red-600 font-bold">Please enter email or phone number.</div>';return;}
    await refreshCustomers003();
    var user=findLocalCustomer(key);
    if(!user){
      var method=emailOk(key)?'email':'phone number';
      if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">No account has been opened with this '+method+'.</div>';
      return;
    }
    var email=S(user.email || (emailOk(key)?key:''));
    if(!emailOk(email)){if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">This account does not have a valid email for password reset.</div>';return;}
    var b=fb();
    if(!b||typeof b.sendPasswordReset!=='function'){if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">Firebase reset service is not ready. Refresh and try again.</div>';return;}
    try{await b.sendPasswordReset(email); if(box)box.innerHTML='<div class="bg-green-50 border border-green-100 rounded-xl p-3 text-green-700 font-bold">Password reset link sent to '+E(email)+'. Please check Inbox, Spam, or Junk folder.</div>';}
    catch(e){var info=b.firebaseErrorInfo?b.firebaseErrorInfo(e):{code:e&&e.code}; if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">Reset failed: '+E(info.code||'error')+'</div>';}
  };
  try{sendForgotResetV002=window.sendForgotResetV002;}catch(e){}
  window.footer=function(){
    ensureCfg003();
    injectCss003();
    var info=appConfig.footerInfo||{}, site=appConfig.site||{};
    var contacts=(info.contacts||[]).filter(function(c){return c&&c.active!==false&&S(c.value);}).map(function(c){
      var type=L(c.type), href=contactHref(c), target=(type==='call'||type==='phone'||type==='email')?'_self':'_blank', text=E(c.displayText||c.text||c.value||'');
      return '<div class="footer-v003-contact"><i class="'+A(cIcon(type))+'"></i><span><b>'+E(c.label||'Contact')+':</b><a href="'+A(href)+'" target="'+target+'" rel="noopener noreferrer">'+text+'</a></span></div>';
    }).join('');
    var address=(info.addresses||[]).find(function(a){return a&&a.active!==false&&S(a.value);});
    if(address){contacts+='<div class="footer-v003-contact"><i class="fas fa-location-dot"></i><span><b>'+E(address.label||'Address')+':</b><a href="'+A(contactHref({type:'address',value:address.value}))+'" target="_blank" rel="noopener noreferrer">'+E(address.value)+'</a></span></div>';}
    var logo=site.footerLogo||site.logo||'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
    var desc=site.description||'Premium digital subscriptions, software keys, VPN, music, cloud, and productivity tools at affordable prices.';
    var firstBtns='<button onclick="renderAboutPageV002()">About us</button><button onclick="renderBlogV002()">Blog page</button><button onclick="renderResellerPageV161()">Reseller</button>';
    var policies=Object.entries(info.policies||{}).filter(function(x){return x[1]&&x[1].active!==false;}).map(function(x){return '<button onclick="policy(\''+String(x[0]).replace(/'/g,"\\'")+'\')">'+E(x[1].title||x[0])+'</button>';}).join('');
    var cats=(appCategories||[]).map(function(c,i){return '<button onclick="goFooterCategoryV10('+i+')">'+E(c)+'</button>';}).join('');
    var pay=info.paymentImage||'https://i.postimg.cc/Gp4MHcKN/Picsart-26-05-07-23-25-34-719.png';
    return '<footer class="footer-v003"><div class="footer-v003-wrap"><section class="footer-v003-section"><h3><i class="fas fa-address-book"></i> Contact Information</h3>'+(contacts||'<div class="footer-v003-contact"><i class="fas fa-info-circle"></i><span>No contact information.</span></div>')+'</section><section class="footer-v003-section"><h3><i class="fas fa-circle-info"></i> Footer Information</h3><img src="'+A(logo)+'" class="footer-v003-logo" onclick="navigate(\'home\')" alt="'+A(site.name||'SubGallery BD')+'"><div class="footer-v003-desc">'+E(desc)+'</div><div class="footer-v003-links">'+firstBtns+policies+'</div><img src="'+A(pay)+'" class="footer-v003-pay" alt="Payment Methods"></section><section class="footer-v003-section"><h3><i class="fas fa-layer-group"></i> Categories</h3><div class="footer-v003-cats">'+cats+'</div></section></div><div class="footer-v003-bottom">© 2023 - 2026 <a onclick="navigate(\'home\')">'+E(site.name||'SubGallery BD')+'</a>. All rights reserved.<br>Developed By - <a href="'+A(info.developerLink||'http://meraz-bio.netlify.app')+'" target="_blank" rel="noopener noreferrer">'+E(info.developerName||'Meraz Hossen')+'</a></div></footer>';
  };
  try{footer=window.footer;}catch(e){}
  document.addEventListener('DOMContentLoaded',injectCss003,true);
  if(document.readyState!=='loading')injectCss003();
  window.sgV003Check=function(){return {version:VERSION,forgotMessage:'English method based',footer:'3 equal desktop columns',files:'5'};};
})();

/* ================= SubGalleryBD004 FOOTER + ADMIN FOOTER LAYOUT FIX ================= */
(function(){
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function E(v){
    if(typeof esc==='function') return esc(v);
    return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function A(v){
    if(typeof attr==='function') return attr(v);
    return E(v).replace(/`/g,'&#96;');
  }
  function ensure004(){
    try{ if(typeof ensureV15Config==='function') ensureV15Config(); else if(typeof ensureSiteConfig==='function') ensureSiteConfig(); }catch(e){}
    appConfig=appConfig||{}; appConfig.site=appConfig.site||{}; appConfig.footerInfo=appConfig.footerInfo||{};
    appConfig.footerInfo.contacts=Array.isArray(appConfig.footerInfo.contacts)?appConfig.footerInfo.contacts:[];
    appConfig.footerInfo.addresses=Array.isArray(appConfig.footerInfo.addresses)?appConfig.footerInfo.addresses:[];
    appConfig.footerInfo.policies=appConfig.footerInfo.policies||{};
  }
  function cIcon(type){
    type=L(type);
    if(type==='phone'||type==='call')return'fas fa-phone';
    if(type==='whatsapp')return'fab fa-whatsapp';
    if(type==='facebook')return'fab fa-facebook-f';
    if(type==='email')return'fas fa-envelope';
    if(type==='telegram')return'fab fa-telegram-plane';
    if(type==='address')return'fas fa-location-dot';
    return'fas fa-link';
  }
  function cHref(c){
    var type=L(c&&c.type), val=S(c&&c.value);
    if(type==='phone'||type==='call')return'tel:'+val.replace(/\s+/g,'');
    if(type==='whatsapp'){var n=val.replace(/\D/g,''); if(n.startsWith('0'))n='88'+n; if(!n.startsWith('88'))n='88'+n; return'https://wa.me/'+n;}
    if(type==='email')return'mailto:'+val;
    if(type==='telegram')return val.startsWith('http')?val:'https://t.me/'+val.replace(/^@/,'');
    if(type==='facebook')return val.startsWith('http')?val:'https://facebook.com/'+val.replace(/^@/,'');
    if(type==='address')return'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(val);
    return val.startsWith('http')?val:'#';
  }
  function inject004Css(){
    if(document.getElementById('sg-v004-footer-css'))return;
    var css=`
      /* User footer: original-style mobile, 3 equal desktop columns */
      .footer-v004{background:var(--footer,#211e2b)!important;color:#aeb7c4!important;border-top:4px solid var(--primary,#9b2cfa)!important;margin-top:2rem!important;font-weight:400!important;}
      .footer-v004-wrap{max-width:1180px!important;margin:0 auto!important;padding:1.55rem 1.1rem 1rem!important;}
      .footer-v004-logo{height:4.7rem!important;max-width:100%!important;width:auto!important;object-fit:contain!important;object-position:left center!important;display:block!important;margin:0 0 .9rem!important;cursor:pointer!important;}
      .footer-v004-desc{font-size:.9rem!important;line-height:1.75!important;color:#aeb7c4!important;margin:.1rem 0 1rem!important;white-space:pre-wrap!important;}
      .footer-v004-line{height:1px!important;background:rgba(255,255,255,.12)!important;margin:1rem 0!important;width:100%!important;}
      .footer-v004-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:1.15rem!important;align-items:start!important;}
      .footer-v004-contact-section{grid-column:1/-1!important;border-bottom:1px solid rgba(255,255,255,.12)!important;padding-bottom:.95rem!important;margin-bottom:.1rem!important;}
      .footer-v004-contact{display:flex!important;align-items:flex-start!important;gap:.7rem!important;margin:.65rem 0!important;font-size:.92rem!important;line-height:1.55!important;color:#aeb7c4!important;max-width:100%!important;background:transparent!important;border:0!important;padding:0!important;width:auto!important;}
      .footer-v004-contact>i{color:var(--primary,#9b2cfa)!important;width:18px!important;min-width:18px!important;text-align:center!important;margin-top:2px!important;font-size:1rem!important;line-height:1.4!important;}
      .footer-v004-contact span{display:block!important;min-width:0!important;word-break:normal!important;overflow-wrap:anywhere!important;}
      .footer-v004-contact b{font-weight:500!important;color:#cbd5e1!important;margin-right:.25rem!important;}
      .footer-v004-contact a{display:inline!important;color:#aeb7c4!important;text-decoration:none!important;background:transparent!important;border:0!important;padding:0!important;margin:0!important;width:auto!important;max-width:max-content!important;line-height:inherit!important;word-break:break-word!important;}
      .footer-v004-contact a:hover{color:#fff!important;text-decoration:underline!important;}
      .footer-v004-links,.footer-v004-cats{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.72rem!important;background:transparent!important;border:0!important;padding:0!important;margin:0!important;}
      .footer-v004-links button,.footer-v004-cats button{background:transparent!important;border:0!important;box-shadow:none!important;color:#aeb7c4!important;padding:0!important;margin:0!important;border-radius:0!important;font-size:.92rem!important;font-weight:400!important;line-height:1.35!important;text-align:left!important;text-decoration:none!important;cursor:pointer!important;white-space:normal!important;}
      .footer-v004-links button:hover,.footer-v004-cats button:hover{color:#fff!important;text-decoration:underline!important;}
      .footer-v004-pay{width:100%!important;max-width:560px!important;display:block!important;margin:1.45rem auto .35rem!important;border-radius:14px!important;background:#fff!important;padding:.3rem!important;object-fit:contain!important;}
      .footer-v004-bottom{text-align:center!important;border-top:1px solid rgba(255,255,255,.12)!important;padding:1rem .9rem 1.15rem!important;color:#9aa4b2!important;font-size:.88rem!important;line-height:1.85!important;}
      .footer-v004-bottom a{color:var(--primary,#9b2cfa)!important;text-decoration:none!important;font-weight:500!important;cursor:pointer!important;}
      .footer-v004-bottom a:hover{color:#fff!important;text-decoration:underline!important;}
      @media(min-width:768px){
        .footer-v004-wrap{padding:2.1rem 2.4rem 1.15rem!important;}
        .footer-v004-logo{height:5rem!important;margin-bottom:.85rem!important;}
        .footer-v004-desc{font-size:.92rem!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin-bottom:1.05rem!important;}
        .footer-v004-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:3rem!important;}
        .footer-v004-contact-section{grid-column:auto!important;border-bottom:0!important;padding-bottom:0!important;margin-bottom:0!important;}
        .footer-v004-contact{font-size:.92rem!important;margin:.58rem 0!important;}
        .footer-v004-links{align-items:center!important;text-align:center!important;}
        .footer-v004-links button{text-align:center!important;font-size:.92rem!important;}
        .footer-v004-cats{align-items:flex-start!important;}
        .footer-v004-cats button{font-size:.92rem!important;}
        .footer-v004-pay{max-width:690px!important;margin-top:1.7rem!important;}
      }
      @media(max-width:767px){
        .footer-v004-logo{margin-left:0!important;}
        .footer-v004-desc{font-size:.98rem!important;}
      }

      /* Admin footer cards: fix desktop action alignment, keep mobile clean */
      .sg-admin-footer-header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:0 0 14px!important;padding-bottom:12px!important;border-bottom:1px solid #eef2f7!important;}
      .sg-admin-footer-header h3{font-size:14px!important;font-weight:900!important;color:#111827!important;display:flex!important;align-items:center!important;gap:8px!important;margin:0!important;}
      .sg-admin-count-badge{font-size:11px!important;font-weight:900!important;color:var(--primary,#9b2cfa)!important;background:var(--soft,#f3e8ff)!important;border-radius:999px!important;padding:5px 9px!important;white-space:nowrap!important;}
      .sg-admin-footer-grid{display:grid!important;grid-template-columns:1fr!important;gap:14px!important;}
      @media(min-width:768px){.sg-admin-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}}
      .sg-admin-footer-card{background:#fff!important;border:1px solid #e5e7eb!important;border-radius:16px!important;padding:14px!important;box-shadow:0 8px 22px rgba(15,23,42,.045)!important;min-width:0!important;}
      .sg-admin-footer-card-top{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;border-bottom:1px solid #eef2f7!important;padding-bottom:10px!important;margin-bottom:10px!important;}
      .sg-admin-footer-title{font-weight:900!important;color:#111827!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;min-width:0!important;display:flex!important;align-items:center!important;gap:6px!important;}
      .sg-admin-footer-body{font-size:12px!important;color:#64748b!important;background:#f8fafc!important;border:1px solid #eef2f7!important;border-radius:12px!important;padding:10px!important;margin-bottom:10px!important;white-space:pre-wrap!important;word-break:break-word!important;}
      .sg-admin-footer-actions{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;flex-wrap:nowrap!important;}
      @media(min-width:768px){
        .sg-admin-footer-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto auto auto!important;align-items:center!important;column-gap:8px!important;row-gap:10px!important;}
        .sg-admin-footer-card-top{display:contents!important;border:0!important;padding:0!important;margin:0!important;}
        .sg-admin-footer-title{grid-column:1!important;}
        .sg-admin-footer-card-top .admin-active-btn{grid-column:2!important;justify-self:end!important;}
        .sg-admin-footer-actions{display:contents!important;}
        .sg-admin-footer-actions .edit{grid-column:3!important;justify-self:end!important;}
        .sg-admin-footer-actions .delete{grid-column:4!important;justify-self:end!important;}
        .sg-admin-footer-body{grid-column:1/-1!important;margin:0!important;}
      }
      @media(max-width:767px){
        .sg-admin-footer-card-top{align-items:flex-start!important;}
        .sg-admin-footer-actions{justify-content:flex-start!important;}
      }
    `;
    var st=document.createElement('style');st.id='sg-v004-footer-css';st.textContent=css;document.head.appendChild(st);
  }
  function contactLine(c){
    var type=L(c&&c.type), href=cHref(c), target=(type==='call'||type==='phone'||type==='email')?'_self':'_blank';
    var text=S(c&& (c.displayText||c.text||c.value)) || 'Contact';
    return '<div class="footer-v004-contact"><i class="'+A(cIcon(type))+'"></i><span><b>'+E((c&&c.label)||'Contact')+':</b><a href="'+A(href)+'" target="'+target+'" rel="noopener noreferrer">'+E(text)+'</a></span></div>';
  }
  function policyButtons(){
    var info=appConfig.footerInfo||{};
    var fixed=[
      '<button onclick="renderAboutPageV002&&renderAboutPageV002()">About Us</button>',
      '<button onclick="renderResellerPageV161&&renderResellerPageV161()">Reseller</button>',
      '<button onclick="(window.renderBlogV002?renderBlogV002():renderInfoPageV161(\'blog\'))">Blog</button>'
    ].join('');
    var order=['delivery','privacy','terms','return'];
    var done={};
    var policies=order.map(function(k){var p=info.policies&&info.policies[k]; if(!p||p.active===false)return''; done[k]=1; return '<button onclick="policy(\''+String(k).replace(/'/g,"\\'")+'\')">'+E(p.title||k)+'</button>';}).join('');
    Object.keys(info.policies||{}).forEach(function(k){if(done[k])return; var p=info.policies[k]; if(!p||p.active===false)return; policies+='<button onclick="policy(\''+String(k).replace(/'/g,"\\'")+'\')">'+E(p.title||k)+'</button>';});
    return fixed+policies;
  }
  window.footer=function(){
    ensure004(); inject004Css();
    var info=appConfig.footerInfo||{}, site=appConfig.site||{};
    var contacts=(info.contacts||[]).filter(function(c){return c&&c.active!==false&&S(c.value);}).map(contactLine).join('');
    (info.addresses||[]).filter(function(a){return a&&a.active!==false&&S(a.value);}).slice(0,1).forEach(function(a){contacts+=contactLine({type:'address',label:a.label||'Address',value:a.value,displayText:a.value});});
    if(!contacts) contacts='<div class="footer-v004-contact"><i class="fas fa-info-circle"></i><span>No contact information.</span></div>';
    var logo=site.footerLogo||site.logo||'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
    var desc=site.description||'Premium digital subscriptions, software keys, VPN, music, cloud, and productivity tools at affordable prices.';
    var cats=(appCategories||[]).map(function(c,i){return '<button onclick="goFooterCategoryV10('+i+')">'+E(c)+'</button>';}).join('');
    var pay=info.paymentImage||'https://i.postimg.cc/Gp4MHcKN/Picsart-26-05-07-23-25-34-719.png';
    var devName=info.developerName||'Meraz Hossen', devLink=info.developerLink||'http://meraz-bio.netlify.app';
    return '<footer class="footer-v004"><div class="footer-v004-wrap"><div class="footer-v004-brand"><img onclick="navigate(\'home\')" src="'+A(logo)+'" class="footer-v004-logo" alt="'+A(site.name||'SubGallery BD')+'"><div class="footer-v004-desc">'+E(desc)+'</div></div><div class="footer-v004-line"></div><div class="footer-v004-grid"><section class="footer-v004-contact-section">'+contacts+'</section><section class="footer-v004-link-section"><div class="footer-v004-links">'+policyButtons()+'</div></section><section class="footer-v004-cat-section"><div class="footer-v004-cats">'+cats+'</div></section></div><img src="'+A(pay)+'" class="footer-v004-pay" alt="Payment Methods"></div><div class="footer-v004-bottom">© 2023 - 2026 <a onclick="navigate(\'home\')">'+E(site.name||'SubGallery BD')+'</a>. All rights reserved.<br>Developed By - <a href="'+A(devLink)+'" target="_blank" rel="noopener noreferrer">'+E(devName)+'</a></div></footer>';
  };
  try{footer=window.footer;}catch(e){}

  function contactAdminCard(c){
    if(typeof footerContactRowV15==='function' && c&&c.isEditing) return footerContactRowV15(c);
    var type=L(c&&c.type), text=S(c&&(c.displayText||c.text||c.value));
    return '<div class="sg-admin-footer-card"><div class="sg-admin-footer-card-top"><div class="sg-admin-footer-title"><i class="'+A(cIcon(type))+' text-primary"></i>'+E((c&&c.label)||'Contact')+'</div><button onclick="toggleFooterContactV15('+Number(c.id)+')" class="admin-active-btn '+(c&&c.active===false?'off':'on')+'">'+(c&&c.active===false?'HIDDEN':'ACTIVE')+'</button></div><div class="sg-admin-footer-body"><b>'+E(text)+'</b><br>'+E((c&&c.value)||'')+'</div><div class="sg-admin-footer-actions"><button onclick="editFooterContact('+Number(c.id)+')" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterContact('+Number(c.id)+')" class="admin-text-btn delete">Delete</button></div></div>';
  }
  function policyAdminCard(k,p){
    if(typeof footerPolicyRowV15==='function' && p&&p.isEditing) return footerPolicyRowV15(k,p,'policy');
    return '<div class="sg-admin-footer-card"><div class="sg-admin-footer-card-top"><div class="sg-admin-footer-title">'+E((p&&p.title)||k)+'</div><button onclick="toggleFooterInfoPageV15(\''+A(k)+'\',\'policy\')" class="admin-active-btn '+(p&&p.active===false?'off':'on')+'">'+(p&&p.active===false?'HIDDEN':'ACTIVE')+'</button></div><div class="sg-admin-footer-body">'+E((p&&p.body)||'')+'</div><div class="sg-admin-footer-actions"><button onclick="editFooterInfoPageV15(\''+A(k)+'\',\'policy\')" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterInfoPageV15(\''+A(k)+'\',\'policy\')" class="admin-text-btn delete">Delete</button></div></div>';
  }
  window.footerInfoHTML=function(){
    ensure004(); inject004Css();
    var contactCount=(appConfig.footerInfo.contacts||[]).length+(appConfig.footerInfo.addresses||[]).length;
    var policyKeys=Object.keys(appConfig.footerInfo.policies||{});
    var footerButtonCount=3+policyKeys.length;
    var contacts=(appConfig.footerInfo.contacts||[]).map(contactAdminCard).join('');
    var policies=policyKeys.map(function(k){return policyAdminCard(k,appConfig.footerInfo.policies[k]);}).join('');
    return '<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="sg-admin-footer-header"><h3><i class="fas fa-address-book text-primary"></i> Contact Information</h3><span class="sg-admin-count-badge">Total: '+contactCount+'</span></div><div class="admin-add-wrap mb-4"><button onclick="addFooterContact()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Contact</button></div><div class="sg-admin-footer-grid mb-7">'+(contacts||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No contact information found.</p>')+'</div><div class="sg-admin-footer-header"><h3><i class="fas fa-file-lines text-primary"></i> Footer Information</h3><span class="sg-admin-count-badge">Total: '+footerButtonCount+'</span></div><div class="admin-add-wrap mb-4"><button onclick="addFooterPolicyV15()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Footer Info</button></div><div class="sg-admin-footer-grid">'+(policies||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No footer information found.</p>')+'</div></div>';
  };
  try{footerInfoHTML=window.footerInfoHTML;}catch(e){}
  document.addEventListener('DOMContentLoaded',inject004Css,true);
  if(document.readyState!=='loading')inject004Css();
  window.sgFirebaseV004Check=function(){return {version:'SubGalleryBD004',footer:'mobile original style + desktop 3 equal columns',adminFooter:'desktop actions inline + total counts'};};
})();


/* ================= SubGalleryBD005 FINAL REQUEST FIXES =================
   - No visible Firebase/card jumping: product reveal animation disabled; data sync is silent.
   - Admin product reorder saves order to localStorage + Firebase site/state + products collection.
   - Footer restored: compact mobile, 3 equal desktop columns, no option removed.
   - Store Control counts fixed for Footer Info and Website Info.
   - Product view returns to previous scroll position and uses clean zoom animation.
   - Profile edit uses image upload instead of photo URL text.
*/
(function(){
  const VERSION='SubGalleryBD005';
  const IMGBB_KEY=(window.SG_IMGBB_KEY||'');
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function E(v){try{return typeof esc==='function'?esc(v):String(v??'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}catch(e){return String(v??'');}}
  function A(v){try{return typeof attr==='function'?attr(v):E(v).replace(/`/g,'&#96;');}catch(e){return String(v??'');}}
  function root(){return document.getElementById('app-content') || (typeof app!=='undefined'?app:null);}
  function fb(){return window.SG_FIREBASE||null;}
  function ok(m){try{toast(m,'success');}catch(e){}}
  function bad(m){try{toast(m,'error');}catch(e){alert(m);}}
  function ensure005(){
    try{ if(typeof ensureV15Config==='function') ensureV15Config(); else if(typeof ensureSiteConfig==='function') ensureSiteConfig(); }catch(e){}
    window.appConfig=window.appConfig||appConfig||{}; appConfig.site=appConfig.site||{}; appConfig.footerInfo=appConfig.footerInfo||{};
    appConfig.footerInfo.contacts=Array.isArray(appConfig.footerInfo.contacts)?appConfig.footerInfo.contacts:[];
    appConfig.footerInfo.addresses=Array.isArray(appConfig.footerInfo.addresses)?appConfig.footerInfo.addresses:[];
    appConfig.footerInfo.policies=appConfig.footerInfo.policies||{};
    appConfig.footerInfo.extraPages=appConfig.footerInfo.extraPages||{};
    appConfig.footerInfo.developerName=appConfig.footerInfo.developerName||'Meraz Hossen';
    appConfig.footerInfo.developerLink=appConfig.footerInfo.developerLink||'http://meraz-bio.netlify.app';
  }
  function inject005Css(){
    if(document.getElementById('sg-v005-css')) return;
    const css=`
      /* Stop product/card jumping. Firebase can sync silently, but visible cards do not bounce. */
      .reveal-card,.reveal-card.show{opacity:1!important;transform:none!important;transition:box-shadow .16s ease,border-color .16s ease!important;}
      .reveal-card:hover{transform:none!important;box-shadow:0 10px 24px rgba(15,23,42,.10)!important;}
      button,.nav-item,.admin-text-btn,.admin-add-btn,.footer-v005 button,.main-btn{transition:background-color .16s ease,color .16s ease,border-color .16s ease,box-shadow .16s ease,opacity .16s ease!important;}
      .page-zoom{animation:sgV005Fade .16s ease both!important;}
      .product-page-v18,.sg-product-page-v005{animation:sgV005ZoomIn .18s ease both!important;transform-origin:center center!important;}
      .sg-product-zoom-out,.page-zoom-out{animation:sgV005ZoomOut .16s ease both!important;}
      @keyframes sgV005Fade{from{opacity:.92}to{opacity:1}}
      @keyframes sgV005ZoomIn{from{opacity:.72;transform:scale(.965)}to{opacity:1;transform:scale(1)}}
      @keyframes sgV005ZoomOut{from{opacity:1;transform:scale(1)}to{opacity:.55;transform:scale(.965)}}

      /* Mobile product name: one clean line for normal names like YouTube Premium / Crunchyroll Premium. */
      .reveal-card h3,.product-card h3,.product-title,.product-name{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important;line-height:1.25!important;letter-spacing:-.01em!important;display:block!important;max-width:100%!important;}
      @media(max-width:767px){.reveal-card h3{font-size:13px!important;min-height:17px!important}.reveal-card .p-3{padding:.68rem!important}.reveal-card img{image-rendering:auto!important}}

      /* Compact trust badge in product detail - like the first screenshot. */
      .product-detail-col-v161 .border-t .bg-primary.rounded-xl,.product-right-v18 .border-t .bg-primary.rounded-xl{min-height:0!important;padding:.7rem .78rem!important;gap:.65rem!important;align-items:center!important;overflow:hidden!important;}
      .product-detail-col-v161 .border-t .bg-primary.rounded-xl .w-9,.product-right-v18 .border-t .bg-primary.rounded-xl .w-9{width:2.35rem!important;height:2.35rem!important;min-width:2.35rem!important;font-size:1rem!important;}
      .product-detail-col-v161 .border-t .bg-primary.rounded-xl p,.product-right-v18 .border-t .bg-primary.rounded-xl p{white-space:nowrap!important;line-height:1.18!important;margin:0!important;}
      .product-detail-col-v161 .border-t .bg-primary.rounded-xl .text-\[10px\],.product-right-v18 .border-t .bg-primary.rounded-xl .text-\[10px\]{font-size:10px!important;}
      .product-detail-col-v161 .border-t .bg-primary.rounded-xl .text-xs,.product-right-v18 .border-t .bg-primary.rounded-xl .text-xs{font-size:12px!important;}
      .product-detail-col-v161 .border-t .bg-primary.rounded-xl .text-right,.product-right-v18 .border-t .bg-primary.rounded-xl .text-right{min-width:108px!important;text-align:center!important;padding-left:.65rem!important;}
      @media(max-width:380px){.product-detail-col-v161 .border-t .bg-primary.rounded-xl .text-xs,.product-right-v18 .border-t .bg-primary.rounded-xl .text-xs{font-size:10px!important}.product-detail-col-v161 .border-t .bg-primary.rounded-xl .text-right,.product-right-v18 .border-t .bg-primary.rounded-xl .text-right{min-width:96px!important}}

      /* Pull refresh is back, but compact and invisible unless user pulls down. */
      #sg-native-refresh{position:absolute!important;top:8px!important;left:50%!important;z-index:80!important;width:34px!important;height:34px!important;border-radius:999px!important;background:#fff!important;box-shadow:0 10px 26px rgba(15,23,42,.16)!important;display:flex!important;align-items:center!important;justify-content:center!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;transform:translateX(-50%) translateY(-120%)!important;transition:.18s ease!important;}
      #sg-native-refresh.show{opacity:1!important;visibility:visible!important;transform:translateX(-50%) translateY(10px)!important;}
      #sg-native-refresh span{width:17px!important;height:17px!important;border:3px solid #ede9fe!important;border-top-color:var(--primary,#9b2cfa)!important;border-radius:50%!important;display:block!important;}
      #sg-native-refresh.loading span{animation:sgV005Spin .65s linear infinite!important;}
      @keyframes sgV005Spin{to{transform:rotate(360deg)}}

      /* Footer final: original mobile feel, short height, no option removed; desktop 3 equal columns. */
      .footer-v005{background:var(--footer,#211e2b)!important;color:#aeb7c4!important;border-top:4px solid var(--primary,#9b2cfa)!important;margin-top:1.5rem!important;font-weight:400!important;}
      .footer-v005-wrap{max-width:1180px!important;margin:0 auto!important;padding:1rem 1rem .85rem!important;}
      .footer-v005-brand{text-align:left!important;}
      .footer-v005-logo{height:3.8rem!important;max-width:100%!important;width:auto!important;object-fit:contain!important;object-position:left center!important;display:block!important;margin:0 0 .55rem!important;cursor:pointer!important;}
      .footer-v005-desc{font-size:.78rem!important;line-height:1.45!important;color:#aeb7c4!important;margin:.1rem 0 .65rem!important;white-space:pre-wrap!important;}
      .footer-v005-line{height:1px!important;background:rgba(255,255,255,.12)!important;margin:.65rem 0!important;width:100%!important;}
      .footer-v005-grid{display:grid!important;grid-template-columns:1fr 1fr!important;column-gap:1rem!important;row-gap:.8rem!important;align-items:start!important;}
      .footer-v005-section-title{display:none!important;}
      .footer-v005-contact-section{grid-column:1/-1!important;border-bottom:1px solid rgba(255,255,255,.12)!important;padding-bottom:.55rem!important;margin-bottom:.1rem!important;}
      .footer-v005-contact{display:flex!important;align-items:flex-start!important;gap:.55rem!important;margin:.34rem 0!important;font-size:.78rem!important;line-height:1.35!important;color:#aeb7c4!important;max-width:100%!important;background:transparent!important;border:0!important;padding:0!important;width:auto!important;}
      .footer-v005-contact>i{color:var(--primary,#9b2cfa)!important;width:16px!important;min-width:16px!important;text-align:center!important;margin-top:2px!important;font-size:.86rem!important;line-height:1.35!important;}
      .footer-v005-contact span{display:block!important;min-width:0!important;word-break:normal!important;overflow-wrap:anywhere!important;}
      .footer-v005-contact b{font-weight:500!important;color:#cbd5e1!important;margin-right:.2rem!important;}
      .footer-v005-contact a{display:inline!important;color:#aeb7c4!important;text-decoration:none!important;background:transparent!important;border:0!important;padding:0!important;margin:0!important;width:auto!important;max-width:max-content!important;line-height:inherit!important;word-break:break-word!important;}
      .footer-v005-contact a:hover{color:#fff!important;text-decoration:underline!important;}
      .footer-v005-links,.footer-v005-cats{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.42rem!important;background:transparent!important;border:0!important;padding:0!important;margin:0!important;}
      .footer-v005-links button,.footer-v005-cats button{background:transparent!important;border:0!important;box-shadow:none!important;color:#aeb7c4!important;padding:0!important;margin:0!important;border-radius:0!important;font-size:.84rem!important;font-weight:400!important;line-height:1.3!important;text-align:left!important;text-decoration:none!important;cursor:pointer!important;white-space:normal!important;}
      .footer-v005-links button:hover,.footer-v005-cats button:hover{color:#fff!important;text-decoration:underline!important;}
      .footer-v005-pay{width:100%!important;max-width:520px!important;display:block!important;margin:.9rem auto .25rem!important;border-radius:12px!important;background:#fff!important;padding:.25rem!important;object-fit:contain!important;}
      .footer-v005-bottom{text-align:center!important;border-top:1px solid rgba(255,255,255,.12)!important;padding:.8rem .9rem 1rem!important;color:#9aa4b2!important;font-size:.8rem!important;line-height:1.65!important;}
      .footer-v005-bottom a{color:var(--primary,#9b2cfa)!important;text-decoration:none!important;font-weight:500!important;cursor:pointer!important;}
      .footer-v005-bottom a:hover{color:#fff!important;text-decoration:underline!important;}
      @media(min-width:768px){
        .footer-v005-wrap{padding:2.05rem 2.4rem 1.15rem!important;}
        .footer-v005-logo{height:5rem!important;margin-bottom:.75rem!important;}
        .footer-v005-desc{font-size:.92rem!important;line-height:1.55!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin-bottom:1rem!important;}
        .footer-v005-line{margin:1rem 0 1.25rem!important;}
        .footer-v005-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:2.6rem!important;}
        .footer-v005-contact-section{grid-column:auto!important;border-bottom:0!important;padding-bottom:0!important;margin-bottom:0!important;}
        .footer-v005-section-title{display:block!important;color:#dbe2ee!important;font-size:.9rem!important;font-weight:800!important;margin:0 0 .65rem!important;}
        .footer-v005-contact{font-size:.86rem!important;margin:.45rem 0!important;line-height:1.45!important;}
        .footer-v005-links{align-items:center!important;text-align:center!important;}
        .footer-v005-links button{text-align:center!important;font-size:.88rem!important;}
        .footer-v005-cats{align-items:flex-start!important;}
        .footer-v005-cats button{font-size:.88rem!important;}
        .footer-v005-pay{max-width:690px!important;margin-top:1.35rem!important;}
      }

      /* Admin footer desktop cards: active/edit/delete same row; mobile unchanged and aligned. */
      .sg-admin-footer-header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:0 0 14px!important;padding-bottom:12px!important;border-bottom:1px solid #eef2f7!important;}
      .sg-admin-footer-header h3{font-size:14px!important;font-weight:900!important;color:#111827!important;display:flex!important;align-items:center!important;gap:8px!important;margin:0!important;}
      .sg-admin-count-badge{font-size:11px!important;font-weight:900!important;color:var(--primary,#9b2cfa)!important;background:var(--soft,#f3e8ff)!important;border-radius:999px!important;padding:5px 9px!important;white-space:nowrap!important;}
      .sg-admin-footer-grid{display:grid!important;grid-template-columns:1fr!important;gap:14px!important;}
      @media(min-width:768px){.sg-admin-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;}}
      .sg-admin-footer-card{background:#fff!important;border:1px solid #e5e7eb!important;border-radius:16px!important;padding:14px!important;box-shadow:0 8px 22px rgba(15,23,42,.045)!important;min-width:0!important;}
      .sg-admin-footer-card-top{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;border-bottom:1px solid #eef2f7!important;padding-bottom:10px!important;margin-bottom:10px!important;}
      .sg-admin-footer-title{font-weight:900!important;color:#111827!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;min-width:0!important;display:flex!important;align-items:center!important;gap:6px!important;}
      .sg-admin-footer-body{font-size:12px!important;color:#64748b!important;background:#f8fafc!important;border:1px solid #eef2f7!important;border-radius:12px!important;padding:10px!important;margin-bottom:10px!important;white-space:pre-wrap!important;word-break:break-word!important;}
      .sg-admin-footer-actions{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;flex-wrap:nowrap!important;}
      @media(min-width:768px){
        .sg-admin-footer-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto auto auto!important;align-items:center!important;column-gap:8px!important;row-gap:10px!important;}
        .sg-admin-footer-card-top{display:contents!important;border:0!important;padding:0!important;margin:0!important;}
        .sg-admin-footer-title{grid-column:1!important;}
        .sg-admin-footer-card-top .admin-active-btn{grid-column:2!important;justify-self:end!important;}
        .sg-admin-footer-actions{display:contents!important;}
        .sg-admin-footer-actions .edit{grid-column:3!important;justify-self:end!important;}
        .sg-admin-footer-actions .delete{grid-column:4!important;justify-self:end!important;}
        .sg-admin-footer-body{grid-column:1/-1!important;margin:0!important;}
      }
      @media(max-width:767px){.sg-admin-footer-card-top{align-items:flex-start!important}.sg-admin-footer-actions{justify-content:flex-start!important}.footer-contact-card .footer-contact-view{align-items:flex-start!important}}

      /* Product admin arrows. */
      .sg-prod-order-actions{display:flex;gap:5px;margin-right:4px;}
      .sg-prod-order-actions button{width:32px;height:32px;border-radius:10px;border:1px solid #e5e7eb;background:#f8fafc;color:#64748b;display:inline-flex;align-items:center;justify-content:center;}
      .sg-prod-order-actions button:hover{background:#f3e8ff;color:var(--primary,#9b2cfa);border-color:#e9d5ff;}

      /* Profile edit upload instead of URL. */
      .sg-profile-hero-v002{position:relative!important;top:auto!important;}
      .sg-photo-upload-box-v005{border:2px dashed #e9d5ff;background:#faf5ff;border-radius:16px;padding:14px;text-align:center;margin-bottom:12px;color:#6b21a8;font-weight:800;font-size:13px;cursor:pointer;display:block;}
      .sg-photo-upload-box-v005 input{display:none!important;}
      .sg-photo-preview-v005{width:86px;height:86px;border-radius:50%;object-fit:cover;margin:0 auto 12px;display:block;background:#f3e8ff;color:var(--primary,#9b2cfa);}
      .sg-profile-default-v005{width:86px;height:86px;border-radius:50%;background:#f3e8ff;color:var(--primary,#9b2cfa);display:flex;align-items:center;justify-content:center;font-size:34px;margin:0 auto 12px;}
    `;
    const st=document.createElement('style');st.id='sg-v005-css';st.textContent=css;document.head.appendChild(st);
  }

  function cIcon(type){ type=L(type); if(type==='phone'||type==='call')return'fas fa-phone'; if(type==='whatsapp')return'fab fa-whatsapp'; if(type==='facebook')return'fab fa-facebook-f'; if(type==='email')return'fas fa-envelope'; if(type==='telegram')return'fab fa-telegram-plane'; if(type==='address')return'fas fa-location-dot'; return'fas fa-link'; }
  function cHref(c){ var type=L(c&&c.type), val=S(c&&c.value); if(type==='phone'||type==='call')return'tel:'+val.replace(/\s+/g,''); if(type==='whatsapp'){var n=val.replace(/\D/g,''); if(n.startsWith('0'))n='88'+n; if(!n.startsWith('88'))n='88'+n; return'https://wa.me/'+n;} if(type==='email')return'mailto:'+val; if(type==='telegram')return val.startsWith('http')?val:'https://t.me/'+val.replace(/^@/,''); if(type==='facebook')return val.startsWith('http')?val:'https://facebook.com/'+val.replace(/^@/,''); if(type==='address')return'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(val); return val.startsWith('http')?val:'#'; }
  function contactLine(c){ var type=L(c&&c.type), href=cHref(c), target=(type==='call'||type==='phone'||type==='email')?'_self':'_blank'; var text=S(c&&(c.displayText||c.text||c.value)) || 'Contact'; return '<div class="footer-v005-contact"><i class="'+A(cIcon(type))+'"></i><span><b>'+E((c&&c.label)||'Contact')+':</b><a href="'+A(href)+'" target="'+target+'" rel="noopener noreferrer">'+E(text)+'</a></span></div>'; }
  function policyButtons(){
    var info=appConfig.footerInfo||{}, done={};
    var fixed='<button onclick="renderAboutPageV002&&renderAboutPageV002()">About us</button><button onclick="(window.renderBlogV002?renderBlogV002():renderInfoPageV161&&renderInfoPageV161(\'blog\'))">Blog page</button><button onclick="renderResellerPageV161&&renderResellerPageV161()">Reseller</button>';
    var order=['delivery','privacy','terms','return'];
    var policies=order.map(function(k){var p=info.policies&&info.policies[k]; if(!p||p.active===false)return''; done[k]=1; return '<button onclick="policy(\''+String(k).replace(/'/g,"\\'")+'\')">'+E(p.title||k)+'</button>';}).join('');
    Object.keys(info.policies||{}).forEach(function(k){ if(done[k])return; var p=info.policies[k]; if(!p||p.active===false)return; policies+='<button onclick="policy(\''+String(k).replace(/'/g,"\\'")+'\')">'+E(p.title||k)+'</button>'; });
    return fixed+policies;
  }
  function footerInfoCount(){ensure005(); var policies=Object.keys(appConfig.footerInfo.policies||{}).length; var extra=Object.keys(appConfig.footerInfo.extraPages||{}).filter(function(k){return !/^(about|blog|reseller)$/i.test(k);}).length; return 3+policies+extra;}
  function contactCount(){ensure005(); return (appConfig.footerInfo.contacts||[]).length+(appConfig.footerInfo.addresses||[]).length;}
  window.footer=function(){
    ensure005(); inject005Css();
    var info=appConfig.footerInfo||{}, site=appConfig.site||{};
    var contacts=(info.contacts||[]).filter(function(c){return c&&c.active!==false&&S(c.value);}).map(contactLine).join('');
    (info.addresses||[]).filter(function(a){return a&&a.active!==false&&S(a.value);}).slice(0,1).forEach(function(a){contacts+=contactLine({type:'address',label:a.label||'Address',value:a.value,displayText:a.value});});
    if(!contacts) contacts='<div class="footer-v005-contact"><i class="fas fa-info-circle"></i><span>No contact information.</span></div>';
    var logo=site.footerLogo||site.logo||'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';
    var desc=site.description||'Premium digital subscriptions, software keys, VPN, music, cloud, and productivity tools at affordable prices.';
    var cats=(appCategories||[]).map(function(c,i){return '<button onclick="goFooterCategoryV10('+i+')">'+E(c)+'</button>';}).join('');
    var pay=info.paymentImage||'https://i.postimg.cc/Gp4MHcKN/Picsart-26-05-07-23-25-34-719.png';
    var devName=info.developerName||'Meraz Hossen', devLink=info.developerLink||'http://meraz-bio.netlify.app';
    return '<footer class="footer-v005"><div class="footer-v005-wrap"><div class="footer-v005-brand"><img onclick="navigate(\'home\')" src="'+A(logo)+'" class="footer-v005-logo" alt="'+A(site.name||'SubGallery BD')+'"><div class="footer-v005-desc">'+E(desc)+'</div></div><div class="footer-v005-line"></div><div class="footer-v005-grid"><section class="footer-v005-contact-section"><div class="footer-v005-section-title">Contact Information</div>'+contacts+'</section><section class="footer-v005-link-section"><div class="footer-v005-section-title">Footer Information</div><div class="footer-v005-links">'+policyButtons()+'</div></section><section class="footer-v005-cat-section"><div class="footer-v005-section-title">Categories</div><div class="footer-v005-cats">'+cats+'</div></section></div><img src="'+A(pay)+'" class="footer-v005-pay" alt="Payment Methods"></div><div class="footer-v005-bottom">© 2023 - 2026 <a onclick="navigate(\'home\')">'+E(site.name||'SubGallery BD')+'</a>. All rights reserved.<br>Developed By - <a href="'+A(devLink)+'" target="_blank" rel="noopener noreferrer">'+E(devName)+'</a></div></footer>';
  };
  try{footer=window.footer;}catch(e){}

  function contactAdminCard(c){
    if(c&&c.isEditing){ if(typeof footerContactRowV15==='function')return footerContactRowV15(c); if(typeof footerContactRowV11==='function')return footerContactRowV11(c); }
    var type=L(c&&c.type), text=S(c&&(c.displayText||c.text||c.value));
    return '<div class="sg-admin-footer-card"><div class="sg-admin-footer-card-top"><div class="sg-admin-footer-title"><i class="'+A(cIcon(type))+' text-primary"></i>'+E((c&&c.label)||'Contact')+'</div><button onclick="toggleFooterContactV15('+Number(c.id)+')" class="admin-active-btn '+(c&&c.active===false?'off':'on')+'">'+(c&&c.active===false?'HIDDEN':'ACTIVE')+'</button></div><div class="sg-admin-footer-body"><b>'+E(text)+'</b><br>'+E((c&&c.value)||'')+'</div><div class="sg-admin-footer-actions"><button onclick="editFooterContact('+Number(c.id)+')" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterContact('+Number(c.id)+')" class="admin-text-btn delete">Delete</button></div></div>';
  }
  function addressAdminCard(a){
    if(a&&a.isEditing && typeof footerAddressRowV8==='function')return footerAddressRowV8(a);
    return '<div class="sg-admin-footer-card"><div class="sg-admin-footer-card-top"><div class="sg-admin-footer-title"><i class="fas fa-location-dot text-primary"></i>'+E((a&&a.label)||'Address')+'</div><button onclick="toggleFooterAddressV8('+Number(a.id)+')" class="admin-active-btn '+(a&&a.active===false?'off':'on')+'">'+(a&&a.active===false?'HIDDEN':'ACTIVE')+'</button></div><div class="sg-admin-footer-body">'+E((a&&a.value)||'')+'</div><div class="sg-admin-footer-actions"><button onclick="editFooterAddressV8('+Number(a.id)+')" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterAddressV8('+Number(a.id)+')" class="admin-text-btn delete">Delete</button></div></div>';
  }
  function policyAdminCard(k,p){
    if(p&&p.isEditing && typeof footerPolicyRowV15==='function') return footerPolicyRowV15(k,p,'policy');
    return '<div class="sg-admin-footer-card"><div class="sg-admin-footer-card-top"><div class="sg-admin-footer-title">'+E((p&&p.title)||k)+'</div><button onclick="toggleFooterInfoPageV15(\''+A(k)+'\',\'policy\')" class="admin-active-btn '+(p&&p.active===false?'off':'on')+'">'+(p&&p.active===false?'HIDDEN':'ACTIVE')+'</button></div><div class="sg-admin-footer-body">'+E((p&&p.body)||'')+'</div><div class="sg-admin-footer-actions"><button onclick="editFooterInfoPageV15(\''+A(k)+'\',\'policy\')" class="admin-text-btn edit">Edit</button><button onclick="deleteFooterInfoPageV15(\''+A(k)+'\',\'policy\')" class="admin-text-btn delete">Delete</button></div></div>';
  }
  window.footerInfoHTML=function(){
    ensure005(); inject005Css();
    var contacts=(appConfig.footerInfo.contacts||[]).map(contactAdminCard).join('')+(appConfig.footerInfo.addresses||[]).map(addressAdminCard).join('');
    var policyKeys=Object.keys(appConfig.footerInfo.policies||{});
    var policies=policyKeys.map(function(k){return policyAdminCard(k,appConfig.footerInfo.policies[k]);}).join('');
    return '<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="sg-admin-footer-header"><h3><i class="fas fa-address-book text-primary"></i> Contact Information</h3><span class="sg-admin-count-badge">Total: '+contactCount()+'</span></div><div class="admin-add-wrap mb-4"><button onclick="addFooterContact()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Contact</button></div><div class="sg-admin-footer-grid mb-7">'+(contacts||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No contact information found.</p>')+'</div><div class="sg-admin-footer-header"><h3><i class="fas fa-file-lines text-primary"></i> Footer Information</h3><span class="sg-admin-count-badge">Total: '+footerInfoCount()+'</span></div><div class="admin-add-wrap mb-4"><button onclick="addFooterPolicyV15()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Footer Info</button></div><div class="sg-admin-footer-grid">'+(policies||'<p class="text-sm text-gray-500 bg-gray-50 p-6 rounded-xl border border-dashed">No footer information found.</p>')+'</div></div>';
  };
  try{footerInfoHTML=window.footerInfoHTML;}catch(e){}

  window.siteInfoFunctionCountV9=function(){return 5;}; try{siteInfoFunctionCountV9=window.siteInfoFunctionCountV9;}catch(e){}
  window.storeControlHTML=function(){
    ensure005(); var th=(typeof v10Themes==='function'?v10Themes():themes)||[];
    return '<div class="admin-card"><div class="admin-title"><i class="fas fa-gears text-primary"></i> Store Control</div><div class="admin-grid">'
      +stat('Payments',(paymentGateways||[]).length,"switchAdminTab('payments')",'linear-gradient(135deg,#f0fdf4,#dcfce7)')
      +stat('Plugins',Object.keys(appConfig.plugins||{}).length,"switchAdminTab('plugins')",'linear-gradient(135deg,#f0f9ff,#e0f2fe)')
      +stat('Themes',th.length,"switchAdminTab('themes')",'linear-gradient(135deg,#faf5ff,#f3e8ff)')
      +stat('Sliders',(appSliders||[]).length,"switchAdminTab('sliders')",'linear-gradient(135deg,#fff7ed,#ffedd5)')
      +stat('Footer Info',footerInfoCount(),"switchAdminTab('footer_info')",'linear-gradient(135deg,#f8fafc,#e2e8f0)')
      +stat('Website Info',5,"switchAdminTab('site_info')",'linear-gradient(135deg,#eef2ff,#e0e7ff)')
      +stat('Menu Control',(appConfig.menuItems||[]).length,"switchAdminTab('menu_control')",'linear-gradient(135deg,#fef2f2,#fee2e2)')
      +'</div></div>';
  };
  try{storeControlHTML=window.storeControlHTML;}catch(e){}

  function imgFallback(name){return 'https://placehold.co/500x500/f3e8ff/9b2cfa?text='+encodeURIComponent(String(name||'Product').slice(0,14));}
  window.productCard=function(p){
    p=p||{}; var prices=(p.variants||[]).map(function(v){return +v.price;}).filter(Boolean), min=prices.length?Math.min.apply(null,prices):(+p.price||0), max=prices.length?Math.max.apply(null,prices):(+p.price||0), range=min===max?'৳'+min:'৳'+min+' - ৳'+max, disc=p.originalPrice>p.price?'<div class="absolute top-2 right-2 bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full z-20">-'+Math.round((p.originalPrice-p.price)/p.originalPrice*100)+'%</div>':'';
    var img=S(p.imgUrl)||imgFallback(p.name);
    return '<div onclick="renderProduct('+Number(p.id)+')" class="reveal-card bg-white rounded-xl shadow border border-gray-100 overflow-hidden cursor-pointer flex flex-col relative hover:scale-[1.02] transition" data-product-id="'+A(p.id)+'">'+disc+'<div class="bg-gray-100 h-40 md:h-48 overflow-hidden border-b relative"><img src="'+A(img)+'" onerror="this.onerror=null;this.src=\''+A(imgFallback(p.name))+'\'" class="w-full h-full object-cover" loading="lazy" alt="'+A(p.name)+'"></div><div class="p-3 md:p-4 flex flex-col flex-1"><h3 class="text-sm md:text-base font-bold text-gray-800 mb-2 leading-tight" title="'+A(p.name)+'">'+E(p.name)+'</h3><p class="text-primary font-bold mt-auto text-[13px] md:text-lg">'+E(range)+'</p></div></div>';
  };
  try{productCard=window.productCard;}catch(e){}
  window.reveal=function(){try{document.querySelectorAll('.reveal-card').forEach(function(el){el.classList.add('show');});}catch(e){}}; try{reveal=window.reveal;}catch(e){}

  function stampOrder(){(allProducts||[]).forEach(function(p,i){if(p){p.sortOrder=i;p.order=i;p.updatedAtMs=Date.now();}});}
  var productSyncTimer=null;
  async function syncProductsNow(reason){
    stampOrder();
    try{localStorage.setItem('userpanel_sg_products',JSON.stringify(allProducts||[]));}catch(e){}
    var b=fb(); if(!b) return false;
    try{
      if(typeof b.saveSiteState==='function') await b.saveSiteState({products:allProducts||[],categories:appCategories||[],categoryData:categoryData||{},payments:paymentGateways||[],sliders:appSliders||[],config:appConfig||{},idCounter:idCounter||Date.now(),schemaVersion:VERSION,updatedFrom:reason||'products'});
      if(typeof b.saveProduct==='function'){
        await Promise.all((allProducts||[]).slice(0,1200).map(function(p,i){p.sortOrder=i;p.order=i;return b.saveProduct(p).catch(function(){});}));
      }
      return true;
    }catch(e){console.warn('Product order Firebase sync failed',e);return false;}
  }
  function scheduleProductSync(reason){clearTimeout(productSyncTimer);productSyncTimer=setTimeout(function(){syncProductsNow(reason);},350);}
  var prevSaveAll005=typeof saveAll==='function'?saveAll:null;
  if(prevSaveAll005){
    window.saveAll=function(){stampOrder(); var r=prevSaveAll005.apply(this,arguments); scheduleProductSync('saveAll'); return r;};
    try{saveAll=window.saveAll;}catch(e){}
  }
  window.moveProductV005=function(id,dir){
    var i=(allProducts||[]).findIndex(function(p){return String(p.id)===String(id);}); if(i<0)return;
    var j=dir<0?i-1:i+1; if(j<0||j>=allProducts.length)return;
    var tmp=allProducts[i]; allProducts[i]=allProducts[j]; allProducts[j]=tmp; stampOrder();
    try{saveAll();}catch(e){} ok('Product order updated'); if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else if(typeof renderAdmin==='function')renderAdmin();
  };
  window.refreshProductsFromFirebaseV005=async function(){
    var b=fb(); if(!b) return bad('Firebase is not ready.');
    try{
      var state=typeof b.loadSiteState==='function'?await b.loadSiteState():null;
      var products=null; try{if(typeof b.loadProducts==='function') products=await b.loadProducts(1200);}catch(e){}
      if(state&&Array.isArray(state.products)&&state.products.length) products=state.products;
      if(Array.isArray(products)&&products.length){products.sort(function(a,b){return (Number(a.sortOrder??a.order??999999)-Number(b.sortOrder??b.order??999999));}); allProducts=products.map(function(p){return Object.assign({},p,{id:Number(p.id)||p.id});}); try{normalize();}catch(e){} try{saveAll();}catch(e){} if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else if(typeof renderAdmin==='function')renderAdmin(); ok('Products refreshed');}
      else bad('No Firebase product data found.');
    }catch(e){bad('Product refresh failed.'); console.warn(e);}
  };
  window.productsHTML=function(){
    var list=allProducts||[]; if(typeof currentProductFilterV5!=='undefined'){ if(currentProductFilterV5==='stock') list=list.filter(function(p){return p.stockStatus==='stock';}); if(currentProductFilterV5==='soldout') list=list.filter(function(p){return p.stockStatus==='soldout';}); }
    var h='<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4 flex items-center justify-between gap-3 flex-wrap"><button onclick="openProductForm()" class="admin-add-btn"><i class="fas fa-plus"></i> Add New Product</button><button onclick="refreshProductsFromFirebaseV005()" class="admin-add-btn" style="background:#f8fafc!important;color:#334155!important;border:1px solid #e5e7eb!important;box-shadow:none!important"><i class="fas fa-rotate"></i> Refresh</button></div><div id="admin-product-list" class="grid grid-cols-1 md:grid-cols-2 gap-3">';
    list.forEach(function(p){h+='<div class="bg-white p-3 rounded-xl shadow-sm border admin-row-flex" data-id="'+A(p.id)+'"><div class="flex items-center gap-3 flex-1 min-w-0"><div class="drag-handle p-2 text-gray-300 cursor-grab text-lg shrink-0"><i class="fas fa-grip-vertical"></i></div><img src="'+A(p.imgUrl||imgFallback(p.name))+'" onerror="this.onerror=null;this.src=\''+A(imgFallback(p.name))+'\'" class="w-12 h-12 object-cover rounded-lg border bg-gray-50 shrink-0"><div class="min-w-0"><p class="text-sm font-bold text-gray-800 truncate">'+E(p.name)+'</p><p class="text-[11px] text-gray-500 mb-1"><span class="bg-purple-50 text-primary px-1.5 py-0.5 rounded mr-1 font-medium">'+E(p.cat)+'</span> Base: ৳'+(+p.price||0)+'</p><span class="admin-product-stock-badge">'+(typeof stockBadge==='function'?stockBadge(p):'')+'</span></div></div><div class="admin-actions-right"><span class="sg-prod-order-actions"><button onclick="event.stopPropagation();moveProductV005(\''+A(p.id)+'\',-1)" title="Move up"><i class="fas fa-arrow-up"></i></button><button onclick="event.stopPropagation();moveProductV005(\''+A(p.id)+'\',1)" title="Move down"><i class="fas fa-arrow-down"></i></button></span><button onclick="event.stopPropagation();openProductForm('+Number(p.id)+')" class="bg-blue-50 border text-blue-500 w-9 h-9 rounded-lg"><i class="fas fa-edit"></i></button><button onclick="event.stopPropagation();deleteProduct('+Number(p.id)+')" class="bg-red-50 border text-red-500 w-9 h-9 rounded-lg"><i class="fas fa-trash"></i></button></div></div>';});
    return h+'</div></div>';
  };
  try{productsHTML=window.productsHTML;}catch(e){}
  window.initSortable=function(){
    try{
      var el=document.getElementById('admin-product-list');
      if(el&&window.Sortable&&!el.dataset.v005Sortable){
        el.dataset.v005Sortable='1';
        new Sortable(el,{handle:'.drag-handle',animation:100,ghostClass:'sortable-ghost',onEnd:function(){
          var ids=[].slice.call(el.children).map(function(ch){return String(ch.getAttribute('data-id')||'');}).filter(Boolean); if(!ids.length)return;
          var by={}; (allProducts||[]).forEach(function(p){by[String(p.id)]=p;});
          var displayed=ids.map(function(id){return by[id];}).filter(Boolean);
          var displaySet=new Set(ids); var rest=(allProducts||[]).filter(function(p){return !displaySet.has(String(p.id));});
          allProducts=displayed.concat(rest); stampOrder(); try{saveAll();}catch(e){} syncProductsNow('reorder'); ok('Product order updated');
        }});
      }
      var cat=document.getElementById('admin-category-list');
      if(cat&&window.Sortable&&!cat.dataset.v005Sortable){cat.dataset.v005Sortable='1';new Sortable(cat,{handle:'.drag-handle',animation:120,ghostClass:'sortable-ghost',onEnd:function(e){var m=appCategories.splice(e.oldIndex,1)[0];appCategories.splice(e.newIndex,0,m);saveAll();if(typeof updateSidebarCategories==='function')updateSidebarCategories();if(typeof renderAdmin==='function')renderAdmin();}});}
    }catch(e){console.warn('Sortable init failed',e);}
  };
  try{initSortable=window.initSortable;}catch(e){}

  var oldRenderProduct005=typeof renderProduct==='function'?renderProduct:null;
  if(oldRenderProduct005){
    window.renderProduct=function(id){
      window.__sgProductReturnV005={view:currentView||'home',scroll:(root()&&root().scrollTop)||0,at:Date.now()};
      return oldRenderProduct005.apply(this,arguments);
    };
    try{renderProduct=window.renderProduct;}catch(e){}
  }
  window.productBack=function(){
    var ret=window.__sgProductReturnV005||{}, target=(ret.view&&ret.view!=='product')?ret.view:(previousView&&previousView!=='product'?previousView:'home'), y=Number(ret.scroll)||0;
    var page=root()&&root().querySelector('.page-zoom');
    var go=function(){ if(typeof navigate==='function') navigate(target); setTimeout(function(){try{root().scrollTo(0,y);}catch(e){}},30); setTimeout(function(){try{root().scrollTo(0,y);}catch(e){}},170); };
    if(page){page.classList.add('sg-product-zoom-out'); setTimeout(go,160);} else go();
  };
  try{productBack=window.productBack;}catch(e){}

  async function uploadImageToImgBB005(file){
    if(!file)throw new Error('No file selected.');
    if(!/^image\//.test(String(file.type||'')))throw new Error('Please upload an image file.');
    var key=String(window.SG_IMGBB_KEY||IMGBB_KEY||'').trim();
    if(!key)throw new Error('ImgBB API key missing.');
    var fd=new FormData(); fd.append('key',key); fd.append('image',file); fd.append('name','profilePhoto_'+Date.now());
    var res=await fetch('https://api.imgbb.com/1/upload',{method:'POST',body:fd});
    var data=await res.json().catch(function(){return null;});
    if(!res.ok||!data||!data.success)throw new Error((data&&data.error&&data.error.message)||'ImgBB upload failed');
    return (data.data&&(data.data.url||data.data.display_url||(data.data.image&&data.data.image.url)))||'';
  }
  window.sgSelectProfilePhotoV005=async function(input){
    var file=input&&input.files&&input.files[0]; if(!file)return;
    if(!/^image\//.test(file.type||'')) return bad('Please upload an image file.');
    var label=document.getElementById('profile-photo-label-v005'); if(label)label.innerHTML='<i class="fas fa-spinner fa-spin"></i> Uploading photo...';
    try{
      var url=await uploadImageToImgBB005(file); window.__sgProfilePhotoV005=url;
      var prev=document.getElementById('profile-photo-preview-v005'); if(prev)prev.outerHTML='<img id="profile-photo-preview-v005" class="sg-photo-preview-v005" src="'+A(url)+'" alt="Profile photo">';
      if(label)label.innerHTML='<i class="fas fa-check-circle"></i> Photo uploaded'; ok('Photo uploaded');
    }catch(e){
      var reader=new FileReader(); reader.onload=function(){window.__sgProfilePhotoV005=String(reader.result||''); var prev=document.getElementById('profile-photo-preview-v005'); if(prev)prev.outerHTML='<img id="profile-photo-preview-v005" class="sg-photo-preview-v005" src="'+A(window.__sgProfilePhotoV005)+'" alt="Profile photo">'; if(label)label.innerHTML='<i class="fas fa-check-circle"></i> Photo selected'; ok('Photo selected');}; reader.readAsDataURL(file);
    }
  };
  window.openProfileEditV002=function(){
    var u=currentUser||{}; window.__sgProfilePhotoV005=S(u.profilePhotoUrl||u.photoURL||u.photo||'');
    var photo=window.__sgProfilePhotoV005?'<img id="profile-photo-preview-v005" src="'+A(window.__sgProfilePhotoV005)+'" class="sg-photo-preview-v005" alt="Profile photo">':'<div id="profile-photo-preview-v005" class="sg-profile-default-v005"><i class="fas fa-user"></i></div>';
    var html='<div class="sg-edit-page-v002 page-zoom"><div class="sg-edit-card-v002"><button onclick="renderAuth()" class="sg-page-close-v002"><i class="fas fa-times"></i></button>'+photo+'<h2 class="text-center text-2xl font-black text-gray-800 mb-4">Edit Profile</h2><input id="profile-name-v002" class="inputx mb-3" placeholder="Full Name" value="'+A(u.name||'')+'"><input id="profile-phone-v002" class="inputx mb-3" placeholder="WhatsApp Number" value="'+A(u.phone||'')+'"><input id="profile-email-v002" class="inputx mb-3" placeholder="Email Address" value="'+A(u.email||'')+'"><label id="profile-photo-label-v005" class="sg-photo-upload-box-v005"><i class="fas fa-camera"></i> Upload Profile Photo<input type="file" accept="image/*" onchange="sgSelectProfilePhotoV005(this)"></label><input id="profile-pass-v002" class="inputx mb-4" placeholder="Password" value="'+A(u.password||'')+'"><button onclick="saveProfileV002()" class="main-btn"><i class="fas fa-save mr-2"></i> Save Changes</button></div></div>';
    if(typeof setApp==='function')setApp(html); else if(root()) root().innerHTML=html;
  };
  window.saveProfileV002=async function(){
    if(!currentUser)return; var n=S(document.getElementById('profile-name-v002').value), p=(typeof normalizePhone==='function'?normalizePhone(document.getElementById('profile-phone-v002').value):S(document.getElementById('profile-phone-v002').value)), e=S(document.getElementById('profile-email-v002').value), pw=S(document.getElementById('profile-pass-v002').value), ph=S(window.__sgProfilePhotoV005||currentUser.profilePhotoUrl||currentUser.photoURL||currentUser.photo||'');
    if(!n||!p||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(e))return bad('Name, phone and valid email are required.');
    Object.assign(currentUser,{name:n,phone:p,email:e,profilePhotoUrl:ph,photo:ph||currentUser.password,updatedAtMs:Date.now()});
    var idx=(appCustomers||[]).findIndex(function(c){return String(c.id)===String(currentUser.id)||L(c.email)===L(e);}); if(idx>=0)appCustomers[idx]=currentUser; else appCustomers.push(currentUser);
    try{localStorage.setItem('userpanel_sg_user',JSON.stringify(currentUser));localStorage.setItem('userpanel_sg_customers',JSON.stringify(appCustomers));}catch(e){}
    var b=fb(); if(b&&b.saveCustomer)try{await b.saveCustomer(currentUser);}catch(x){} try{saveAll();}catch(e){} ok('Profile updated'); if(typeof renderAuth==='function')renderAuth();
  };
  try{openProfileEditV002=window.openProfileEditV002;saveProfileV002=window.saveProfileV002;}catch(e){}

  function rerenderCurrentKeepScroll(savedY){
    var v=currentView||'home';
    try{ if(v==='home')renderHome(); else if(v==='shop')renderShop(); else if(v==='cart')renderCart(); else if(v==='auth')renderAuth(); else if(v==='admin')renderAdmin(); else if(v==='product'&&viewProd)updateProduct(); }
    catch(e){console.warn('Refresh render failed',e);} setTimeout(function(){try{root().scrollTo(0,savedY||0);}catch(e){}},40);
  }
  async function silentRefreshV005(savedY){
    var b=fb();
    try{
      if(b){
        var state=typeof b.loadSiteState==='function'?await b.loadSiteState():null;
        if(state){ if(Array.isArray(state.categories)&&state.categories.length)appCategories=state.categories.map(String); if(state.categoryData&&typeof state.categoryData==='object')categoryData=state.categoryData; if(Array.isArray(state.payments)&&state.payments.length)paymentGateways=state.payments; if(Array.isArray(state.sliders))appSliders=state.sliders; if(state.config&&typeof state.config==='object')appConfig=Object.assign({},appConfig,state.config,{plugins:Object.assign({},appConfig.plugins||{},(state.config||{}).plugins||{})}); if(Array.isArray(state.products)&&state.products.length)allProducts=state.products; }
        try{var prods=await b.loadProducts(1200); if(Array.isArray(prods)&&prods.length){prods.sort(function(a,b){return Number(a.sortOrder??a.order??999999)-Number(b.sortOrder??b.order??999999);}); if(!(state&&Array.isArray(state.products)&&state.products.length))allProducts=prods;}}catch(e){}
      }
      try{normalize();saveAll();}catch(e){}
    }catch(e){console.warn('Silent refresh failed',e);} rerenderCurrentKeepScroll(savedY);
  }
  function initRefresh(){
    var sc=root(); if(!sc||sc.__sgV005Refresh)return; sc.__sgV005Refresh=true;
    var ind=document.getElementById('sg-native-refresh'); if(!ind){ind=document.createElement('div'); ind.id='sg-native-refresh'; ind.innerHTML='<span></span>'; sc.appendChild(ind);} 
    var start=0, dist=0, pulling=false, saved=0;
    sc.addEventListener('touchstart',function(e){ if(sc.scrollTop>0||e.touches.length!==1)return; start=e.touches[0].clientY; dist=0; pulling=true; saved=sc.scrollTop||0; },{passive:true});
    sc.addEventListener('touchmove',function(e){ if(!pulling)return; dist=Math.max(0,e.touches[0].clientY-start); if(dist>38){ind.classList.add('show'); ind.style.transform='translateX(-50%) translateY('+Math.min(44,dist/2)+'px)';} },{passive:true});
    sc.addEventListener('touchend',function(){ if(!pulling)return; pulling=false; if(dist>78){ind.classList.add('show','loading'); silentRefreshV005(saved).then(function(){ind.classList.remove('show','loading');});} else {ind.classList.remove('show','loading'); ind.style.transform='translateX(-50%) translateY(-120%)';} },{passive:true});
  }

  function boot005(){inject005Css(); stampOrder(); try{if(typeof applyConfig==='function')applyConfig();}catch(e){} }
  document.addEventListener('DOMContentLoaded',boot005,true); if(document.readyState!=='loading')boot005(); setTimeout(boot005,500); setTimeout(boot005,1800);
  window.sgFirebaseV005Check=function(){return {version:VERSION,footerInfoCount:footerInfoCount(),contactCount:contactCount(),websiteInfoCount:5,productCount:(allProducts||[]).length,cardJumping:'off',refresh:'pull down enabled',profilePhoto:'upload enabled'};};
})();


/* ===================== SubGalleryBD V006 FINAL STABILITY PATCH =====================
   Scope: no extra UI removals; fixes product count/order, Firebase write quota spam,
   mobile product name wrapping, footer desktop/mobile layout, pull refresh, and admin footer layout.
*/
(function(){
  'use strict';
  var VERSION='V006-STABLE-NO-JUMP';
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function E(v){try{return (typeof esc==='function'?esc(v):S(v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];}));}catch(e){return S(v);}}
  function A(v){try{return (typeof attr==='function'?attr(v):E(v));}catch(e){return E(v);}}
  function ok(m){try{(window.okToast||window.toast||function(){}) (m||'Updated successfully');}catch(e){}}
  function bad(m){try{(window.err||function(x){alert(x);})(m||'Something went wrong.');}catch(e){}}
  function fb(){return window.SG_FIREBASE||null;}
  function root(){return document.getElementById('app-content')||window.app||null;}
  function localWrite(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function normalizeKey(v){return L(v).replace(/\s+/g,' ').trim();}

  function makeDefaultProducts(){
    var out=[], id=1;
    try{
      Object.keys(rawData||{}).forEach(function(cat){
        String(rawData[cat]||'').split(', ').forEach(function(item){
          if(!item)return;
          var parts=item.split('|'), name=S(parts[0]), price=Number(parts[1])||0;
          var img='';
          try{
            var hit=Object.keys(imgMap||{}).find(function(k){return name.indexOf(k)>-1;});
            img=hit?imgMap[hit]:'';
          }catch(e){}
          if(!img) img='https://placehold.co/500x500/f3e8ff/9b2cfa?text='+encodeURIComponent(name.slice(0,14));
          out.push({id:id++,cat:cat,name:name,price:price,originalPrice:Math.floor(price*1.3),imgUrl:img,stockStatus:'stock',description:'',sortOrder:id-2,order:id-2,variants:[{duration:'1 Month',price:price},{duration:'3 Month',price:Math.floor(price*2.7)},{duration:'6 Month',price:Math.floor(price*5.1)},{duration:'1 Year',price:Math.floor(price*9)}]});
        });
      });
    }catch(e){}
    return out;
  }
  function mergeMissingDefaultProducts(reason){
    var defs=makeDefaultProducts(); if(!defs.length)return false;
    var map={}; (allProducts||[]).forEach(function(p){map[normalizeKey(p&&p.name)]=true;});
    var changed=false, maxId=Math.max.apply(null,[0].concat((allProducts||[]).map(function(p){return Number(p&&p.id)||0;})));
    defs.forEach(function(d){
      if(!map[normalizeKey(d.name)]){
        var copy=Object.assign({},d);
        if((allProducts||[]).some(function(p){return String(p.id)===String(copy.id);})) copy.id=++maxId;
        copy.restoredBy='default-product-restore';
        allProducts.push(copy); changed=true;
      }
    });
    if(changed){
      try{allProducts.sort(function(a,b){return Number(a.sortOrder??a.order??999999)-Number(b.sortOrder??b.order??999999);});}catch(e){}
      try{if(typeof normalize==='function')normalize();}catch(e){}
      stampOrderV006(); localSaveOnlyV006();
    }
    return changed;
  }

  function stampOrderV006(){
    try{(allProducts||[]).forEach(function(p,i){if(p){p.sortOrder=i;p.order=i;}});}catch(e){}
  }
  function localSaveOnlyV006(){
    try{stampOrderV006();}catch(e){}
    localWrite('userpanel_sg_products',allProducts||[]);
    localWrite('userpanel_sg_categories',appCategories||[]);
    localWrite('userpanel_sg_categoryData',categoryData||{});
    localWrite('userpanel_sg_payments',paymentGateways||[]);
    localWrite('userpanel_sg_sliders',appSliders||[]);
    localWrite('userpanel_sg_config',appConfig||{});
    localWrite('userpanel_sg_orders',adminOrders||[]);
    localWrite('userpanel_sg_customers',appCustomers||[]);
  }

  var siteStateSyncTimer=null, lastSiteStateHash='';
  function statePayload(reason){
    try{stampOrderV006();}catch(e){}
    return {products:allProducts||[],categories:appCategories||[],categoryData:categoryData||{},payments:paymentGateways||[],sliders:appSliders||[],config:appConfig||{},idCounter:idCounter||Date.now(),schemaVersion:VERSION,updatedFrom:reason||'manual'};
  }
  async function syncSiteStateV006(reason){
    var b=fb(); if(!b||typeof b.saveSiteState!=='function')return false;
    var payload=statePayload(reason);
    var hash=''; try{hash=JSON.stringify({p:(payload.products||[]).map(function(p){return [p.id,p.name,p.sortOrder,p.order,p.price,p.cat,p.stockStatus,p.imgUrl];}),c:payload.categories,cf:payload.config});}catch(e){}
    if(hash && hash===lastSiteStateHash)return true;
    lastSiteStateHash=hash;
    try{await b.saveSiteState(payload);return true;}catch(e){
      var code=S(e&&e.code);
      if(code.indexOf('resource-exhausted')>-1) console.warn('Firebase quota exceeded. V006 stopped bulk product writes; wait for quota reset or upgrade quota.');
      else console.warn('Firebase site/state sync failed',e);
      return false;
    }
  }
  function scheduleSiteStateV006(reason,delay){
    clearTimeout(siteStateSyncTimer);
    siteStateSyncTimer=setTimeout(function(){syncSiteStateV006(reason);}, typeof delay==='number'?delay:1200);
  }

  // Replace previous stacked saveAll wrappers. This stops 1000-product write loops and product jumping.
  window.saveAll=function(){localSaveOnlyV006(); scheduleSiteStateV006('saveAll',1600);};
  try{saveAll=window.saveAll;}catch(e){}

  // Keep products at original 58 minimum when older versions/Firebase kept only a partial list.
  function restoreProductsOnce(){
    var changed=mergeMissingDefaultProducts('boot');
    if(changed) scheduleSiteStateV006('restore_missing_58_products',500);
  }
  setTimeout(restoreProductsOnce,250);
  setTimeout(restoreProductsOnce,1600);
  setTimeout(restoreProductsOnce,2800);
  setTimeout(restoreProductsOnce,4600);

  function imgFallbackV006(name){return 'https://placehold.co/500x500/f3e8ff/9b2cfa?text='+encodeURIComponent(String(name||'Product').slice(0,14));}

  // Product card: mobile names should not break unnecessarily; image fallback always works.
  window.productCard=function(p){
    p=p||{};
    var prices=(p.variants||[]).map(function(v){return +v.price;}).filter(Boolean), min=prices.length?Math.min.apply(null,prices):(+p.price||0), max=prices.length?Math.max.apply(null,prices):(+p.price||0), range=min===max?'৳'+min:'৳'+min+' - ৳'+max;
    var disc=p.originalPrice>p.price?'<div class="absolute top-2 right-2 bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full z-20">-'+Math.round((p.originalPrice-p.price)/p.originalPrice*100)+'%</div>':'';
    var img=S(p.imgUrl)||imgFallbackV006(p.name);
    return '<div onclick="renderProduct('+Number(p.id)+')" class="reveal-card sg-product-card-v006 bg-white rounded-xl shadow border border-gray-100 overflow-hidden cursor-pointer flex flex-col relative hover:scale-[1.02] transition" data-product-id="'+A(p.id)+'">'+disc+'<div class="bg-gray-100 h-40 md:h-48 overflow-hidden border-b relative"><img src="'+A(img)+'" onerror="this.onerror=null;this.src=\''+A(imgFallbackV006(p.name))+'\'" class="w-full h-full object-cover" loading="lazy" alt="'+A(p.name)+'"></div><div class="p-3 md:p-4 flex flex-col flex-1"><h3 class="sg-product-name-v006 text-sm md:text-base font-bold text-gray-800 mb-2 leading-tight" title="'+A(p.name)+'">'+E(p.name)+'</h3><p class="text-primary font-bold mt-auto text-[13px] md:text-lg">'+E(range)+'</p></div></div>';
  };
  try{productCard=window.productCard;}catch(e){}

  // Admin product list: remove arrow buttons. Only left drag handle controls ordering.
  window.productsHTML=function(){
    restoreProductsOnce();
    var list=(allProducts||[]).slice();
    try{ if(typeof currentProductFilterV5!=='undefined'&&currentProductFilterV5==='stock')list=list.filter(function(p){return p.stockStatus==='stock';}); if(typeof currentProductFilterV5!=='undefined'&&currentProductFilterV5==='soldout')list=list.filter(function(p){return p.stockStatus==='soldout';}); }catch(e){}
    var h='<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4 flex items-center justify-between gap-3 flex-wrap"><button onclick="openProductForm()" class="admin-add-btn"><i class="fas fa-plus"></i> Add New Product</button><button onclick="refreshProductsFromFirebaseV006()" class="admin-add-btn sg-refresh-btn-v006"><i class="fas fa-rotate"></i> Refresh</button></div><div id="admin-product-list" class="grid grid-cols-1 md:grid-cols-2 gap-3">';
    list.forEach(function(p){var img=S(p.imgUrl)||imgFallbackV006(p.name);h+='<div class="bg-white p-3 rounded-xl shadow-sm border admin-row-flex" data-id="'+A(p.id)+'"><div class="flex items-center gap-3 flex-1 min-w-0"><div class="drag-handle p-2 text-gray-300 cursor-grab text-lg shrink-0" title="Drag to reorder"><i class="fas fa-grip-vertical"></i></div><img src="'+A(img)+'" onerror="this.onerror=null;this.src=\''+A(imgFallbackV006(p.name))+'\'" class="w-12 h-12 object-cover rounded-lg border bg-gray-50 shrink-0"><div class="min-w-0"><p class="text-sm font-bold text-gray-800 truncate">'+E(p.name)+'</p><p class="text-[11px] text-gray-500 mb-1"><span class="bg-purple-50 text-primary px-1.5 py-0.5 rounded mr-1 font-medium">'+E(p.cat)+'</span> Base: ৳'+(+p.price||0)+'</p><span class="admin-product-stock-badge">'+(typeof stockBadge==='function'?stockBadge(p):'')+'</span></div></div><div class="admin-actions-right"><button onclick="event.stopPropagation();openProductForm('+Number(p.id)+')" class="bg-blue-50 border text-blue-500 w-9 h-9 rounded-lg"><i class="fas fa-edit"></i></button><button onclick="event.stopPropagation();deleteProduct('+Number(p.id)+')" class="bg-red-50 border text-red-500 w-9 h-9 rounded-lg"><i class="fas fa-trash"></i></button></div></div>';});
    return h+'</div></div>';
  };
  try{productsHTML=window.productsHTML;}catch(e){}

  window.refreshProductsFromFirebaseV006=async function(){
    var b=fb(); if(!b)return bad('Firebase is not ready.');
    try{
      var state=typeof b.loadSiteState==='function'?await b.loadSiteState():null, remote=[];
      if(state&&Array.isArray(state.products)&&state.products.length) remote=state.products;
      if(!remote.length&&typeof b.loadProducts==='function') remote=await b.loadProducts(1200);
      if(Array.isArray(remote)&&remote.length){
        allProducts=remote.map(function(p){return Object.assign({},p,{id:Number(p.id)||p.id});});
        mergeMissingDefaultProducts('refresh');
        stampOrderV006(); localSaveOnlyV006();
        try{if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else if(typeof renderAdmin==='function')renderAdmin();}catch(e){}
        scheduleSiteStateV006('refresh_merge_missing_products',350);
        ok('Products refreshed');
      }else{ mergeMissingDefaultProducts('refresh_no_remote'); localSaveOnlyV006(); scheduleSiteStateV006('refresh_restore_local_products',350); try{if(typeof renderAdmin==='function')renderAdmin();}catch(e){} ok('Products restored from default list'); }
    }catch(e){console.warn(e); bad('Product refresh failed.');}
  };

  // Sortable drag reorder; saves to localStorage and one single Firebase site/state write.
  window.initSortable=function(){
    try{
      var el=document.getElementById('admin-product-list');
      if(el&&window.Sortable&&!el.dataset.v006Sortable){
        el.dataset.v006Sortable='1';
        new Sortable(el,{handle:'.drag-handle',animation:160,ghostClass:'sortable-ghost',chosenClass:'sortable-chosen',dragClass:'sortable-drag',onEnd:function(){
          var ids=[].slice.call(el.children).map(function(ch){return String(ch.getAttribute('data-id')||'');}).filter(Boolean); if(!ids.length)return;
          var by={}; (allProducts||[]).forEach(function(p){by[String(p.id)]=p;});
          var ordered=ids.map(function(id){return by[id];}).filter(Boolean);
          var shown=new Set(ids), rest=(allProducts||[]).filter(function(p){return !shown.has(String(p.id));});
          allProducts=ordered.concat(rest); stampOrderV006(); localSaveOnlyV006();
          syncSiteStateV006('product_drag_reorder'); ok('Product order updated');
        }});
      }
      var cat=document.getElementById('admin-category-list');
      if(cat&&window.Sortable&&!cat.dataset.v006Sortable){cat.dataset.v006Sortable='1';new Sortable(cat,{handle:'.drag-handle',animation:140,ghostClass:'sortable-ghost',onEnd:function(e){var m=appCategories.splice(e.oldIndex,1)[0];appCategories.splice(e.newIndex,0,m);localSaveOnlyV006();syncSiteStateV006('category_reorder');if(typeof updateSidebarCategories==='function')updateSidebarCategories();if(typeof renderAdmin==='function')renderAdmin();}});}
    }catch(e){console.warn('Sortable init failed',e);}
  };
  try{initSortable=window.initSortable;}catch(e){}

  // Wrap product add/edit/delete to sync only once.
  var oldSaveProductV006=window.saveProduct||null;
  if(oldSaveProductV006){window.saveProduct=function(){var r=oldSaveProductV006.apply(this,arguments);setTimeout(function(){mergeMissingDefaultProducts('after_save_product');stampOrderV006();localSaveOnlyV006();syncSiteStateV006('product_save');},80);return r;};try{saveProduct=window.saveProduct;}catch(e){}}
  var oldDeleteProductV006=window.deleteProduct||null;
  if(oldDeleteProductV006){window.deleteProduct=function(id){var before=(allProducts||[]).length;var r=oldDeleteProductV006.apply(this,arguments);setTimeout(function(){stampOrderV006();localSaveOnlyV006();syncSiteStateV006('product_delete');},100);return r;};try{deleteProduct=window.deleteProduct;}catch(e){}}

  function footerInfoCountV006(){
    var info=(appConfig&&appConfig.footerInfo)||{};
    var fixed=3; // About us, Blog page, Reseller
    var policies=Object.keys(info.policies||{}).length;
    var extra=Object.keys(info.extraPages||{}).filter(function(k){return !/^(about|blog|reseller)$/i.test(k);}).length;
    return fixed+policies+extra;
  }
  function contactCountV006(){var info=(appConfig&&appConfig.footerInfo)||{};return (info.contacts||[]).length + Math.min((info.addresses||[]).length,1);}
  window.storeControlHTML=function(){
    var th=[]; try{th=(typeof v10Themes==='function'?v10Themes():themes)||[];}catch(e){}
    function stat(t,n,fn,bg){return '<button onclick="'+fn+'" class="admin-stat" style="background:'+bg+'"><span>'+E(n)+'</span><b>'+E(t)+'</b></button>';}
    return '<div class="admin-card"><div class="admin-title"><i class="fas fa-gears text-primary"></i> Store Control</div><div class="admin-grid">'
      +stat('Payments',(paymentGateways||[]).length,"switchAdminTab('payments')",'linear-gradient(135deg,#f0fdf4,#dcfce7)')
      +stat('Plugins',Object.keys((appConfig&&appConfig.plugins)||{}).length,"switchAdminTab('plugins')",'linear-gradient(135deg,#f0f9ff,#e0f2fe)')
      +stat('Themes',th.length,"switchAdminTab('themes')",'linear-gradient(135deg,#faf5ff,#f3e8ff)')
      +stat('Sliders',(appSliders||[]).length,"switchAdminTab('sliders')",'linear-gradient(135deg,#fff7ed,#ffedd5)')
      +stat('Footer Info',footerInfoCountV006(),"switchAdminTab('footer_info')",'linear-gradient(135deg,#f8fafc,#e2e8f0)')
      +stat('Website Info',5,"switchAdminTab('site_info')",'linear-gradient(135deg,#eef2ff,#e0e7ff)')
      +stat('Menu Control',((appConfig&&appConfig.menuItems)||[]).length,"switchAdminTab('menu_control')",'linear-gradient(135deg,#fef2f2,#fee2e2)')
      +'</div></div>';
  };
  try{storeControlHTML=window.storeControlHTML;}catch(e){}

  // Admin footer info: proper totals and desktop single-line actions.
  var oldFooterInfoHTMLV006=window.footerInfoHTML||null;
  if(oldFooterInfoHTMLV006){
    window.footerInfoHTML=function(){
      var h=oldFooterInfoHTMLV006.apply(this,arguments);
      h=String(h).replace(/Total:\s*\d+/g,function(m){return m;});
      // The count text is generated by previous code; CSS below fixes layout. Store control count is overridden above.
      return h;
    };
    try{footerInfoHTML=window.footerInfoHTML;}catch(e){}
  }

  // Product back: professional slide/fade, then restore exact scroll position.
  var oldRenderProductV006=window.renderProduct||null;
  if(oldRenderProductV006){
    window.renderProduct=function(id){try{window.__sgReturnV006={view:currentView||'home',scroll:(root()&&root().scrollTop)||0,at:Date.now()};}catch(e){} return oldRenderProductV006.apply(this,arguments);};
    try{renderProduct=window.renderProduct;}catch(e){}
  }
  window.productBack=function(){
    var ret=window.__sgReturnV006||window.__sgProductReturnV005||{}, target=(ret.view&&ret.view!=='product')?ret.view:(previousView&&previousView!=='product'?previousView:'home'), y=Number(ret.scroll)||0;
    var page=root()&&root().querySelector('.page-zoom,.product-page-v18,.sg-product-page-v005');
    function go(){try{if(typeof navigate==='function')navigate(target);}catch(e){} setTimeout(function(){try{root().scrollTo(0,y);}catch(e){}},40); setTimeout(function(){try{root().scrollTo(0,y);}catch(e){}},240);}
    if(page){page.classList.add('sg-page-out-v006');setTimeout(go,190);}else go();
  };
  try{productBack=window.productBack;}catch(e){}

  // Pull-down refresh that does not block native scrolling.
  async function doRefreshV006(savedY){
    try{await window.refreshProductsFromFirebaseV006();}catch(e){}
    setTimeout(function(){try{root().scrollTo(0,savedY||0);}catch(e){}},80);
  }
  function initPullRefreshV006(){
    var sc=root(); if(!sc||sc.dataset.v006PullRefresh)return; sc.dataset.v006PullRefresh='1';
    var ind=document.getElementById('sg-v006-refresh'); if(!ind){ind=document.createElement('div');ind.id='sg-v006-refresh';ind.innerHTML='<span></span>';sc.appendChild(ind);} 
    var start=0, dist=0, pulling=false, saved=0;
    sc.addEventListener('touchstart',function(e){if(!e.touches||e.touches.length!==1||sc.scrollTop>2)return;start=e.touches[0].clientY;dist=0;pulling=true;saved=sc.scrollTop||0;},{passive:true});
    sc.addEventListener('touchmove',function(e){if(!pulling||!e.touches)return;dist=Math.max(0,e.touches[0].clientY-start);if(dist>36){ind.classList.add('show');ind.style.transform='translateX(-50%) translateY('+Math.min(48,dist/2)+'px)';}},{passive:true});
    sc.addEventListener('touchend',function(){if(!pulling)return;pulling=false;if(dist>82){ind.classList.add('show','loading');doRefreshV006(saved).finally(function(){setTimeout(function(){ind.classList.remove('show','loading');ind.style.transform='translateX(-50%) translateY(-120%)';},220);});}else{ind.classList.remove('show','loading');ind.style.transform='translateX(-50%) translateY(-120%)';}},{passive:true});
  }

  // CSS final fixes only.
  function injectCssV006(){
    if(document.getElementById('sg-v006-final-css'))return;
    var css=`
      /* Product name: no ugly word breaking on mobile; fits names like YouTube Premium / Crunchyroll Premium. */
      .sg-product-card-v006 .sg-product-name-v006,
      .reveal-card h3{font-size:12.5px!important;line-height:1.25!important;min-height:1.25em!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important;}
      @media(min-width:768px){.sg-product-card-v006 .sg-product-name-v006,.reveal-card h3{font-size:15px!important;line-height:1.35!important;}}
      @media(max-width:420px){.sg-product-card-v006 .sg-product-name-v006,.reveal-card h3{font-size:12px!important;letter-spacing:-.15px!important;}}

      /* Hide old unwanted arrow order buttons only; keep left drag handle. */
      .sg-prod-order-actions{display:none!important}.drag-handle{touch-action:none!important;cursor:grab!important}.sortable-ghost{opacity:.45!important}.sortable-chosen{box-shadow:0 12px 30px rgba(124,58,237,.18)!important}.sg-refresh-btn-v006{background:#f8fafc!important;color:#334155!important;border:1px solid #e5e7eb!important;box-shadow:none!important;}

      /* Product page animation: professional slide/fade, no childish zoom. */
      .page-zoom,.product-page-v18,.sg-product-page-v005{animation:sgV006In .22s cubic-bezier(.2,.8,.2,1) both!important;transform-origin:center top!important;}
      .sg-page-out-v006{animation:sgV006Out .18s ease both!important;}
      @keyframes sgV006In{from{opacity:0;transform:translateY(18px) scale(.992)}to{opacity:1;transform:translateY(0) scale(1)}}
      @keyframes sgV006Out{from{opacity:1;transform:translateY(0) scale(1)}to{opacity:0;transform:translateY(16px) scale(.992)}}

      /* Product detail trust badge compact like reference screenshot. */
      .product-detail-col-v161 .bg-primary.rounded-xl{min-height:auto!important;padding:.7rem .85rem!important;border-radius:18px!important;align-items:center!important;gap:.65rem!important;}
      .product-detail-col-v161 .bg-primary.rounded-xl .w-9{width:2.2rem!important;height:2.2rem!important;}
      .product-detail-col-v161 .bg-primary.rounded-xl p{line-height:1.25!important;}
      @media(max-width:520px){.product-detail-col-v161 .bg-primary.rounded-xl{padding:.62rem!important}.product-detail-col-v161 .bg-primary.rounded-xl .text-xs{font-size:11px!important}.product-detail-col-v161 .bg-primary.rounded-xl .text-\[10px\]{font-size:9px!important}}

      /* Footer: mobile remains original vertical style but shorter; desktop = logo/desc centered, then 3 equal columns. */
      .footer-v005{background:#171624!important;color:#c8c8d2!important;border-top:4px solid var(--primary)!important;}
      .footer-v005-wrap{max-width:1180px!important;margin:0 auto!important;padding:1.1rem 1.15rem!important;}
      .footer-v005-brand{text-align:left!important}.footer-v005-logo{display:block!important;max-width:260px!important;width:auto!important;height:auto!important;margin:0 0 .75rem 0!important}.footer-v005-desc{max-width:720px!important;font-size:13.5px!important;line-height:1.65!important;color:#cfd0d7!important}.footer-v005-line{height:1px!important;background:rgba(255,255,255,.14)!important;margin:1rem 0!important}.footer-v005-grid{display:grid!important;grid-template-columns:1fr!important;gap:.7rem!important}.footer-v005-section-title{font-weight:800!important;color:#fff!important;margin:.25rem 0 .5rem!important;font-size:14px!important}.footer-v005-contact{display:flex!important;align-items:flex-start!important;gap:.7rem!important;padding:.28rem 0!important;font-size:13px!important;line-height:1.45!important}.footer-v005-contact i{width:22px!important;text-align:center!important;color:var(--primary)!important;margin-top:.15rem!important}.footer-v005-contact a{display:inline!important;color:#cfd0d7!important;text-decoration:none!important;padding:0!important;margin:0!important;background:none!important}.footer-v005-links,.footer-v005-cats{display:flex!important;flex-direction:column!important;gap:.25rem!important}.footer-v005-links button,.footer-v005-cats button{display:block!important;text-align:left!important;background:transparent!important;color:#cfd0d7!important;padding:.22rem 0!important;border:0!important;font-size:13px!important;line-height:1.35!important}.footer-v005-pay{display:block!important;max-width:100%!important;width:100%!important;margin:1rem auto .25rem!important;border-radius:14px!important}.footer-v005-bottom{text-align:center!important;padding:.75rem 1rem!important;font-size:12px!important;color:#b7b6c1!important;border-top:1px solid rgba(255,255,255,.08)!important}
      @media(max-width:767px){.footer-v005-wrap{padding:.95rem 1rem!important}.footer-v005-logo{max-width:235px!important}.footer-v005-desc{font-size:12.5px!important}.footer-v005-contact{font-size:12.5px!important;padding:.2rem 0!important}.footer-v005-section-title{font-size:13.5px!important}.footer-v005-links button,.footer-v005-cats button{font-size:12.5px!important;padding:.18rem 0!important}.footer-v005-pay{margin-top:.85rem!important}.footer-v005-line{margin:.8rem 0!important}}
      @media(min-width:768px){.footer-v005-wrap{padding:2.2rem 2.5rem 1.5rem!important}.footer-v005-brand{text-align:center!important}.footer-v005-logo{margin:0 auto .8rem!important;max-width:280px!important}.footer-v005-desc{margin:0 auto!important;text-align:center!important;font-size:14px!important}.footer-v005-line{margin:1.4rem 0 1.25rem!important}.footer-v005-grid{grid-template-columns:1fr 1fr 1fr!important;gap:2rem!important;align-items:start!important}.footer-v005-contact-section{text-align:left!important}.footer-v005-link-section{text-align:center!important}.footer-v005-cat-section{text-align:center!important}.footer-v005-link-section .footer-v005-links button,.footer-v005-cat-section .footer-v005-cats button{text-align:center!important}.footer-v005-contact{justify-content:flex-start!important}.footer-v005-pay{width:min(720px,70%)!important;margin:1.7rem auto .4rem!important}.footer-v005-bottom{font-size:13px!important}}

      /* Admin footer section: no overlapping; desktop actions stay on one row. */
      .sg-admin-footer-grid{display:grid!important;grid-template-columns:1fr!important;gap:.8rem!important;align-items:stretch!important}.sg-admin-footer-card{position:relative!important;display:flex!important;flex-direction:column!important;gap:.65rem!important;padding:1rem!important;border:1px solid #e5e7eb!important;border-radius:16px!important;background:#fff!important;min-width:0!important;overflow:hidden!important}.sg-admin-footer-card-top{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:.7rem!important;width:100%!important}.sg-admin-footer-title{display:flex!important;align-items:center!important;gap:.55rem!important;min-width:0!important;font-weight:800!important;line-height:1.25!important}.sg-admin-footer-body{font-size:12px!important;color:#64748b!important;word-break:break-word!important}.sg-admin-footer-actions{display:flex!important;align-items:center!important;gap:.45rem!important;justify-content:flex-end!important;flex-wrap:nowrap!important}.admin-active-btn,.admin-text-btn{white-space:nowrap!important}.sg-admin-count-badge{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:68px!important;padding:.35rem .65rem!important;border-radius:999px!important;background:#f3e8ff!important;color:var(--primary)!important;font-size:12px!important;font-weight:900!important}
      @media(min-width:768px){.sg-admin-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}.sg-admin-footer-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important}.sg-admin-footer-card-top{display:contents!important}.sg-admin-footer-title{grid-column:1!important}.sg-admin-footer-body{grid-column:1 / -1!important}.sg-admin-footer-actions{grid-column:2!important;grid-row:1!important}.sg-admin-footer-card-top .admin-active-btn{grid-column:2!important;grid-row:1!important;margin-right:7.6rem!important}.sg-admin-footer-actions{margin-left:0!important}}
      @media(max-width:767px){.sg-admin-footer-header{align-items:center!important}.sg-admin-footer-card{padding:.85rem!important}.sg-admin-footer-card-top{align-items:center!important}.sg-admin-footer-actions{justify-content:flex-end!important;width:100%!important}.sg-admin-footer-title{font-size:13px!important}.sg-admin-footer-body{font-size:11.5px!important}}

      /* Pull refresh. */
      #sg-v006-refresh{position:absolute;top:8px;left:50%;transform:translateX(-50%) translateY(-120%);width:34px;height:34px;border-radius:999px;background:rgba(255,255,255,.96);box-shadow:0 8px 24px rgba(15,23,42,.16);display:flex;align-items:center;justify-content:center;z-index:80;transition:transform .18s ease,opacity .18s ease;opacity:0;pointer-events:none}#sg-v006-refresh.show{opacity:1}#sg-v006-refresh span{width:17px;height:17px;border-radius:999px;border:3px solid #e9d5ff;border-top-color:var(--primary);display:block}#sg-v006-refresh.loading span{animation:sgV006Spin .7s linear infinite}@keyframes sgV006Spin{to{transform:rotate(360deg)}}
    `;
    var st=document.createElement('style');st.id='sg-v006-final-css';st.textContent=css;document.head.appendChild(st);
  }

  function boot(){injectCssV006();restoreProductsOnce();try{if(typeof applyConfig==='function')applyConfig();}catch(e){}}
  document.addEventListener('DOMContentLoaded',boot,true); if(document.readyState!=='loading')boot(); setTimeout(boot,700); setTimeout(boot,1800); setTimeout(boot,3200); setTimeout(boot,5200);
  window.sgFirebaseV006Check=function(){return {version:VERSION,products:(allProducts||[]).length,expectedProducts:makeDefaultProducts().length,missingDefaultProducts:Math.max(0,makeDefaultProducts().length-(allProducts||[]).length),firebaseBridge:!!fb(),bulkProductWrites:'disabled',saveMode:'single site/state debounce',dragReorder:'left handle only',pullRefresh:'enabled',footer:'desktop centered 3 columns'};};
})();


/* ================= SubGalleryBD007 STRICT FIX: mobile footer restored, desktop footer aligned, store control reverted, touchmove quiet ================= */
(function(){
  var VERSION='SubGalleryBD007';
  function S(v){return String(v==null?'':v).trim();}
  function E(v){try{return typeof esc==='function'?esc(v):String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}catch(e){return String(v||'');}}
  function A(v){try{return typeof attr==='function'?attr(v):E(v);}catch(e){return E(v);}}
  function low(v){return S(v).toLowerCase();}
  function cfg(){try{if(typeof ensureV15Config==='function')ensureV15Config();else if(typeof ensureV10Config==='function')ensureV10Config();else if(typeof ensureSiteConfig==='function')ensureSiteConfig();}catch(e){} appConfig=appConfig||{};appConfig.site=appConfig.site||{};appConfig.footerInfo=appConfig.footerInfo||{};appConfig.footerInfo.contacts=Array.isArray(appConfig.footerInfo.contacts)?appConfig.footerInfo.contacts:[];appConfig.footerInfo.addresses=Array.isArray(appConfig.footerInfo.addresses)?appConfig.footerInfo.addresses:[];appConfig.footerInfo.policies=appConfig.footerInfo.policies||{};}
  function icon(t){t=low(t);if(t==='call'||t==='phone')return'fas fa-phone';if(t==='whatsapp')return'fab fa-whatsapp';if(t==='facebook'||t==='messenger')return t==='messenger'?'fab fa-facebook-messenger':'fab fa-facebook-f';if(t==='email')return'fas fa-envelope';if(t==='telegram')return'fab fa-telegram-plane';if(t==='address')return'fas fa-location-dot';return'fas fa-link';}
  function href(c){var t=low(c&&c.type),v=S(c&&c.value);if(t==='call'||t==='phone')return'tel:'+v.replace(/[^+\d]/g,'');if(t==='whatsapp'){var n=v.replace(/[^\d]/g,''); if(n.startsWith('01')) n='88'+n; return 'https://wa.me/'+n;}if(t==='email')return'mailto:'+v;if(t==='telegram'){return v.indexOf('http')===0?v:'https://t.me/'+v.replace(/^@/,'');}if(t==='address')return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v);return v.indexOf('http')===0?v:'#';}
  function contactLine(c){var t=low(c&&c.type), target=(t==='call'||t==='phone'||t==='email')?'_self':'_blank', text=S(c&& (c.displayText||c.text||c.value))||'Contact';return '<div class="footer-v007-contact"><i class="'+A(icon(t))+'"></i><span><b>'+E((c&&c.label)||'Contact')+':</b> <a href="'+A(href(c))+'" target="'+target+'" rel="noopener noreferrer">'+E(text)+'</a></span></div>';}
  function policyButtons(){var info=appConfig.footerInfo||{}, done={}, html='';var fixed=[['About Us','renderAboutPageV002&&renderAboutPageV002()'],['Blog','(window.renderBlogV002?renderBlogV002():renderInfoPageV161&&renderInfoPageV161(\'blog\'))'],['Reseller','renderResellerPageV161&&renderResellerPageV161()']];fixed.forEach(function(x){html+='<button onclick="'+x[1]+'">'+E(x[0])+'</button>';});['delivery','privacy','terms','return'].forEach(function(k){var p=info.policies&&info.policies[k]; if(p&&p.active!==false){done[k]=1;html+='<button onclick="policy(\''+String(k).replace(/'/g,"\\'")+'\')">'+E(p.title||k)+'</button>';}});Object.keys(info.policies||{}).forEach(function(k){if(done[k])return;var p=info.policies[k];if(p&&p.active!==false)html+='<button onclick="policy(\''+String(k).replace(/'/g,"\\'")+'\')">'+E(p.title||k)+'</button>';});return html;}
  function inject(){if(document.getElementById('sg-v007-css'))return;var css=`
    /* hide accidental product arrow buttons; only left drag handle remains */
    .sg-prod-order-actions,.product-order-up,.product-order-down,[data-order-action]{display:none!important;}
    #admin-product-list .drag-handle{display:flex!important;align-items:center!important;justify-content:center!important;touch-action:none!important;cursor:grab!important;}

    /* Store Control: return to clean original card style */
    .admin-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;}
    @media(min-width:768px){.admin-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;}}
    .admin-grid .stat{border-radius:18px!important;padding:13px 12px!important;min-height:86px!important;border:1px solid rgba(255,255,255,.7)!important;box-shadow:0 9px 24px rgba(15,23,42,.055)!important;text-align:left!important;}
    .admin-grid .stat-label{font-size:10px!important;font-weight:900!important;text-transform:uppercase!important;color:rgba(15,23,42,.60)!important;}
    .admin-grid .stat-value{font-size:23px!important;line-height:1.05!important;font-weight:900!important;color:#111827!important;}

    /* product name: mobile must not break normal names like YouTube Premium / Crunchyroll Premium */
    @media(max-width:767px){.reveal-card h3,.sg-product-card-v006 .sg-product-name-v006{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;display:block!important;-webkit-line-clamp:unset!important;word-break:keep-all!important;overflow-wrap:normal!important;hyphens:none!important;font-size:12px!important;line-height:1.35!important;letter-spacing:-.18px!important;min-height:1.35em!important;}}

    /* Footer V007: mobile restored to earlier vertical design; desktop centered 3-column layout */
    .footer-v007{background:#191724!important;color:#bfc1cc!important;border-top:4px solid var(--primary)!important;margin-top:2rem!important;}
    .footer-v007-wrap{max-width:1180px!important;margin:0 auto!important;padding:1.75rem 1.35rem 1rem!important;}
    .footer-v007-logo{display:block!important;width:auto!important;max-width:330px!important;max-height:120px!important;object-fit:contain!important;margin:0 0 1rem 0!important;cursor:pointer!important;}
    .footer-v007-desc{font-size:16px!important;line-height:1.75!important;color:#b9bdc8!important;margin:0 0 1.25rem 0!important;max-width:920px!important;}
    .footer-v007-line{height:1px!important;background:rgba(255,255,255,.13)!important;margin:1.15rem 0!important;}
    .footer-v007-grid{display:grid!important;grid-template-columns:1fr!important;gap:1rem!important;}
    .footer-v007-section h3{font-size:16px!important;font-weight:900!important;color:#dfe3ea!important;margin:0 0 .85rem!important;text-align:left!important;}
    .footer-v007-contact{display:flex!important;align-items:flex-start!important;gap:.85rem!important;margin:.58rem 0!important;font-size:15px!important;line-height:1.55!important;color:#bfc1cc!important;}
    .footer-v007-contact i{width:22px!important;min-width:22px!important;text-align:center!important;color:var(--primary)!important;margin-top:3px!important;font-size:17px!important;}
    .footer-v007-contact a{display:inline!important;color:#bfc1cc!important;text-decoration:none!important;background:transparent!important;border:0!important;padding:0!important;margin:0!important;}
    .footer-v007-contact a:hover{color:#fff!important;text-decoration:underline!important;}
    .footer-v007-contact b{font-weight:500!important;color:#cbd0dc!important;}
    .footer-v007-links,.footer-v007-cats{display:flex!important;flex-direction:column!important;gap:.55rem!important;align-items:flex-start!important;}
    .footer-v007-links button,.footer-v007-cats button{display:block!important;background:transparent!important;border:0!important;color:#bfc1cc!important;font-size:15px!important;line-height:1.35!important;padding:0!important;text-align:left!important;width:auto!important;max-width:100%!important;}
    .footer-v007-links button:hover,.footer-v007-cats button:hover{color:#fff!important;text-decoration:underline!important;}
    .footer-v007-pay{display:block!important;width:100%!important;max-width:650px!important;margin:1.6rem auto .35rem!important;border-radius:18px!important;background:#fff!important;padding:.2rem!important;object-fit:contain!important;}
    .footer-v007-bottom{text-align:center!important;border-top:1px solid rgba(255,255,255,.10)!important;padding:1rem!important;color:#9ca3af!important;font-size:13.5px!important;line-height:1.8!important;}
    .footer-v007-bottom a{color:var(--primary)!important;text-decoration:none!important;font-weight:900!important;cursor:pointer!important;}
    @media(max-width:767px){
      .footer-v007-wrap{padding:1.5rem 1.55rem .95rem!important;}
      .footer-v007-logo{max-width:320px!important;margin:0 0 1.15rem 0!important;}
      .footer-v007-desc{font-size:15.5px!important;line-height:1.75!important;margin-bottom:1.2rem!important;}
      .footer-v007-contact{font-size:15.5px!important;margin:.72rem 0!important;gap:.95rem!important;}
      .footer-v007-contact i{font-size:18px!important;width:24px!important;min-width:24px!important;}
      .footer-v007-grid{grid-template-columns:1fr 1fr!important;gap:1.4rem 1.7rem!important;align-items:start!important;}
      .footer-v007-contact-section{grid-column:1 / -1!important;}
      .footer-v007-section h3{display:none!important;}
      .footer-v007-links button,.footer-v007-cats button{font-size:15px!important;padding:.1rem 0!important;}
      .footer-v007-pay{max-width:100%!important;margin-top:1.45rem!important;border-radius:14px!important;}
      .footer-v007-bottom{font-size:12.5px!important;padding:.9rem 1rem 1.1rem!important;}
    }
    @media(min-width:768px){
      .footer-v007-wrap{padding:2rem 2.5rem 1.2rem!important;}
      .footer-v007-brand{text-align:center!important;}
      .footer-v007-logo{margin:0 auto .9rem!important;max-width:300px!important;}
      .footer-v007-desc{margin:0 auto 1.25rem!important;text-align:center!important;font-size:14.5px!important;line-height:1.65!important;}
      .footer-v007-line{margin:1.4rem 0 1.35rem!important;}
      .footer-v007-grid{grid-template-columns:1fr 1fr 1fr!important;gap:2rem!important;align-items:start!important;}
      .footer-v007-contact-section{text-align:left!important;}
      .footer-v007-link-section,.footer-v007-cat-section{text-align:center!important;}
      .footer-v007-link-section h3,.footer-v007-cat-section h3{text-align:center!important;}
      .footer-v007-link-section .footer-v007-links,.footer-v007-cat-section .footer-v007-cats{align-items:center!important;justify-content:flex-start!important;}
      .footer-v007-link-section button,.footer-v007-cat-section button{text-align:center!important;margin-left:auto!important;margin-right:auto!important;}
      .footer-v007-contact{justify-content:flex-start!important;font-size:14px!important;margin:.5rem 0!important;}
      .footer-v007-pay{width:min(680px,70%)!important;margin:1.6rem auto .4rem!important;}
      .footer-v007-bottom{font-size:13px!important;}
    }

    /* Admin Footer: mobile unchanged, desktop Active/Edit/Delete in one line */
    @media(min-width:768px){
      .sg-admin-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important;}
      .sg-admin-footer-card{display:grid!important;grid-template-columns:minmax(0,1fr) auto auto auto!important;column-gap:8px!important;align-items:center!important;}
      .sg-admin-footer-card-top{display:contents!important;}
      .sg-admin-footer-title{grid-column:1!important;min-width:0!important;}
      .sg-admin-footer-card-top .admin-active-btn{grid-column:2!important;grid-row:1!important;margin:0!important;justify-self:end!important;}
      .sg-admin-footer-actions{display:contents!important;margin:0!important;}
      .sg-admin-footer-actions .edit{grid-column:3!important;grid-row:1!important;justify-self:end!important;}
      .sg-admin-footer-actions .delete{grid-column:4!important;grid-row:1!important;justify-self:end!important;}
      .sg-admin-footer-body{grid-column:1 / -1!important;margin-top:.45rem!important;}
    }
  `;var st=document.createElement('style');st.id='sg-v007-css';st.textContent=css;document.head.appendChild(st);}
  window.footer=function(){cfg();inject();var info=appConfig.footerInfo||{},site=appConfig.site||{};var contacts=(info.contacts||[]).filter(function(c){return c&&c.active!==false&&S(c.value);}).map(contactLine).join('');(info.addresses||[]).filter(function(a){return a&&a.active!==false&&S(a.value);}).slice(0,1).forEach(function(a){contacts+=contactLine({type:'address',label:a.label||'Address',value:a.value,displayText:a.value});});if(!contacts)contacts='<div class="footer-v007-contact"><i class="fas fa-info-circle"></i><span>No contact information.</span></div>';var logo=site.footerLogo||site.logo||'https://i.postimg.cc/wB40YFyh/Picsart-26-05-08-01-34-12-345.png';var desc=site.description||'Premium digital subscriptions, software keys, VPN, music, cloud, and productivity tools at affordable prices.';var cats=(appCategories||[]).map(function(c,i){return '<button onclick="goFooterCategoryV10('+i+')">'+E(c)+'</button>';}).join('');var pay=info.paymentImage||'https://i.postimg.cc/Gp4MHcKN/Picsart-26-05-07-23-25-34-719.png';return '<footer class="footer-v007"><div class="footer-v007-wrap"><div class="footer-v007-brand"><img src="'+A(logo)+'" class="footer-v007-logo" onclick="navigate(\'home\')" alt="'+A(site.name||'SubGallery BD')+'"><div class="footer-v007-desc">'+E(desc)+'</div></div><div class="footer-v007-line"></div><div class="footer-v007-grid"><section class="footer-v007-section footer-v007-contact-section"><h3>Contact Information</h3>'+contacts+'</section><section class="footer-v007-section footer-v007-link-section"><h3>Footer Information</h3><div class="footer-v007-links">'+policyButtons()+'</div></section><section class="footer-v007-section footer-v007-cat-section"><h3>Categories</h3><div class="footer-v007-cats">'+cats+'</div></section></div><img class="footer-v007-pay" src="'+A(pay)+'" alt="Payment Methods"></div><div class="footer-v007-bottom">© 2023 - 2026 <a onclick="navigate(\'home\')">'+E(site.name||'SubGallery BD')+'</a>. All rights reserved.<br>Developed By - <a href="'+A(info.developerLink||'http://meraz-bio.netlify.app')+'" target="_blank" rel="noopener noreferrer">'+E(info.developerName||'Meraz Hossen')+'</a></div></footer>';};try{footer=window.footer;}catch(e){}
  function footerInfoCount(){cfg();var info=appConfig.footerInfo||{};return 3+Object.keys(info.policies||{}).length+Object.keys(info.extraPages||{}).filter(function(k){return !/^(about|blog|reseller)$/i.test(k);}).length;}
  window.storeControlHTML=function(){cfg();var th=[];try{th=(typeof v10Themes==='function'?v10Themes():themes)||[];}catch(e){}return '<div class="admin-card"><div class="admin-title"><i class="fas fa-gears text-primary"></i> Store Control</div><div class="admin-grid">'+stat('Payments',(paymentGateways||[]).length,"switchAdminTab('payments')",'linear-gradient(135deg,#f0fdf4,#dcfce7)')+stat('Plugins',Object.keys((appConfig&&appConfig.plugins)||{}).length,"switchAdminTab('plugins')",'linear-gradient(135deg,#f0f9ff,#e0f2fe)')+stat('Themes',th.length,"switchAdminTab('themes')",'linear-gradient(135deg,#faf5ff,#f3e8ff)')+stat('Sliders',(appSliders||[]).length,"switchAdminTab('sliders')",'linear-gradient(135deg,#fff7ed,#ffedd5)')+stat('Footer Info',footerInfoCount(),"switchAdminTab('footer_info')",'linear-gradient(135deg,#f8fafc,#e2e8f0)')+stat('Website Info',5,"switchAdminTab('site_info')",'linear-gradient(135deg,#eef2ff,#e0e7ff)')+stat('Menu Control',((appConfig&&appConfig.menuItems)||[]).length,"switchAdminTab('menu_control')",'linear-gradient(135deg,#fef2f2,#fee2e2)')+'</div></div>';};try{storeControlHTML=window.storeControlHTML;}catch(e){}
  document.addEventListener('DOMContentLoaded',inject,true); if(document.readyState!=='loading')inject(); setTimeout(inject,800); setTimeout(function(){try{if(currentView!=='admin'&&typeof footer==='function'&&app&&app.querySelector('footer')){var old=app.querySelector('footer'); if(old)old.outerHTML=footer();}}catch(e){}},900);
  window.sgFirebaseV007Check=function(){return {version:VERSION,footer:'mobile restored, desktop centered',storeControl:'original stat cards',touchmove:'preventDefault removed',productOrderButtons:'left drag only'};};
})();

/* ================= SubGalleryBD008 TARGETED FIX: VPN images, 6 suggestions, native refresh, mobile footer compact left ================= */
(function(){
  var VERSION='SubGalleryBD008';
  function S(v){return String(v==null?'':v).trim();}
  function E(v){try{return typeof esc==='function'?esc(v):S(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}catch(e){return S(v);}}
  function A(v){try{return typeof attr==='function'?attr(v):E(v);}catch(e){return E(v);}}
  function root(){return document.getElementById('app-content')||window.app||null;}
  function fb(){return window.SG_FIREBASE||null;}
  var oldPrevent=Event&&Event.prototype&&Event.prototype.preventDefault;
  if(oldPrevent&&!Event.prototype.__sgV008SafePrevent){
    Event.prototype.__sgV008SafePrevent=true;
    Event.prototype.preventDefault=function(){
      if(this&&this.type==='touchmove'&&this.cancelable===false) return;
      return oldPrevent.apply(this,arguments);
    };
  }
  var IMG={
    'Google One Storage':'https://i.postimg.cc/yxbVBMcq/Picsart-26-04-22-00-28-54-225.jpg',
    'NordVPN Premium':'https://i.postimg.cc/D0M2F9Lk/Picsart-26-04-22-13-10-40-334.jpg',
    'ExpressVPN':'https://i.postimg.cc/sf4zcZLj/Picsart-26-04-22-13-14-00-544.webp',
    'Surfshark VPN':'https://i.postimg.cc/MZmwDjLW/Picsart-26-04-22-13-14-41-221.webp',
    'Proton VPN':'https://i.postimg.cc/5yRx1hLt/Picsart-26-04-22-13-18-28-326.webp',
    'CyberGhost VPN':'https://i.postimg.cc/C5QFY3kB/Picsart-26-04-22-13-15-54-816.jpg',
    'IPVanish VPN':'https://i.postimg.cc/C5QFY3kp/Picsart-26-04-22-13-15-20-268.jpg',
    'PureVPN':'https://i.postimg.cc/SRvyqBCY/Picsart-26-04-22-13-17-59-608.webp',
    'Panda VPN':'https://i.postimg.cc/90nWV6ZQ/Picsart-26-04-22-13-17-25-294.jpg',
    'Hotspot Shield Premium':'https://i.postimg.cc/D0M2F9L7/Picsart-26-04-22-13-16-50-030.jpg',
    'Hotspot Shield':'https://i.postimg.cc/D0M2F9L7/Picsart-26-04-22-13-16-50-030.jpg'
  };
  function fallback(name){return 'https://placehold.co/500x500/f3e8ff/9b2cfa?text='+encodeURIComponent(S(name||'Product').slice(0,16));}
  function imageFor(p){
    p=p||{}; var name=S(p.name), img=S(p.imgUrl);
    var key=Object.keys(IMG).find(function(k){return name===k||name.indexOf(k)>-1||k.indexOf(name)>-1;});
    if(key && (/vpn/i.test(name)||/Google One Storage/i.test(name)||!img||/placehold\.co|undefined|null/i.test(img))) img=IMG[key];
    return img||fallback(name);
  }
  function fixImages(){
    var changed=false;
    try{(allProducts||[]).forEach(function(p){var img=imageFor(p); if(img&&p&&p.imgUrl!==img&&(/vpn/i.test(S(p.name))||/Google One Storage/i.test(S(p.name))||!S(p.imgUrl)||/placehold\.co|undefined|null/i.test(S(p.imgUrl)))){p.imgUrl=img; changed=true;}});}catch(e){}
    if(changed){try{localStorage.setItem('userpanel_sg_products',JSON.stringify(allProducts||[]));}catch(e){} try{if(typeof scheduleSiteStateV006==='function')scheduleSiteStateV006('fix_product_images',1800);}catch(e){}}
    return changed;
  }
  window.productCard=function(p){
    p=p||{}; var prices=(p.variants||[]).map(function(v){return +v.price;}).filter(Boolean), min=prices.length?Math.min.apply(null,prices):(+p.price||0), max=prices.length?Math.max.apply(null,prices):(+p.price||0), range=min===max?'৳'+min:'৳'+min+' - ৳'+max;
    var disc=p.originalPrice>p.price?'<div class="absolute top-2 right-2 bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full z-20">-'+Math.round((p.originalPrice-p.price)/p.originalPrice*100)+'%</div>':'';
    var img=imageFor(p);
    return '<div onclick="renderProduct('+Number(p.id)+')" class="reveal-card sg-product-card-v008 bg-white rounded-xl shadow border border-gray-100 overflow-hidden cursor-pointer flex flex-col relative hover:scale-[1.02] transition" data-product-id="'+A(p.id)+'">'+disc+'<div class="bg-gray-100 h-40 md:h-48 overflow-hidden border-b relative"><img src="'+A(img)+'" onerror="this.onerror=null;this.src=\''+A(fallback(p.name))+'\'" class="w-full h-full object-cover" loading="lazy" alt="'+A(p.name)+'"></div><div class="p-3 md:p-4 flex flex-col flex-1"><h3 class="sg-product-name-v008 text-sm md:text-base font-bold text-gray-800 mb-2 leading-tight" title="'+A(p.name)+'">'+E(p.name)+'</h3><p class="text-primary font-bold mt-auto text-[13px] md:text-lg">'+E(range)+'</p></div></div>';
  };
  try{productCard=window.productCard;}catch(e){}

  window.updateProduct=function(){
    var p=(typeof viewProd!=='undefined')?viewProd:null; if(!p)return; p.imgUrl=imageFor(p);
    var base=(+p.price||+viewPrice||1), orig=p.originalPrice?Math.floor(viewPrice*(p.originalPrice/base)):0;
    var sug=(allProducts||[]).filter(function(x){return x&&x.cat===p.cat&&String(x.id)!==String(p.id);}).slice(0,6);
    var wi=typeof waInfo==='function'?waInfo():{num:'8801837322393',msg:''}, sold=p.stockStatus==='soldout', wa=sold?'#':'https://wa.me/'+wi.num+'?text='+wi.msg;
    var stock=typeof stockBadge==='function'?stockBadge(p):'';
    var variants=(p.variants||[{duration:'1 Month',price:p.price}]).map(function(v){return typeof versionBtn==='function'?versionBtn(v):'<button class="border rounded-lg p-2">'+E(v.duration||'Package')+'</button>';}).join('');
    var desc='<div class="border rounded-xl p-4 bg-white shadow-sm mb-4 product-desc-panel-v161"><h3 class="font-bold text-gray-800 mb-2 desc-title-v161"><i class="fas fa-align-left text-primary"></i> Description</h3><p class="desc-text text-sm text-gray-600 leading-relaxed">'+E(p.description||'')+'</p></div>';
    var sugHtml=sug.length?'<div class="mt-6 pt-5 border-t"><h3 class="font-bold text-gray-800 mb-4 text-lg md:text-2xl">Suggested Products</h3><div class="sg-v008-suggest-grid grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">'+sug.map(function(x){return productCard(x);}).join('')+'</div></div>':'';
    var el=root(); if(!el)return;
    el.innerHTML='<div class="page-zoom bg-white pb-8 min-h-full md:flex md:items-start md:gap-8 md:p-8 product-page-v18"><button onclick="productBack()" class="product-close-btn"><i class="fas fa-times"></i></button><div class="product-left-v18"><div class="product-photo-box w-full shrink-0" onclick="openProductImagePreviewV161&&openProductImagePreviewV161(\''+A(p.imgUrl)+'\')"><img src="'+A(p.imgUrl)+'" onerror="this.onerror=null;this.src=\''+A(fallback(p.name))+'\'" loading="eager" alt="'+A(p.name)+'"></div><div class="desktop-desc-v18">'+desc+'</div></div><div class="p-5 md:p-0 product-right-v18 product-detail-col-v161"><div class="flex justify-between items-start gap-3 mb-2 border-b pb-3"><h1 class="text-2xl md:text-4xl font-bold text-gray-800 leading-tight pr-2 flex-1">'+E(p.name)+'</h1><div class="shrink-0 mt-1">'+stock+'</div></div><p class="text-xs md:text-sm text-green-600 font-bold mb-4"><i class="fas fa-bolt"></i> Delivery: 3-5 Mins (Instant)</p><div class="border bg-purple-50 flex justify-between items-center shadow-sm p-3 rounded-xl mb-3"><div><p class="text-[10px] text-gray-500 uppercase font-bold">Total Price</p><div id="prod-price" class="text-2xl font-bold text-primary">৳'+viewPrice+(orig>viewPrice?' <span class="text-xs text-gray-400 line-through">৳'+orig+'</span>':'')+'</div></div><div class="text-right"><p class="text-[10px] text-gray-500 uppercase font-bold">Duration</p><div id="prod-duration" class="font-bold text-gray-700">'+E(viewDuration)+'</div></div></div><h3 class="font-bold text-gray-800 flex items-center gap-2 mb-3"><i class="fas fa-box-open text-primary"></i>Select Package</h3><div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">'+variants+'</div><div class="flex flex-col gap-2"><div class="flex gap-2"><button '+(sold?'disabled':'')+' onclick="addToCart(true)" class="flex-1 bg-primary text-white font-bold py-2.5 rounded-lg shadow-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fas fa-bolt"></i> Buy Now</button><button '+(sold?'disabled':'')+' onclick="addToCart(false)" class="flex-1 bg-white text-primary border-2 border-primary font-bold py-2.5 rounded-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fas fa-shopping-cart"></i> Add to Cart</button></div><a id="wa-order-link" href="'+A(wa)+'" '+(sold?'onclick="event.preventDefault();err(&quot;This product is currently sold out.&quot;)"':'')+' target="_blank" rel="noopener noreferrer" class="w-full bg-[#25D366] text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fab fa-whatsapp text-xl"></i> Order Via WhatsApp</a></div><div class="mt-4 border-t pt-4"><div class="bg-primary rounded-xl p-2.5 text-white flex items-center justify-between mb-3"><div class="flex items-center gap-3"><div class="w-9 h-9 bg-white text-primary rounded-full flex items-center justify-center"><i class="fas fa-check"></i></div><div><p class="text-[10px] font-bold text-purple-200">We\'re Govt. Certified</p><p class="text-xs font-bold">Digital Business Provider</p></div></div><div class="text-right border-l border-white/30 pl-3"><p class="text-xs font-bold">Secure & Verified</p><p class="text-[10px] text-purple-200">Buy with Confidence</p></div></div><div class="grid grid-cols-3 gap-2 mb-4"><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-shield-alt text-green-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Secure Payment</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-bolt text-yellow-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Instant Delivery</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-sync text-blue-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">24/7 Support</span></div></div>'+desc+sugHtml+'</div></div></div>'+(typeof footer==='function'?footer():'');
    try{el.style.overflowY='auto';el.style.scrollBehavior='auto';el.scrollTo(0,0); if(typeof reveal==='function')reveal();}catch(e){}
  };
  try{updateProduct=window.updateProduct;}catch(e){}

  window.refreshProductsFromFirebaseV006=async function(){
    var savedView=(typeof currentView!=='undefined')?currentView:'home', savedTab=(typeof adminTab!=='undefined')?adminTab:'', sc=root(), y=sc?sc.scrollTop:0;
    try{
      var b=fb(), remote=[], state=null;
      if(b&&typeof b.loadSiteState==='function'){state=await b.loadSiteState(); if(state&&Array.isArray(state.products)&&state.products.length)remote=state.products;}
      if(!remote.length&&b&&typeof b.loadProducts==='function')remote=await b.loadProducts(1200);
      if(Array.isArray(remote)&&remote.length){allProducts=remote.map(function(p){return Object.assign({},p,{id:Number(p.id)||p.id});});}
      try{if(typeof mergeMissingDefaultProducts==='function')mergeMissingDefaultProducts('refresh_v008');}catch(e){}
      fixImages();
      try{if(typeof stampOrderV006==='function')stampOrderV006(); if(typeof localSaveOnlyV006==='function')localSaveOnlyV006(); else localStorage.setItem('userpanel_sg_products',JSON.stringify(allProducts||[]));}catch(e){}
      try{if(typeof scheduleSiteStateV006==='function')scheduleSiteStateV006('refresh_v008',1600);}catch(e){}
      if(savedView==='admin'&&savedTab==='products'){try{if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else if(typeof renderAdmin==='function')renderAdmin();}catch(e){}}
      setTimeout(function(){try{if(root())root().scrollTo(0,y||0);}catch(e){}},60);
      return true;
    }catch(e){console.warn('Refresh failed',e);return false;}
  };
  try{refreshProductsFromFirebaseV006=window.refreshProductsFromFirebaseV006;}catch(e){}
  window.refreshProductsFromFirebaseV005=window.refreshProductsFromFirebaseV006;

  function injectCss(){
    if(document.getElementById('sg-v008-css'))return;
    var css=`
      .sg-prod-order-actions,.product-order-up,.product-order-down,[data-order-action],.move-up,.move-down{display:none!important;visibility:hidden!important;width:0!important;height:0!important;overflow:hidden!important;}
      .sg-v2-suggest-grid .reveal-card:nth-child(n+7),.sg-v008-suggest-grid .reveal-card:nth-child(n+7){display:none!important;}
      @media(min-width:768px){.sg-v2-suggest-grid,.sg-v008-suggest-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;}}
      @media(max-width:767px){
        .sg-product-card-v008 .sg-product-name-v008,.sg-product-card-v006 .sg-product-name-v006,.reveal-card h3{font-size:11px!important;line-height:1.22!important;letter-spacing:-.15px!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important;min-height:1.22em!important;}
      }
      @media(min-width:768px){.sg-product-card-v008 .sg-product-name-v008,.sg-product-card-v006 .sg-product-name-v006,.reveal-card h3{font-size:15px!important;line-height:1.35!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important;}}
      /* Mobile footer: keep all options, no side-by-side option columns, logo left, compact spacing. */
      @media(max-width:767px){
        .footer-v007-wrap{padding:.9rem 1rem .75rem!important;}
        .footer-v007-brand{text-align:left!important;}
        .footer-v007-logo{max-width:220px!important;margin:0 0 .65rem 0!important;}
        .footer-v007-desc{text-align:left!important;font-size:12.5px!important;line-height:1.45!important;margin:0 0 .7rem 0!important;}
        .footer-v007-line{margin:.65rem 0!important;}
        .footer-v007-grid{grid-template-columns:1fr!important;gap:.55rem!important;}
        .footer-v007-contact-section,.footer-v007-link-section,.footer-v007-cat-section{grid-column:auto!important;text-align:left!important;}
        .footer-v007-section h3{display:none!important;}
        .footer-v007-contact{font-size:12.5px!important;line-height:1.38!important;gap:.55rem!important;margin:.35rem 0!important;}
        .footer-v007-contact i{font-size:14px!important;width:18px!important;min-width:18px!important;margin-top:2px!important;}
        .footer-v007-links,.footer-v007-cats{display:flex!important;flex-direction:column!important;gap:.16rem!important;align-items:flex-start!important;}
        .footer-v007-links button,.footer-v007-cats button{font-size:12.5px!important;line-height:1.25!important;padding:.08rem 0!important;text-align:left!important;margin:0!important;}
        .footer-v007-pay{margin:.8rem auto .2rem!important;border-radius:12px!important;max-width:100%!important;}
        .footer-v007-bottom{font-size:11.8px!important;line-height:1.55!important;padding:.72rem .8rem .85rem!important;}
      }
      @media(min-width:768px){
        .footer-v007-brand{text-align:center!important;}
        .footer-v007-logo{margin:0 auto .8rem!important;}
        .footer-v007-desc{text-align:center!important;margin:0 auto!important;}
        .footer-v007-grid{grid-template-columns:1fr 1fr 1fr!important;gap:2rem!important;align-items:start!important;}
        .footer-v007-link-section,.footer-v007-cat-section{text-align:center!important;}
        .footer-v007-link-section h3,.footer-v007-cat-section h3{text-align:center!important;}
        .footer-v007-link-section .footer-v007-links,.footer-v007-cat-section .footer-v007-cats{align-items:center!important;justify-content:flex-start!important;}
        .footer-v007-link-section button,.footer-v007-cat-section button{text-align:center!important;margin-left:auto!important;margin-right:auto!important;}
      }
      #sg-v006-refresh,#sg-native-refresh{background:rgba(255,255,255,.96)!important;border-radius:999px!important;box-shadow:0 8px 24px rgba(15,23,42,.16)!important;}
    `;
    var st=document.createElement('style');st.id='sg-v008-css';st.textContent=css;document.head.appendChild(st);
  }
  function boot(){injectCss();fixImages();try{if(typeof restoreProductsOnce==='function')restoreProductsOnce();}catch(e){} }
  document.addEventListener('DOMContentLoaded',boot,true); if(document.readyState!=='loading')boot(); setTimeout(boot,800); setTimeout(boot,2400);
  window.sgFirebaseV008Check=function(){return {version:VERSION,products:(allProducts||[]).length,suggestedProducts:'6 mobile + 6 desktop',vpnImages:'fixed with fallback',refresh:'silent same-screen spinner',mobileFooter:'left logo compact single column'};};
})();

/* ================= SubGalleryBD_v1 FINAL BUGFIX PATCH =================
   Firebase real-time sync, admin customer/order CRUD, ImgBB payment proof upload,
   View Photo proof button, same-page pull refresh, and mobile-only footer layout.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD_v1_final';
  var IMGBB_KEY=(window.SG_IMGBB_KEY||'');
  var unsubscribers=[];
  var remoteHash='';
  var refreshInstalled=false;
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function E(v){try{return typeof esc==='function'?esc(v):S(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}catch(e){return S(v);}}
  function A(v){try{return typeof attr==='function'?attr(v):E(v).replace(/`/g,'&#96;');}catch(e){return E(v);}}
  function root(){return document.getElementById('app-content')||window.app||null;}
  function fb(){return window.SG_FIREBASE||null;}
  function notify(msg,type){try{(type==='error'?(window.err||window.toast):(window.toast||window.okToast||function(){}))(msg,type||'success');}catch(e){try{alert(msg);}catch(x){}}}
  function js(v){return JSON.stringify(String(v==null?'':v));}
  function numberId(v){var n=Number(v);return Number.isFinite(n)?n:Date.now();}
  function proofOf(o){return S(o&& (o.paymentProofUrl||o.screenshotUrl||o.proofUrl||o.screenshot||o.paymentProof));}
  function hasPhoto(o){var p=proofOf(o);return /^data:image\//i.test(p)||/^https?:\/\//i.test(p);}
  function localWrite(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function persistLocal(){
    localWrite('userpanel_sg_products',allProducts||[]);localWrite('userpanel_sg_categories',appCategories||[]);localWrite('userpanel_sg_categoryData',categoryData||{});
    localWrite('userpanel_sg_payments',paymentGateways||[]);localWrite('userpanel_sg_sliders',appSliders||[]);localWrite('userpanel_sg_config',appConfig||{});
    localWrite('userpanel_sg_orders',adminOrders||[]);localWrite('userpanel_sg_customers',appCustomers||[]);
  }
  function sitePayload(){
    return {products:allProducts||[],categories:appCategories||[],categoryData:categoryData||{},payments:paymentGateways||[],sliders:appSliders||[],config:appConfig||{},idCounter:idCounter||Date.now(),schemaVersion:VERSION,updatedFrom:'final_patch'};
  }
  async function syncSite(reason){var b=fb(); if(!b||!b.saveSiteState)return false; try{await b.saveSiteState(Object.assign(sitePayload(),{updatedFrom:reason||'final_patch'}));return true;}catch(e){console.warn('Site state sync failed',e);return false;}}
  function rerenderCurrent(keepScroll){
    var sc=root(), y=sc?sc.scrollTop:0, v=window.currentView||currentView||'home';
    try{
      if(v==='home'&&typeof renderHome==='function')renderHome();
      else if(v==='shop'&&typeof renderShop==='function')renderShop();
      else if(v==='cart'&&typeof renderCart==='function')renderCart();
      else if(v==='auth'&&typeof renderAuth==='function')renderAuth();
      else if(v==='admin'&&typeof renderAdmin==='function')renderAdmin();
      else if(v==='product'&&typeof updateProduct==='function')updateProduct();
      else { if(typeof updateSidebarCategories==='function')updateSidebarCategories(); if(typeof applyConfig==='function')applyConfig(); }
    }catch(e){console.warn('Realtime rerender failed',e);}
    if(keepScroll!==false)setTimeout(function(){try{root().scrollTo(0,y);}catch(e){}},60);
  }
  function maybeRerenderForRemote(scope){
    var v=window.currentView||currentView||'home';
    if(scope==='orders'||scope==='customers'){
      if(v==='admin'||v==='auth')rerenderCurrent(true);
      return;
    }
    if(['home','shop','cart','admin','product'].indexOf(v)>-1)rerenderCurrent(true);
    else {try{if(typeof updateSidebarCategories==='function')updateSidebarCategories(); if(typeof applyConfig==='function')applyConfig();}catch(e){}}
  }
  function hash(obj){try{return JSON.stringify(obj);}catch(e){return String(Date.now());}}
  function applySiteState(state){
    if(!state||typeof state!=='object')return;
    var h=hash({p:(state.products||[]).map(function(p){return [p.id,p.name,p.price,p.cat,p.stockStatus,p.imgUrl,p.sortOrder,p.order];}),c:state.categories,cd:state.categoryData,pay:state.payments,sl:state.sliders,cfg:state.config});
    if(h===remoteHash)return; remoteHash=h;
    if(Array.isArray(state.products)&&state.products.length)allProducts=state.products.map(function(p){return Object.assign({},p,{id:Number(p.id)||p.id});});
    if(Array.isArray(state.categories)&&state.categories.length)appCategories=state.categories.map(String);
    if(state.categoryData&&typeof state.categoryData==='object')categoryData=state.categoryData;
    if(Array.isArray(state.payments))paymentGateways=state.payments;
    if(Array.isArray(state.sliders))appSliders=state.sliders;
    if(state.config&&typeof state.config==='object')appConfig=Object.assign({},appConfig||{},state.config,{plugins:Object.assign({},(appConfig&&appConfig.plugins)||{},(state.config&&state.config.plugins)||{})});
    try{if(typeof normalize==='function')normalize();}catch(e){}
    persistLocal(); maybeRerenderForRemote('site');
  }
  function applyProducts(items){
    if(!Array.isArray(items)||!items.length)return;
    var h=hash(items.map(function(p){return [p.id,p.name,p.price,p.cat,p.stockStatus,p.imgUrl,p.sortOrder,p.order];}));
    if(h===window.__sgProductsHashV1)return; window.__sgProductsHashV1=h;
    allProducts=items.map(function(p){return Object.assign({},p,{id:Number(p.id)||p.id});});
    try{allProducts.sort(function(a,b){return Number(a.sortOrder??a.order??999999)-Number(b.sortOrder??b.order??999999);}); if(typeof normalize==='function')normalize();}catch(e){}
    persistLocal(); maybeRerenderForRemote('products');
  }
  function applyOrders(items){
    if(!Array.isArray(items))return;
    var h=hash(items.map(function(o){return [o.id,o.status,o.trxId,o.total,proofOf(o),o.updatedAtMs,o.createdAtMs];}));
    if(h===window.__sgOrdersHashV1)return; window.__sgOrdersHashV1=h;
    adminOrders=items.map(function(o){return Object.assign({},o,{id:o.id||o.firebaseDocId||Date.now()});}).sort(function(a,b){return (Number(b.createdAtMs)||Number(b.id)||0)-(Number(a.createdAtMs)||Number(a.id)||0);});
    persistLocal(); maybeRerenderForRemote('orders');
  }
  function applyCustomers(items){
    if(!Array.isArray(items))return;
    var h=hash(items.map(function(c){return [c.id,c.uid,c.email,c.phone,c.name,c.updatedAtMs,c.profilePhotoUrl];}));
    if(h===window.__sgCustomersHashV1)return; window.__sgCustomersHashV1=h;
    appCustomers=items.map(function(c){return Object.assign({},c,{id:c.id||c.uid||c.email||Date.now()});});
    if(currentUser){
      var u=findCustomerByKey(customerKey(currentUser));
      if(u){currentUser=Object.assign({},currentUser,u);try{localStorage.setItem('userpanel_sg_user',JSON.stringify(currentUser));}catch(e){}}
    }
    persistLocal(); maybeRerenderForRemote('customers');
  }
  async function loadAllRemoteOnce(){
    var b=fb(); if(!b)return false;
    try{
      if(b.loadSiteState){var st=await b.loadSiteState(); if(st)applySiteState(st);}
      if(b.loadProducts){try{var ps=await b.loadProducts(1200); if(ps&&ps.length)applyProducts(ps);}catch(e){}}
      if(b.loadInitialData){var d=await b.loadInitialData(); if(d){applyOrders(d.orders||[]);applyCustomers(d.customers||[]);}}
      return true;
    }catch(e){console.warn('Initial Firebase load failed',e);return false;}
  }
  function startRealtime(){
    var b=fb(); if(!b||window.__sgRealtimeStartedV1)return; window.__sgRealtimeStartedV1=true;
    try{if(b.subscribeSiteState)unsubscribers.push(b.subscribeSiteState(applySiteState));}catch(e){console.warn(e);}
    try{if(b.subscribeProducts)unsubscribers.push(b.subscribeProducts(applyProducts,1200));}catch(e){console.warn(e);}
    try{if(b.subscribeOrders)unsubscribers.push(b.subscribeOrders(applyOrders));}catch(e){console.warn(e);}
    try{if(b.subscribeCustomers)unsubscribers.push(b.subscribeCustomers(applyCustomers));}catch(e){console.warn(e);}
    setTimeout(loadAllRemoteOnce,350);
  }

  async function uploadImageToImgBBV1(file){
    if(!file)throw new Error('No file selected.');
    if(!/^image\//.test(String(file.type||'')))throw new Error('Please upload a valid image screenshot.');
    var key=String(window.SG_IMGBB_KEY||IMGBB_KEY||'').trim();
    if(!key)throw new Error('ImgBB API key missing.');
    var fd=new FormData(); fd.append('key',key); fd.append('image',file); fd.append('name','paymentProof_'+Date.now());
    var res=await fetch('https://api.imgbb.com/1/upload',{method:'POST',body:fd});
    var data=await res.json().catch(function(){return null;});
    if(!res.ok||!data||!data.success)throw new Error((data&&data.error&&data.error.message)||'ImgBB upload failed');
    return (data.data&&(data.data.url||data.data.display_url||(data.data.image&&data.data.image.url)))||'';
  }
  function fileToCompressedDataUrl(file){
    return new Promise(function(resolve,reject){
      if(!file)return resolve('');
      var r=new FileReader();
      r.onerror=reject;
      r.onload=function(e){
        var img=new Image(); img.onerror=reject;
        img.onload=function(){
          var canvas=document.createElement('canvas'), max=900, w=img.width, h=img.height;
          if(w>h&&w>max){h=Math.round(h*max/w);w=max;}else if(h>=w&&h>max){w=Math.round(w*max/h);h=max;}
          canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0,w,h);
          resolve(canvas.toDataURL('image/jpeg',0.72));
        };
        img.src=e.target.result;
      };
      r.readAsDataURL(file);
    });
  }
  window.readShot=function(input){
    var file=input&&input.files&&input.files[0]; if(!file)return;
    if(!/^image\//.test(file.type||''))return notify('Please upload a valid image screenshot.','error');
    window.__sgPaymentProofFile=file; currentScreenshotBase64='';
    var box=document.getElementById('file-box'), empty=document.getElementById('upload-empty'), ready=document.getElementById('upload-ready'), name=document.getElementById('upload-file-name');
    if(box)box.classList.add('ready'); if(empty)empty.classList.add('hidden'); if(ready){ready.classList.remove('hidden'); ready.classList.remove('text-green-600'); ready.classList.add('text-blue-600');}
    if(name)name.textContent='Uploading '+file.name+'...';
    window.__sgPaymentProofPromise=(async function(){
      var fallback=await fileToCompressedDataUrl(file);
      try{
        var url=await uploadImageToImgBBV1(file);
        currentScreenshotBase64=url||fallback;
        if(name)name.textContent=file.name+' uploaded';
        if(ready){ready.classList.remove('text-blue-600'); ready.classList.add('text-green-600');}
        notify('Screenshot uploaded');
        return currentScreenshotBase64;
      }catch(e){
        console.warn('ImgBB upload failed; using local fallback image',e);
        currentScreenshotBase64=fallback;
        if(name)name.textContent=file.name+' selected';
        if(ready){ready.classList.remove('text-blue-600'); ready.classList.add('text-green-600');}
        notify('Screenshot selected. Online upload failed, so a local image copy will be saved.','info');
        return currentScreenshotBase64;
      }
    })();
  };
  try{readShot=window.readShot;}catch(e){}

  window.placeOrder=async function(){
    if(!validateCustomer()||!validateStock())return;
    var total=(cart||[]).reduce(function(s,i){return s+(Number(i.totalLinePrice)||0);},0), amountEl=document.getElementById('checkout-amount'), trxEl=document.getElementById('checkout-trxid');
    var amount=Number((amountEl&&amountEl.value)||0), trx=S((trxEl&&trxEl.value)||'').toUpperCase().replace(/\s/g,''), pay=(paymentGateways||[]).find(function(p){return Number(p.id)===Number(selectedPaymentId);});
    var meta=typeof paymentMeta==='function'?paymentMeta(pay||{}):{}, isBinance=(meta.amountCurrency==='USD'), rule=typeof txnRule==='function'?txnRule(pay):{r:/^[A-Z0-9]{4,40}$/,m:'Invalid Transaction ID.'};
    if(!selectedPaymentMethod)return notify('Please select a payment method.','error');
    if(!amount||amount<=0)return notify(isBinance?'Please enter the paid USD amount.':'Please enter the paid amount.','error');
    if(!isBinance&&amount!==total)return notify('Paid amount must match total amount: ৳'+total+'.','error');
    if(!trx)return notify('Please enter the Transaction ID.','error');
    if(!rule.r.test(trx))return notify(rule.m,'error');
    if(window.__sgPaymentProofPromise&&!currentScreenshotBase64){try{await window.__sgPaymentProofPromise;}catch(e){}}
    if(!currentScreenshotBase64)return notify('Please upload the payment screenshot.','error');
    var btn=document.getElementById('place-order-btn'); if(btn)btn.disabled=true; try{document.getElementById('place-normal').classList.add('hidden');document.getElementById('place-loading').classList.remove('hidden');}catch(e){}
    var now=Date.now();
    var order={id:now,createdAtMs:now,updatedAtMs:now,customerName:checkoutDraft.name,email:checkoutDraft.email||'N/A',phone:checkoutDraft.phone,items:[].concat(cart||[]),total:total,status:'Pending',date:new Date().toLocaleDateString(),paymentMethod:selectedPaymentMethod,trxId:trx,screenshot:currentScreenshotBase64,paymentProofUrl:currentScreenshotBase64,userEmail:(currentUser&&currentUser.email)||checkoutDraft.email||'N/A',userPhone:(currentUser&&currentUser.phone)||checkoutDraft.phone,paidAmount:amount,paidCurrency:isBinance?'USD':'BDT'};
    adminOrders=Array.isArray(adminOrders)?adminOrders:[]; adminOrders.unshift(order);
    try{var local=safe('userpanel_myLocalOrders',[]);local.unshift(order);localStorage.setItem('userpanel_myLocalOrders',JSON.stringify(local));}catch(e){}
    if(currentUser){try{await saveCustomerToFirebase(Object.assign({},currentUser,{updatedAtMs:now}));}catch(e){}}
    try{var b=fb(); if(b&&b.saveOrder)await b.saveOrder(order);}catch(e){console.warn('Order Firebase save failed',e); notify('Order saved locally, but Firebase sync failed. Check Firestore rules/network.','error');}
    cart=[]; try{if(typeof saveCart==='function')saveCart();}catch(e){localWrite('userpanel_sg_cart',cart);} persistLocal(); syncSite('place_order');
    try{closePaymentModal();}catch(e){} notify('Order submitted successfully.'); if(typeof renderSuccess==='function')renderSuccess(order);
  };
  try{placeOrder=window.placeOrder;}catch(e){}

  function orderSort(a,b){return (Number(b.createdAtMs)||Number(b.id)||0)-(Number(a.createdAtMs)||Number(a.id)||0);}
  async function saveOrderToFirebase(order){var b=fb(); if(b&&b.saveOrder){try{await b.saveOrder(order);}catch(e){console.warn('Order save failed',e);notify('Order Firebase save failed.','error');}} syncSite('order_crud');}
  window.viewScreenshot=function(id){
    var o=(adminOrders||[]).find(function(x){return String(x.id)===String(id)||String(x.firebaseDocId)===String(id);});
    var src=proofOf(o); if(!src)return notify('No payment photo found.','error');
    var d=document.createElement('div'); d.className='absolute inset-0 bg-black/90 z-[95] flex items-center justify-center p-4';
    d.innerHTML='<button onclick="this.parentElement.remove()" class="absolute top-4 right-4 w-10 h-10 bg-white/10 text-white rounded-full"><i class="fas fa-times"></i></button><img src="'+A(src)+'" class="max-w-full max-h-[90vh] object-contain rounded shadow-2xl" alt="Payment Proof">';
    document.getElementById('app-wrapper').appendChild(d);
  };
  try{viewScreenshot=window.viewScreenshot;}catch(e){}
  window.adminOrdersHTML=function(){
    var h='<div class="bg-white p-4 rounded-2xl shadow-sm border mb-5"><div class="flex flex-col md:flex-row gap-3"><input placeholder="Search by name, phone, email, ID..." class="flex-1 border p-3 rounded-xl" value="'+A(currentAdminSearchTerm||'')+'" oninput="currentAdminSearchTerm=this.value;renderAdmin()"><select class="border p-3 rounded-xl font-bold" onchange="currentAdminOrderFilter=this.value;renderAdmin()">'+['All','Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option '+(currentAdminOrderFilter===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select><button onclick="addOrder()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Order</button></div></div>';
    var orders=(adminOrders||[]).slice().sort(orderSort);
    if(currentAdminOrderFilter&&currentAdminOrderFilter!=='All')orders=orders.filter(function(o){return o.status===currentAdminOrderFilter;});
    if(currentAdminSearchTerm){var q=L(currentAdminSearchTerm);orders=orders.filter(function(o){return L(o.customerName).includes(q)||L(o.email).includes(q)||S(o.phone).includes(q)||S(o.id).includes(q)||L(o.trxId).includes(q);});}
    if(!orders.length)return h+'<div class="bg-white p-10 rounded-2xl text-center font-bold text-gray-400">No Orders Found</div>';
    h+='<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    orders.forEach(function(o){
      var items=(o.items||[]).map(function(i){return '<div class="bg-white border rounded p-2 mb-1 flex justify-between text-xs"><b>'+E(i.name||'Manual Item')+' <span class="text-gray-500">'+E(i.duration||'')+'</span> x'+(Number(i.qty)||1)+'</b><b class="text-primary">৳'+(Number(i.totalLinePrice)||0)+'</b></div>';}).join('')||'<div class="text-xs text-gray-400 bg-white border rounded p-2">Manual order / no item list</div>';
      var wa=typeof formatWa==='function'?formatWa(o.phone):S(o.phone), proof=hasPhoto(o)?'<button onclick="viewScreenshot('+js(o.id)+')" class="mt-2 inline-flex items-center gap-2 bg-primary text-white rounded-lg px-3 py-2 text-xs font-black"><i class="fas fa-image"></i> View Photo</button>':'<div class="text-xs text-red-500 font-bold mt-2 bg-red-50 p-2 rounded">No Screenshot Uploaded</div>';
      h+='<div class="bg-white p-4 rounded-2xl shadow-sm border flex flex-col"><div class="flex justify-between border-b pb-3 mb-3 gap-3"><b>Order #'+E(o.id)+'</b><span class="text-[10px] font-bold px-3 py-1 rounded-full '+(o.status==='Fake'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-700')+'">'+E(o.status||'Pending')+'</span></div><div class="text-xs bg-gray-50 p-3 rounded-xl border mb-3 grid gap-1"><div><b>Name:</b> '+E(o.customerName)+'</div><div><b>WhatsApp:</b> '+E(o.phone)+' <a href="https://wa.me/'+A(wa)+'" target="_blank" rel="noopener noreferrer" class="text-green-600 font-bold">Chat</a></div><div><b>Email:</b> '+E(o.email)+'</div><div class="pt-2 mt-2 border-t"><b>Payment:</b> '+E(o.paymentMethod||'N/A')+' | <b>TrxID:</b> <span class="font-mono">'+E(o.trxId||'N/A')+'</span><br><b>Paid:</b> '+(o.paidCurrency==='USD'?'$':'৳')+(Number(o.paidAmount)||Number(o.total)||0)+' '+proof+'</div></div><div class="bg-gray-50 p-3 rounded-xl mb-3 flex-1">'+items+'<div class="text-right font-black pt-2 border-t">Total: <span class="text-primary">৳'+(Number(o.total)||0)+'</span></div></div><div class="flex gap-2 mt-auto"><select class="border rounded-lg p-2 font-bold flex-1" onchange="changeOrderStatus('+js(o.id)+',this.value)"><option value="" disabled selected>Update Status</option>'+['Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option '+((o.status||'')===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select><button onclick="editOrder('+js(o.id)+')" class="bg-blue-50 text-blue-600 p-2 rounded-lg px-4 border"><i class="fas fa-edit"></i></button><button onclick="deleteOrder('+js(o.id)+')" class="bg-red-50 text-red-600 p-2 rounded-lg px-4 border"><i class="fas fa-trash"></i></button></div></div>';
    });
    return h+'</div>';
  };
  try{adminOrdersHTML=window.adminOrdersHTML;}catch(e){}
  window.changeOrderStatus=async function(id,status){var o=(adminOrders||[]).find(function(x){return String(x.id)===String(id)||String(x.firebaseDocId)===String(id);}); if(!o)return; o.status=status;o.updatedAtMs=Date.now();persistLocal();try{var b=fb(); if(b&&b.updateOrderStatus)await b.updateOrderStatus(o.id,status); else await saveOrderToFirebase(o);}catch(e){await saveOrderToFirebase(o);} notify('Order status updated'); if(typeof renderAdmin==='function')renderAdmin();};
  try{changeOrderStatus=window.changeOrderStatus;}catch(e){}
  window.deleteOrder=async function(id){if(!confirm('Delete this order completely?'))return; var o=(adminOrders||[]).find(function(x){return String(x.id)===String(id)||String(x.firebaseDocId)===String(id);}); adminOrders=(adminOrders||[]).filter(function(x){return String(x.id)!==String(id)&&String(x.firebaseDocId)!==String(id);}); persistLocal(); try{var b=fb(); if(b&&b.deleteOrder)await b.deleteOrder(o||id);}catch(e){console.warn('Firebase order delete failed',e);} syncSite('delete_order'); notify('Order deleted'); if(typeof renderAdmin==='function')renderAdmin();};
  try{deleteOrder=window.deleteOrder;}catch(e){}
  window.addOrder=function(){openAdminModal('Add Manual Order','<input id="mdl-order-name" placeholder="Customer Name" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-phone" placeholder="WhatsApp Number" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-email" placeholder="Email" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-total" type="number" placeholder="Total Amount" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-method" placeholder="Payment Method" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-trx" placeholder="Transaction ID" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-proof" placeholder="Payment proof image URL (optional)" class="w-full border p-2.5 rounded">',async function(){var now=Date.now(), o={id:now,createdAtMs:now,updatedAtMs:now,customerName:S(document.getElementById('mdl-order-name').value),phone:S(document.getElementById('mdl-order-phone').value),email:S(document.getElementById('mdl-order-email').value)||'N/A',total:Number(document.getElementById('mdl-order-total').value)||0,status:'Pending',date:new Date().toLocaleDateString(),paymentMethod:S(document.getElementById('mdl-order-method').value)||'Manual',trxId:S(document.getElementById('mdl-order-trx').value),screenshot:S(document.getElementById('mdl-order-proof').value),paymentProofUrl:S(document.getElementById('mdl-order-proof').value),items:[]}; if(!o.customerName||!o.phone)return notify('Customer name and phone are required.','error'); adminOrders.unshift(o);persistLocal();await saveOrderToFirebase(o);closeAdminModal();notify('Order added');renderAdmin();});};
  window.editOrder=function(id){var o=(adminOrders||[]).find(function(x){return String(x.id)===String(id)||String(x.firebaseDocId)===String(id);}); if(!o)return; openAdminModal('Edit Order','<input id="mdl-order-name" placeholder="Customer Name" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.customerName)+'"><input id="mdl-order-phone" placeholder="WhatsApp Number" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.phone)+'"><input id="mdl-order-email" placeholder="Email" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.email)+'"><input id="mdl-order-total" type="number" placeholder="Total Amount" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.total)+'"><select id="mdl-order-status" class="w-full border p-2.5 mb-3 rounded">'+['Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option '+((o.status||'Pending')===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select><input id="mdl-order-method" placeholder="Payment Method" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.paymentMethod)+'"><input id="mdl-order-trx" placeholder="Transaction ID" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.trxId)+'"><input id="mdl-order-proof" placeholder="Payment proof image URL" class="w-full border p-2.5 rounded" value="'+A(proofOf(o))+'">',async function(){Object.assign(o,{customerName:S(document.getElementById('mdl-order-name').value),phone:S(document.getElementById('mdl-order-phone').value),email:S(document.getElementById('mdl-order-email').value)||'N/A',total:Number(document.getElementById('mdl-order-total').value)||0,status:S(document.getElementById('mdl-order-status').value),paymentMethod:S(document.getElementById('mdl-order-method').value),trxId:S(document.getElementById('mdl-order-trx').value),screenshot:S(document.getElementById('mdl-order-proof').value)||proofOf(o),paymentProofUrl:S(document.getElementById('mdl-order-proof').value)||proofOf(o),updatedAtMs:Date.now()}); persistLocal(); await saveOrderToFirebase(o); closeAdminModal(); notify('Order updated'); renderAdmin();});};

  function customerKey(c){return S((c&&c.firebaseDocId)||(c&&c.id)||(c&&c.uid)||(c&&c.email)||(c&&c.phone));}
  function findCustomerByKey(key){key=S(key); return (appCustomers||[]).find(function(c){return [c.firebaseDocId,c.id,c.uid,c.email,c.phone].map(S).indexOf(key)>-1;});}
  async function saveCustomerToFirebase(c){var b=fb(); if(b&&b.saveCustomer){try{await b.saveCustomer(c);}catch(e){console.warn('Customer Firebase save failed',e);notify('Customer Firebase save failed.','error');}} syncSite('customer_crud');}
  window.customersHTML=function(){
    var h='<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addCustomer()" class="admin-add-btn"><i class="fas fa-plus"></i> Add User</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    (appCustomers||[]).forEach(function(c){var key=customerKey(c); if(c.isEditing)h+='<div class="border p-4 rounded-xl border-primary bg-purple-50 flex flex-col gap-3 shadow-md"><input id="cust-name-'+A(key)+'" value="'+A(c.name)+'" class="border p-2.5 text-sm rounded"><input id="cust-phone-'+A(key)+'" value="'+A(c.phone)+'" class="border p-2.5 text-sm rounded"><input id="cust-email-'+A(key)+'" value="'+A(c.email)+'" class="border p-2.5 text-sm rounded"><input id="cust-pass-'+A(key)+'" value="'+A(c.password)+'" class="border p-2.5 text-sm rounded"><div class="admin-form-action-row"><button onclick="saveCustomer('+js(key)+')" class="admin-add-btn">Save Changes</button></div></div>'; else h+='<div class="border p-4 rounded-xl bg-gray-50"><div class="flex justify-between border-b pb-2 mb-2 gap-3"><b class="truncate">'+E(c.name||'User')+'</b><div class="admin-actions-right"><button onclick="editCustomer('+js(key)+')" class="admin-text-btn edit">Edit</button><button onclick="deleteCustomer('+js(key)+')" class="admin-text-btn delete">Delete</button></div></div><div class="text-xs bg-white p-3 border rounded-lg grid gap-2"><div><b>Phone:</b> '+E(c.phone)+'</div><div><b>Email:</b> '+E(c.email)+'</div><div><b>Pass:</b> <span class="font-mono">'+E(c.password||'')+'</span></div><div><b>Firebase ID:</b> <span class="font-mono">'+E(c.firebaseDocId||c.uid||c.id||'')+'</span></div></div></div>';});
    return h+'</div></div>';
  };
  try{customersHTML=window.customersHTML;}catch(e){}
  window.addCustomer=function(){openAdminModal('Add New User','<input id="mdl-cust-name" placeholder="Customer Name" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-phone" placeholder="WhatsApp Number" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-email" placeholder="Email Address" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-pass" placeholder="Password" class="w-full border p-2.5 rounded">',async function(){var n=S(document.getElementById('mdl-cust-name').value),p=typeof normalizePhone==='function'?normalizePhone(document.getElementById('mdl-cust-phone').value):S(document.getElementById('mdl-cust-phone').value),e=S(document.getElementById('mdl-cust-email').value),pa=S(document.getElementById('mdl-cust-pass').value); if(!n||!p||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(e)||pa.length<6)return notify('Please fill valid user information.','error'); if(findCustomerByKey(e)||findCustomerByKey(p))return notify('Email or phone already exists.','error'); var uid=''; var b=fb(); if(b&&b.createEmailAccount){try{var au=await b.createEmailAccount(e,pa,{name:n}); uid=au&&au.uid||''; if(b.logoutGoogle)await b.logoutGoogle();}catch(ex){console.warn('Auth account create skipped/failed',ex);}} var u={id:uid?('email_'+uid):Date.now(),uid:uid,name:n,phone:p,email:e,provider:uid?'password':'firestore-only',isEditing:false,updatedAtMs:Date.now()}; appCustomers.push(u); persistLocal(); await saveCustomerToFirebase(u); closeAdminModal(); notify('User added'); renderAdmin();});};
  window.editCustomer=function(key){var c=findCustomerByKey(key); if(c){c.isEditing=true; if(typeof renderAdmin==='function')renderAdmin();}};
  window.saveCustomer=async function(key){var c=findCustomerByKey(key); if(!c)return; c.name=S(document.getElementById('cust-name-'+key).value); c.phone=typeof normalizePhone==='function'?normalizePhone(document.getElementById('cust-phone-'+key).value):S(document.getElementById('cust-phone-'+key).value); c.email=S(document.getElementById('cust-email-'+key).value); c.password=S(document.getElementById('cust-pass-'+key).value); if(!c.name||!c.phone||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(c.email))return notify('Please fill valid user information.','error'); c.isEditing=false; c.updatedAtMs=Date.now(); persistLocal(); await saveCustomerToFirebase(c); notify('User updated'); renderAdmin();};
  window.deleteCustomer=async function(key){if(!confirm('Delete this user from Firestore customer list?'))return; var c=findCustomerByKey(key)||key; appCustomers=(appCustomers||[]).filter(function(x){return customerKey(x)!==S(key)&&S(x.email)!==S(key)&&S(x.phone)!==S(key);}); persistLocal(); try{var b=fb(); if(b&&b.deleteCustomer)await b.deleteCustomer(c);}catch(e){console.warn('Firebase customer delete failed',e);} syncSite('delete_customer'); notify('User deleted'); renderAdmin();};
  try{addCustomer=window.addCustomer;editCustomer=window.editCustomer;saveCustomer=window.saveCustomer;deleteCustomer=window.deleteCustomer;}catch(e){}

  var oldSaveProduct=window.saveProduct||null;
  if(oldSaveProduct){window.saveProduct=function(){var before=(allProducts||[]).map(function(p){return S(p.id);}); var r=oldSaveProduct.apply(this,arguments); setTimeout(function(){try{var changed=(allProducts||[]).find(function(p){return before.indexOf(S(p.id))<0||String(p.id)===String(editProductId);})||(allProducts||[])[0]; var b=fb(); if(changed&&b&&b.saveProduct)b.saveProduct(changed).catch(function(e){console.warn(e);}); syncSite('save_product');}catch(e){}},120); return r;}; try{saveProduct=window.saveProduct;}catch(e){}}
  var oldDeleteProduct=window.deleteProduct||null;
  if(oldDeleteProduct){window.deleteProduct=function(id){if(!confirm('Delete this product?'))return; allProducts=(allProducts||[]).filter(function(p){return String(p.id)!==String(id);}); persistLocal(); try{var b=fb(); if(b&&b.deleteProduct)b.deleteProduct(id).catch(function(e){console.warn(e);});}catch(e){} syncSite('delete_product'); notify('Product deleted'); if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else if(typeof renderAdmin==='function')renderAdmin();}; try{deleteProduct=window.deleteProduct;}catch(e){}}

  async function fullRefreshSameScreen(){
    var sc=root(), y=sc?sc.scrollTop:0;
    await loadAllRemoteOnce();
    rerenderCurrent(true);
    setTimeout(function(){try{root().scrollTo(0,y);}catch(e){}},80);
  }
  function installPullRefresh(){
    var sc=root(); if(!sc||refreshInstalled)return; refreshInstalled=true;
    var ind=document.getElementById('sg-pull-refresh-v1'); if(!ind){ind=document.createElement('div');ind.id='sg-pull-refresh-v1';ind.innerHTML='<span></span>';sc.appendChild(ind);}
    var start=0,dist=0,pulling=false;
    sc.addEventListener('touchstart',function(e){if(!e.touches||e.touches.length!==1||sc.scrollTop>2)return; start=e.touches[0].clientY;dist=0;pulling=true;},{passive:true});
    sc.addEventListener('touchmove',function(e){if(!pulling||!e.touches)return;dist=Math.max(0,e.touches[0].clientY-start); if(dist>34){ind.classList.add('show');ind.style.transform='translateX(-50%) translateY('+Math.min(46,dist/2)+'px)';}},{passive:true});
    function end(){if(!pulling)return; pulling=false; if(dist>78){ind.classList.add('show','loading'); fullRefreshSameScreen().finally(function(){setTimeout(function(){ind.classList.remove('show','loading');ind.style.transform='translateX(-50%) translateY(-120%)';},240);});}else{ind.classList.remove('show','loading');ind.style.transform='translateX(-50%) translateY(-120%)';}}
    sc.addEventListener('touchend',end,{passive:true}); sc.addEventListener('touchcancel',end,{passive:true});
  }
  function injectFinalCss(){
    if(document.getElementById('sg-v1-final-css'))return;
    var css='\n#sg-pull-refresh-v1{position:absolute!important;top:6px!important;left:50%!important;z-index:100!important;width:36px!important;height:36px!important;border-radius:999px!important;background:#fff!important;box-shadow:0 10px 25px rgba(15,23,42,.18)!important;display:flex!important;align-items:center!important;justify-content:center!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;transform:translateX(-50%) translateY(-120%)!important;transition:.18s ease!important}#sg-pull-refresh-v1.show{opacity:1!important;visibility:visible!important}#sg-pull-refresh-v1 span{width:18px!important;height:18px!important;border:3px solid #e9d5ff!important;border-top-color:var(--primary,#9b2cfa)!important;border-radius:50%!important;display:block!important}#sg-pull-refresh-v1.loading span{animation:sgPullSpinV1 .7s linear infinite!important}@keyframes sgPullSpinV1{to{transform:rotate(360deg)}}\n@media(max-width:767px){.footer-v007-wrap{padding:.8rem .95rem .7rem!important}.footer-v007-logo{max-width:155px!important;max-height:56px!important;margin:0 0 .45rem 0!important;object-fit:contain!important;object-position:left center!important}.footer-v007-desc{font-size:12px!important;line-height:1.4!important;margin:0 0 .6rem 0!important}.footer-v007-line{display:none!important}.footer-v007-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:.65rem 1rem!important;align-items:start!important}.footer-v007-contact-section{grid-column:1/-1!important;border-bottom:1px solid rgba(255,255,255,.16)!important;padding-bottom:.6rem!important;margin-bottom:.15rem!important}.footer-v007-link-section{grid-column:2!important;grid-row:2!important;text-align:right!important}.footer-v007-cat-section{grid-column:1!important;grid-row:2!important;text-align:left!important}.footer-v007-section h3{display:block!important;font-size:12px!important;margin:0 0 .35rem!important;color:#fff!important}.footer-v007-contact{font-size:12px!important;line-height:1.32!important;margin:.26rem 0!important;gap:.48rem!important}.footer-v007-contact i{font-size:13px!important;width:16px!important;min-width:16px!important}.footer-v007-links,.footer-v007-cats{gap:.14rem!important;align-items:stretch!important}.footer-v007-links button,.footer-v007-cats button{font-size:12px!important;line-height:1.22!important;padding:.05rem 0!important;margin:0!important;background:transparent!important;border:0!important;color:#cbd5e1!important}.footer-v007-link-section button{text-align:right!important;margin-left:auto!important}.footer-v007-cat-section button{text-align:left!important;margin-right:auto!important}.footer-v007-pay{margin:.65rem auto .2rem!important;border-radius:10px!important}.footer-v007-bottom{font-size:11px!important;line-height:1.45!important;padding:.65rem .7rem .75rem!important}}\n';
    var st=document.createElement('style');st.id='sg-v1-final-css';st.textContent=css;document.head.appendChild(st);
  }
  function boot(){injectFinalCss(); startRealtime();}
  window.addEventListener('sg-firebase-ready',function(){startRealtime();});
  document.addEventListener('DOMContentLoaded',boot,true); if(document.readyState!=='loading')boot(); setTimeout(boot,700); setTimeout(boot,1800);
  window.sgV1FinalCheck=function(){return {version:VERSION,realtime:!!window.__sgRealtimeStartedV1,orders:(adminOrders||[]).length,customers:(appCustomers||[]).length,proofUpload:'ImgBB + fallback',paymentProof:'View Photo button',refresh:'same-screen spinner',mobileFooter:'logo smaller + contact divider + categories left/buttons right'};};
})();


/* ================= SubGalleryBD V2 ADMIN CONTROL REPAIR PATCH =================
   Fixes: product image fallback without visible product-name placeholders, normal reload-style pull refresh,
   robust admin user/order/plugin CRUD, payment screenshot text link, and Firebase site-state sync for admin changes.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD_v2_admin_control_repair';
  var syncTimer=null, readyForAutoSync=false, ptrInstalled=false;
  var GENERIC_IMAGE='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f5f3ff"/><stop offset="1" stop-color="#ede9fe"/></linearGradient></defs><rect width="500" height="500" rx="46" fill="url(#g)"/><circle cx="250" cy="220" r="74" fill="#c4b5fd" opacity=".95"/><path d="M115 395c34-76 91-118 135-118s101 42 135 118" fill="#a78bfa" opacity=".9"/><path d="M154 130h192a24 24 0 0 1 24 24v222a24 24 0 0 1-24 24H154a24 24 0 0 1-24-24V154a24 24 0 0 1 24-24Z" fill="none" stroke="#8b5cf6" stroke-width="20" opacity=".8"/></svg>');
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function E(v){try{return typeof esc==='function'?esc(v):S(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}catch(e){return S(v);}}
  function A(v){try{return typeof attr==='function'?attr(v):E(v).replace(/`/g,'&#96;');}catch(e){return E(v);}}
  function JS(v){return A(JSON.stringify(String(v==null?'':v)));}
  function root(){return document.getElementById('app-content');}
  function fb(){return window.SG_FIREBASE||null;}
  function ok(m){try{(window.toast||window.okToast||function(){}) (m||'Updated');}catch(e){}}
  function fail(m,e){console.warn(m,e||'');try{(window.err||window.toast||function(x){alert(x);})(m||'Something went wrong');}catch(x){}}
  function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(S(v));}
  function normPhone(v){try{return typeof normalizePhone==='function'?normalizePhone(v):S(v).replace(/[^0-9+]/g,'');}catch(e){return S(v);}}
  function safeLocal(){try{if(typeof saveAll==='function')saveAll();}catch(e){} try{localStorage.setItem('userpanel_sg_orders',JSON.stringify(adminOrders||[]));localStorage.setItem('userpanel_sg_customers',JSON.stringify(appCustomers||[]));localStorage.setItem('userpanel_sg_config',JSON.stringify(appConfig||{}));localStorage.setItem('userpanel_sg_products',JSON.stringify(allProducts||[]));localStorage.setItem('userpanel_sg_payments',JSON.stringify(paymentGateways||[]));localStorage.setItem('userpanel_sg_categories',JSON.stringify(appCategories||[]));localStorage.setItem('userpanel_sg_categoryData',JSON.stringify(categoryData||{}));localStorage.setItem('userpanel_sg_sliders',JSON.stringify(appSliders||[]));}catch(e){} }
  function sitePayload(){return {products:allProducts||[],categories:appCategories||[],categoryData:categoryData||{},payments:paymentGateways||[],sliders:appSliders||[],config:appConfig||{},idCounter:idCounter||Date.now(),schemaVersion:VERSION,updatedFrom:VERSION};}
  async function syncSiteNow(reason){var b=fb(); if(!b||typeof b.saveSiteState!=='function')return false; try{await b.saveSiteState(Object.assign(sitePayload(),{updatedFrom:reason||VERSION,updatedAtMs:Date.now()})); return true;}catch(e){console.warn('Firebase site sync failed:',reason,e); return false;}}
  function scheduleSync(reason, delay){if(!readyForAutoSync)return; clearTimeout(syncTimer); syncTimer=setTimeout(function(){syncSiteNow(reason||'admin_change');}, delay==null?550:delay);}
  var originalSaveAll=typeof saveAll==='function'?saveAll:null;
  if(originalSaveAll&&!window.__sgV2SaveAllWrapped){
    window.__sgV2SaveAllWrapped=true;
    saveAll=function(){var r=originalSaveAll.apply(this,arguments); scheduleSync('saveAll_admin_change',650); return r;};
  }

  function docSafe(v){return S(v).toLowerCase().replace(/[.#$\[\]\/\s]+/g,'_')||('item_'+Date.now());}
  function customerKey(c){c=c||{};return S(c.firebaseDocId||c.uid||c.email||c.id||c.phone);}
  function customerDocId(c){return docSafe((c&&c.email)||customerKey(c));}
  function findCustomer(key){key=S(key);var lk=L(key);return (appCustomers||[]).find(function(c){return [c.firebaseDocId,c.uid,c.email,c.id,c.phone,customerDocId(c)].map(S).some(function(x){return x===key||L(x)===lk;});});}
  async function saveCustomerRemote(c){c=c||{};c.firebaseDocId=customerDocId(c);c.updatedAtMs=Date.now();safeLocal();var b=fb(); if(b&&b.saveCustomer){try{await b.saveCustomer(c);}catch(e){fail('User Firebase update failed. Check Firestore rules/network.',e);return false;}} await syncSiteNow('customer_crud'); return true;}
  async function deleteCustomerRemote(c){var b=fb(); if(b&&b.deleteCustomer){try{await b.deleteCustomer(c);}catch(e){console.warn('Customer delete failed',e);}} await syncSiteNow('customer_delete');}

  window.customersHTML=function(){
    var list=Array.isArray(appCustomers)?appCustomers:[];
    var h='<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addCustomer()" class="admin-add-btn"><i class="fas fa-plus"></i> Add User</button></div>';
    if(!list.length)return h+'<div class="text-center text-gray-400 font-bold py-10">No users found</div></div>';
    h+='<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    list.forEach(function(c,i){var key=customerKey(c)||String(i);if(c.isEditing){h+='<div class="border p-4 rounded-xl border-primary bg-purple-50 flex flex-col gap-3 shadow-md"><input id="cust-name-v2-'+i+'" value="'+A(c.name||'')+'" class="border p-2.5 text-sm rounded" placeholder="Name"><input id="cust-phone-v2-'+i+'" value="'+A(c.phone||'')+'" class="border p-2.5 text-sm rounded" placeholder="Phone"><input id="cust-email-v2-'+i+'" value="'+A(c.email||'')+'" class="border p-2.5 text-sm rounded" placeholder="Email"><input id="cust-pass-v2-'+i+'" value="'+A(c.password||'')+'" class="border p-2.5 text-sm rounded" placeholder="Password"><div class="admin-form-action-row gap-2"><button onclick="saveCustomerV2('+i+')" class="admin-add-btn">Save Changes</button><button onclick="cancelCustomerEditV2('+i+')" class="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg font-bold">Cancel</button></div></div>';}
      else{h+='<div class="border p-4 rounded-xl bg-gray-50"><div class="flex justify-between border-b pb-2 mb-2 gap-3"><b class="truncate">'+E(c.name||'User')+'</b><div class="admin-actions-right"><button onclick="editCustomerV2('+i+')" class="admin-text-btn edit">Edit</button><button onclick="deleteCustomerV2('+i+')" class="admin-text-btn delete">Delete</button></div></div><div class="text-xs bg-white p-3 border rounded-lg grid gap-2"><div><b>Phone:</b> '+E(c.phone||'')+'</div><div><b>Email:</b> '+E(c.email||'')+'</div><div><b>Pass:</b> <span class="font-mono">'+E(c.password||'')+'</span></div><div><b>Firebase ID:</b> <span class="font-mono">'+E(c.firebaseDocId||customerDocId(c)||key)+'</span></div></div></div>';}
    });
    return h+'</div></div>';
  };
  try{customersHTML=window.customersHTML;}catch(e){}
  window.addCustomer=function(){openAdminModal('Add New User','<input id="mdl-cust-name" placeholder="Customer Name" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-phone" placeholder="WhatsApp Number" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-email" placeholder="Email Address" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-cust-pass" placeholder="Password" class="w-full border p-2.5 rounded">',async function(){var n=S(document.getElementById('mdl-cust-name').value),p=normPhone(document.getElementById('mdl-cust-phone').value),e=S(document.getElementById('mdl-cust-email').value),pa=S(document.getElementById('mdl-cust-pass').value); if(!n||!p||!validEmail(e)||pa.length<6)return fail('Please fill valid user information.'); if(findCustomer(e)||findCustomer(p))return fail('Email or phone already exists.'); var uid='',b=fb(); if(b&&b.createEmailAccount){try{var au=await b.createEmailAccount(e,pa,{name:n}); uid=(au&&au.uid)||''; if(b.logoutGoogle)await b.logoutGoogle();}catch(ex){console.warn('Firebase Auth create skipped:',ex);}} var u={id:uid||Date.now(),uid:uid,name:n,phone:p,email:e,provider:uid?'password':'firestore-only',isEditing:false,firebaseDocId:docSafe(e),createdAtMs:Date.now(),updatedAtMs:Date.now()}; appCustomers=Array.isArray(appCustomers)?appCustomers:[]; appCustomers.unshift(u); await saveCustomerRemote(u); closeAdminModal(); ok('User added'); if(typeof renderAdmin==='function')renderAdmin();});};
  window.editCustomerV2=function(i){var c=(appCustomers||[])[i]; if(!c)return; c.isEditing=true; if(typeof renderAdmin==='function')renderAdmin();};
  window.cancelCustomerEditV2=function(i){var c=(appCustomers||[])[i]; if(c)c.isEditing=false; if(typeof renderAdmin==='function')renderAdmin();};
  window.saveCustomerV2=async function(i){var c=(appCustomers||[])[i]; if(!c)return; var n=S(document.getElementById('cust-name-v2-'+i).value),p=normPhone(document.getElementById('cust-phone-v2-'+i).value),e=S(document.getElementById('cust-email-v2-'+i).value),pa=S(document.getElementById('cust-pass-v2-'+i).value); if(!n||!p||!validEmail(e))return fail('Please fill valid user information.'); Object.assign(c,{name:n,phone:p,email:e,isEditing:false,firebaseDocId:docSafe(e),updatedAtMs:Date.now()}); await saveCustomerRemote(c); ok('User updated'); if(typeof renderAdmin==='function')renderAdmin();};
  window.deleteCustomerV2=async function(i){var c=(appCustomers||[])[i]; if(!c)return; if(!confirm('Delete this user from website customer list?'))return; appCustomers.splice(i,1); safeLocal(); await deleteCustomerRemote(c); ok('User deleted'); if(typeof renderAdmin==='function')renderAdmin();};
  window.editCustomer=function(key){var c=findCustomer(key); if(c){c.isEditing=true;if(typeof renderAdmin==='function')renderAdmin();}};
  window.saveCustomer=async function(key){var c=findCustomer(key); if(!c)return fail('User not found.'); await saveCustomerRemote(c); ok('User updated'); if(typeof renderAdmin==='function')renderAdmin();};
  window.deleteCustomer=async function(key){var c=findCustomer(key); if(!c)return fail('User not found.'); if(!confirm('Delete this user from website customer list?'))return; appCustomers=(appCustomers||[]).filter(function(x){return x!==c;}); safeLocal(); await deleteCustomerRemote(c); ok('User deleted'); if(typeof renderAdmin==='function')renderAdmin();};
  try{addCustomer=window.addCustomer;editCustomer=window.editCustomer;saveCustomer=window.saveCustomer;deleteCustomer=window.deleteCustomer;}catch(e){}

  function orderKey(o){o=o||{};return S(o.firebaseDocId||o.id||o.orderId||o.createdAtMs);}
  function findOrder(key){key=S(key);return (adminOrders||[]).find(function(o){return [o.firebaseDocId,o.id,o.orderId,o.createdAtMs].map(S).indexOf(key)>-1;});}
  function proofOf(o){return S(o&&(o.paymentProofUrl||o.screenshotUrl||o.proofUrl||o.screenshot||o.paymentProof));}
  function hasPhoto(o){return /^(data:image\/|https?:\/\/|blob:)/i.test(proofOf(o));}
  function shortProofText(src){if(!src)return 'No screenshot link'; if(/^data:image\//i.test(src))return 'Uploaded image'; return src.length>48?src.slice(0,45)+'...':src;}
  async function saveOrderRemote(o){o=o||{};o.updatedAtMs=Date.now();if(!o.createdAtMs)o.createdAtMs=Number(o.id)||Date.now();safeLocal();var b=fb(); if(b&&b.saveOrder){try{await b.saveOrder(o);}catch(e){fail('Order Firebase update failed. Check Firestore rules/network.',e);return false;}} await syncSiteNow('order_crud'); return true;}
  async function deleteOrderRemote(o){var b=fb(); if(b&&b.deleteOrder){try{await b.deleteOrder(o);}catch(e){console.warn('Order Firebase delete failed',e);}} await syncSiteNow('order_delete');}
  window.viewScreenshot=function(key){var o=findOrder(key); var src=proofOf(o); if(!src)return fail('No payment screenshot found.'); var d=document.createElement('div'); d.className='absolute inset-0 bg-black/90 z-[95] flex items-center justify-center p-4'; d.innerHTML='<button onclick="this.parentElement.remove()" class="absolute top-4 right-4 w-10 h-10 bg-white/10 text-white rounded-full"><i class="fas fa-times"></i></button><img src="'+A(src)+'" class="max-w-full max-h-[90vh] object-contain rounded shadow-2xl" alt="Payment Screenshot">'; (document.getElementById('app-wrapper')||document.body).appendChild(d);};
  try{viewScreenshot=window.viewScreenshot;}catch(e){}
  window.adminOrdersHTML=function(){
    var h='<div class="bg-white p-4 rounded-2xl shadow-sm border mb-5"><div class="flex flex-col md:flex-row gap-3"><input placeholder="Search by name, phone, email, ID..." class="flex-1 border p-3 rounded-xl" value="'+A(currentAdminSearchTerm||'')+'" oninput="currentAdminSearchTerm=this.value;renderAdmin()"><select class="border p-3 rounded-xl font-bold" onchange="currentAdminOrderFilter=this.value;renderAdmin()">'+['All','Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option '+(currentAdminOrderFilter===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select><button onclick="addOrder()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Order</button></div></div>';
    var orders=(adminOrders||[]).slice().sort(function(a,b){return (Number(b.createdAtMs)||Number(b.id)||0)-(Number(a.createdAtMs)||Number(a.id)||0);});
    if(currentAdminOrderFilter&&currentAdminOrderFilter!=='All')orders=orders.filter(function(o){return S(o.status||'Pending')===currentAdminOrderFilter;});
    if(currentAdminSearchTerm){var q=L(currentAdminSearchTerm);orders=orders.filter(function(o){return L(o.customerName).includes(q)||L(o.email).includes(q)||S(o.phone).includes(q)||S(o.id).includes(q)||L(o.trxId).includes(q);});}
    if(!orders.length)return h+'<div class="bg-white p-10 rounded-2xl text-center font-bold text-gray-400">No Orders Found</div>';
    h+='<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    orders.forEach(function(o){var k=orderKey(o),wa=typeof formatWa==='function'?formatWa(o.phone):S(o.phone),items=(o.items||[]).map(function(i){return '<div class="bg-white border rounded p-2 mb-1 flex justify-between text-xs"><b>'+E(i.name||'Manual Item')+' <span class="text-gray-500">'+E(i.duration||'')+'</span> x'+(Number(i.qty)||1)+'</b><b class="text-primary">৳'+(Number(i.totalLinePrice)||0)+'</b></div>';}).join('')||'<div class="text-xs text-gray-400 bg-white border rounded p-2">Manual order / no item list</div>';var proof=proofOf(o),view=hasPhoto(o)?' <button onclick="viewScreenshot('+JS(k)+')" class="sg-view-shot-link" type="button">View Screenshot</button>':' <span class="text-red-500 font-bold">No Screenshot</span>';h+='<div class="bg-white p-4 rounded-2xl shadow-sm border flex flex-col"><div class="flex justify-between border-b pb-3 mb-3 gap-3"><b>Order #'+E(o.id||k)+'</b><span class="text-[10px] font-bold px-3 py-1 rounded-full '+(o.status==='Fake'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-700')+'">'+E(o.status||'Pending')+'</span></div><div class="text-xs bg-gray-50 p-3 rounded-xl border mb-3 grid gap-1"><div><b>Name:</b> '+E(o.customerName||'')+'</div><div><b>WhatsApp:</b> '+E(o.phone||'')+' <a href="https://wa.me/'+A(wa)+'" target="_blank" rel="noopener noreferrer" class="text-green-600 font-bold">Chat</a></div><div><b>Email:</b> '+E(o.email||'')+'</div><div class="pt-2 mt-2 border-t grid gap-1"><div><b>Payment Method:</b> '+E(o.paymentMethod||'N/A')+'</div><div><b>Transaction ID:</b> <span class="font-mono">'+E(o.trxId||'N/A')+'</span></div><div><b>Paid Amount:</b> '+(o.paidCurrency==='USD'?'$':'৳')+(Number(o.paidAmount)||Number(o.total)||0)+'</div><div><b>Payment Screenshot Link:</b> <span class="font-mono break-all">'+E(shortProofText(proof))+'</span>'+view+'</div></div></div><div class="bg-gray-50 p-3 rounded-xl mb-3 flex-1">'+items+'<div class="text-right font-black pt-2 border-t">Total: <span class="text-primary">৳'+(Number(o.total)||0)+'</span></div></div><div class="flex gap-2 mt-auto"><select class="border rounded-lg p-2 font-bold flex-1" onchange="changeOrderStatus('+JS(k)+',this.value)">'+['Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option value="'+s+'" '+((o.status||'Pending')===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select><button onclick="editOrder('+JS(k)+')" class="bg-blue-50 text-blue-600 p-2 rounded-lg px-4 border"><i class="fas fa-edit"></i></button><button onclick="deleteOrder('+JS(k)+')" class="bg-red-50 text-red-600 p-2 rounded-lg px-4 border"><i class="fas fa-trash"></i></button></div></div>';});
    return h+'</div>';
  };
  try{adminOrdersHTML=window.adminOrdersHTML;}catch(e){}
  window.changeOrderStatus=async function(key,status){var o=findOrder(key); if(!o)return fail('Order not found.'); o.status=status;o.updatedAtMs=Date.now();await saveOrderRemote(o);ok('Order status updated');if(typeof renderAdmin==='function')renderAdmin();};
  window.deleteOrder=async function(key){var o=findOrder(key); if(!o)return fail('Order not found.'); if(!confirm('Delete this order completely?'))return; adminOrders=(adminOrders||[]).filter(function(x){return x!==o;});safeLocal();await deleteOrderRemote(o);ok('Order deleted');if(typeof renderAdmin==='function')renderAdmin();};
  window.addOrder=function(){openAdminModal('Add Manual Order','<input id="mdl-order-name" placeholder="Customer Name" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-phone" placeholder="WhatsApp Number" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-email" placeholder="Email" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-total" type="number" placeholder="Total Amount" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-method" placeholder="Payment Method" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-trx" placeholder="Transaction ID" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-paid" type="number" placeholder="Paid Amount" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-order-proof" placeholder="Payment screenshot URL (optional)" class="w-full border p-2.5 rounded">',async function(){var now=Date.now(),total=Number(document.getElementById('mdl-order-total').value)||0,paid=Number(document.getElementById('mdl-order-paid').value)||total,o={id:now,createdAtMs:now,updatedAtMs:now,customerName:S(document.getElementById('mdl-order-name').value),phone:S(document.getElementById('mdl-order-phone').value),email:S(document.getElementById('mdl-order-email').value)||'N/A',total:total,paidAmount:paid,paidCurrency:'BDT',status:'Pending',date:new Date().toLocaleDateString(),paymentMethod:S(document.getElementById('mdl-order-method').value)||'Manual',trxId:S(document.getElementById('mdl-order-trx').value),screenshot:S(document.getElementById('mdl-order-proof').value),paymentProofUrl:S(document.getElementById('mdl-order-proof').value),items:[]}; if(!o.customerName||!o.phone)return fail('Customer name and phone are required.'); adminOrders=Array.isArray(adminOrders)?adminOrders:[]; adminOrders.unshift(o); await saveOrderRemote(o); closeAdminModal(); ok('Order added'); if(typeof renderAdmin==='function')renderAdmin();});};
  window.editOrder=function(key){var o=findOrder(key); if(!o)return fail('Order not found.'); openAdminModal('Edit Order','<input id="mdl-order-name" placeholder="Customer Name" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.customerName||'')+'"><input id="mdl-order-phone" placeholder="WhatsApp Number" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.phone||'')+'"><input id="mdl-order-email" placeholder="Email" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.email||'')+'"><input id="mdl-order-total" type="number" placeholder="Total Amount" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.total||0)+'"><select id="mdl-order-status" class="w-full border p-2.5 mb-3 rounded">'+['Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option value="'+s+'" '+((o.status||'Pending')===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select><input id="mdl-order-method" placeholder="Payment Method" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.paymentMethod||'')+'"><input id="mdl-order-trx" placeholder="Transaction ID" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.trxId||'')+'"><input id="mdl-order-paid" type="number" placeholder="Paid Amount" class="w-full border p-2.5 mb-3 rounded" value="'+A(o.paidAmount||o.total||0)+'"><input id="mdl-order-proof" placeholder="Payment screenshot URL" class="w-full border p-2.5 rounded" value="'+A(proofOf(o))+'">',async function(){Object.assign(o,{customerName:S(document.getElementById('mdl-order-name').value),phone:S(document.getElementById('mdl-order-phone').value),email:S(document.getElementById('mdl-order-email').value)||'N/A',total:Number(document.getElementById('mdl-order-total').value)||0,status:S(document.getElementById('mdl-order-status').value),paymentMethod:S(document.getElementById('mdl-order-method').value),trxId:S(document.getElementById('mdl-order-trx').value),paidAmount:Number(document.getElementById('mdl-order-paid').value)||0,paidCurrency:o.paidCurrency||'BDT',screenshot:S(document.getElementById('mdl-order-proof').value)||proofOf(o),paymentProofUrl:S(document.getElementById('mdl-order-proof').value)||proofOf(o),updatedAtMs:Date.now()}); await saveOrderRemote(o); closeAdminModal(); ok('Order updated'); if(typeof renderAdmin==='function')renderAdmin();});};
  try{changeOrderStatus=window.changeOrderStatus;deleteOrder=window.deleteOrder;addOrder=window.addOrder;editOrder=window.editOrder;}catch(e){}

  function pluginIcon(key,p){var s=(key+' '+S(p&&p.name)+' '+S(p&&p.link)).toLowerCase();if(s.includes('telegram')||s.includes('t.me'))return 'fab fa-telegram-plane';if(s.includes('whatsapp')||s.includes('wa.me'))return 'fab fa-whatsapp';if(s.includes('messenger')||s.includes('m.me'))return 'fab fa-facebook-messenger';if(s.includes('call')||s.includes('tel:'))return 'fas fa-phone-alt';return S(p&&p.icon)||'fas fa-link';}
  function pluginColor(key,p){var s=(key+' '+S(p&&p.name)+' '+S(p&&p.link)).toLowerCase();if(s.includes('telegram')||s.includes('t.me'))return '#229ED9';if(s.includes('whatsapp')||s.includes('wa.me'))return '#25D366';if(s.includes('messenger')||s.includes('m.me'))return '#0084FF';if(s.includes('call')||s.includes('tel:'))return '#14b8a6';return '#6b7280';}
  function finishPlugin(msg){safeLocal();try{if(typeof applyConfig==='function')applyConfig();}catch(e){} syncSiteNow('plugin_change'); ok(msg||'Plugin updated'); if(typeof renderAdminKeepV10==='function')renderAdminKeepV10(); else if(typeof renderAdmin==='function')renderAdmin();}
  window.pluginsHTML=function(){appConfig.plugins=appConfig.plugins||{};var entries=Object.entries(appConfig.plugins);var cards=entries.map(function(en){var k=en[0],p=en[1]||{},icon=pluginIcon(k,p),color=pluginColor(k,p);if(p.isEditing){return '<div class="admin-payment-card border-primary bg-purple-50"><input id="plug-name-v2-'+A(k)+'" value="'+A(p.name||'')+'" class="border p-2.5 rounded w-full mb-3"><input id="plug-link-v2-'+A(k)+'" value="'+A(p.link||'')+'" class="border p-2.5 rounded w-full mb-3"><input id="plug-icon-v2-'+A(k)+'" value="'+A(icon)+'" class="border p-2.5 rounded w-full mb-3"><button onclick="savePlugin('+JS(k)+')" class="bg-green-500 text-white px-5 py-2 rounded-lg font-bold w-full">Save</button></div>';}return '<div class="admin-payment-card"><div class="admin-payment-top"><div class="admin-payment-name flex items-center gap-2"><span class="sg-admin-plugin-icon" style="background:'+A(color)+'"><i class="'+A(icon)+'"></i></span><span class="truncate">'+E(p.name||k)+'</span></div><button onclick="togglePlugin('+JS(k)+')" class="admin-active-btn '+(p.active?'on':'off')+'">'+(p.active?'ACTIVE':'INACTIVE')+'</button></div><div class="admin-actions-text"><button onclick="editPlugin('+JS(k)+')" class="admin-text-btn edit">Edit</button><button onclick="deletePlugin('+JS(k)+')" class="admin-text-btn delete">Delete</button></div><div class="admin-payment-info">'+E(p.link||'')+'</div></div>';}).join('');return '<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4"><button onclick="addPlugin()" class="admin-add-btn"><i class="fas fa-plus"></i> Add Plugin</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">'+cards+'</div></div>';};
  window.addPlugin=function(){openAdminModal('Add Float Plugin','<input id="mdl-plug-name" placeholder="Plugin Name" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-plug-link" placeholder="Link / URL" class="w-full border p-2.5 mb-3 rounded"><input id="mdl-plug-icon" placeholder="Icon Class" class="w-full border p-2.5 rounded">',function(){var n=S(document.getElementById('mdl-plug-name').value),l=S(document.getElementById('mdl-plug-link').value),ic=S(document.getElementById('mdl-plug-icon').value)||'fas fa-link';if(!n||!l)return fail('Name and link are required.');var k=n.toLowerCase().replace(/[^a-z0-9]/g,'')||('plugin'+Date.now());appConfig.plugins=appConfig.plugins||{};appConfig.plugins[k]={name:n,link:l,icon:ic,color:'bg-gray-500',active:true,isEditing:false};closeAdminModal();finishPlugin('Plugin added');});};
  window.editPlugin=function(k){if(appConfig.plugins&&appConfig.plugins[k]){appConfig.plugins[k].isEditing=true;if(typeof renderAdminKeepV10==='function')renderAdminKeepV10();else if(typeof renderAdmin==='function')renderAdmin();}};
  window.savePlugin=function(k){var p=appConfig.plugins&&appConfig.plugins[k];if(!p)return;var n=document.getElementById('plug-name-v2-'+k),l=document.getElementById('plug-link-v2-'+k),ic=document.getElementById('plug-icon-v2-'+k);p.name=n?n.value:p.name;p.link=l?l.value:p.link;p.icon=ic&&ic.value?ic.value:pluginIcon(k,p);p.isEditing=false;finishPlugin('Plugin saved');};
  window.togglePlugin=function(k){var p=appConfig.plugins&&appConfig.plugins[k];if(!p)return;p.active=!p.active;p.isEditing=false;finishPlugin(p.active?'Plugin activated':'Plugin deactivated');};
  window.deletePlugin=function(k){if(!appConfig.plugins||!appConfig.plugins[k])return;if(!confirm('Delete this plugin?'))return;delete appConfig.plugins[k];finishPlugin('Plugin deleted');};
  try{pluginsHTML=window.pluginsHTML;addPlugin=window.addPlugin;editPlugin=window.editPlugin;savePlugin=window.savePlugin;togglePlugin=window.togglePlugin;deletePlugin=window.deletePlugin;}catch(e){}

  function imageFromMap(name){try{var hit=Object.keys(imgMap||{}).find(function(k){return S(name).indexOf(k)>-1;});return hit?imgMap[hit]:'';}catch(e){return '';}}
  function fixedImage(p){p=p||{};var img=S(p.imgUrl);if(!img||/placehold\.co|undefined|null|text=/i.test(img))img=imageFromMap(p.name)||GENERIC_IMAGE;return img;}
  function cleanProductImages(){var changed=false;(allProducts||[]).forEach(function(p){var img=fixedImage(p);if(p.imgUrl!==img){p.imgUrl=img;changed=true;}});if(changed){safeLocal();scheduleSync('product_images_cleaned',900);}return changed;}
  window.productCard=function(p){p=p||{};var prices=(p.variants||[]).map(function(v){return Number(v.price)||0;}).filter(Boolean),min=prices.length?Math.min.apply(null,prices):(Number(p.price)||0),max=prices.length?Math.max.apply(null,prices):(Number(p.price)||0),range=min===max?'৳'+min:'৳'+min+' - ৳'+max,disc=(Number(p.originalPrice)>Number(p.price))?'<div class="absolute top-2 right-2 bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full z-20">-'+Math.round((p.originalPrice-p.price)/p.originalPrice*100)+'%</div>':'',img=fixedImage(p);return '<div onclick="renderProduct('+Number(p.id)+')" class="reveal-card sg-product-card-v2 bg-white rounded-xl shadow border border-gray-100 overflow-hidden cursor-pointer flex flex-col relative hover:scale-[1.02] transition" data-product-id="'+A(p.id)+'">'+disc+'<div class="bg-gray-100 h-40 md:h-48 overflow-hidden border-b relative"><img src="'+A(img)+'" onerror="this.onerror=null;this.alt=\'\';this.src=\''+A(GENERIC_IMAGE)+'\'" class="w-full h-full object-cover" loading="lazy" alt=""></div><div class="p-3 md:p-4 flex flex-col flex-1"><h3 class="text-sm md:text-base font-bold text-gray-800 mb-2 leading-tight">'+E(p.name)+'</h3><p class="text-primary font-bold mt-auto text-[13px] md:text-lg">'+E(range)+'</p></div></div>';};
  try{productCard=window.productCard;}catch(e){}
  var prevUpdateProduct=typeof updateProduct==='function'?updateProduct:null;
  if(prevUpdateProduct){window.updateProduct=function(){try{if(viewProd)viewProd.imgUrl=fixedImage(viewProd);}catch(e){}var r=prevUpdateProduct.apply(this,arguments);setTimeout(function(){document.querySelectorAll('.product-photo-box img,.sg-product-card-v2 img,.reveal-card img').forEach(function(img){img.alt='';img.onerror=function(){this.onerror=null;this.alt='';this.src=GENERIC_IMAGE;};});},0);return r;};try{updateProduct=window.updateProduct;}catch(e){}}

  function installNativeLikeReload(){if(ptrInstalled)return;var sc=root();if(!sc)return;ptrInstalled=true;sc.style.overscrollBehaviorY='auto';sc.style.webkitOverflowScrolling='touch';var ind=document.createElement('div');ind.id='sg-normal-refresh-v2';ind.innerHTML='<span></span>';sc.appendChild(ind);var start=0,dist=0,pulling=false;sc.addEventListener('touchstart',function(e){if(!e.touches||e.touches.length!==1||sc.scrollTop>1)return;if(e.target&&e.target.closest('input,textarea,select,button,a,.modal,.file-box,.pay-card'))return;start=e.touches[0].clientY;dist=0;pulling=true;},{passive:true});sc.addEventListener('touchmove',function(e){if(!pulling||!e.touches)return;dist=Math.max(0,e.touches[0].clientY-start);if(dist>36){ind.classList.add('show');ind.style.transform='translateX(-50%) translateY('+Math.min(42,dist/3)+'px)';}},{passive:true});function done(){if(!pulling)return;pulling=false;if(dist>92){ind.classList.add('show','loading');setTimeout(function(){location.reload();},260);}else{ind.classList.remove('show','loading');ind.style.transform='translateX(-50%) translateY(-120%)';}}sc.addEventListener('touchend',done,{passive:true});sc.addEventListener('touchcancel',done,{passive:true});}
  function injectCss(){if(document.getElementById('sg-v2-repair-css'))return;var st=document.createElement('style');st.id='sg-v2-repair-css';st.textContent='html,body{overscroll-behavior-y:auto!important}#app-content{overscroll-behavior-y:auto!important;-webkit-overflow-scrolling:touch!important}#sg-native-refresh,#sg-v006-refresh,#sg-pull-refresh-v1,.sg-v31-loader,#sg-v31-loader{display:none!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important}#sg-normal-refresh-v2{position:absolute!important;top:7px!important;left:50%!important;width:32px!important;height:32px!important;border-radius:50%!important;background:#fff!important;box-shadow:0 4px 14px rgba(15,23,42,.12)!important;display:flex!important;align-items:center!important;justify-content:center!important;z-index:90!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;transform:translateX(-50%) translateY(-120%)!important;transition:transform .16s ease,opacity .16s ease!important}#sg-normal-refresh-v2.show{opacity:1!important;visibility:visible!important}#sg-normal-refresh-v2 span{width:17px!important;height:17px!important;border-radius:50%!important;border:2.5px solid #e5e7eb!important;border-top-color:#6b7280!important;display:block!important}#sg-normal-refresh-v2.loading span{animation:sgNormalRefreshV2 .7s linear infinite!important}@keyframes sgNormalRefreshV2{to{transform:rotate(360deg)}}.sg-view-shot-link{display:inline!important;background:none!important;border:0!important;color:#2563eb!important;font-weight:700!important;font-size:12px!important;padding:0!important;margin-left:4px!important;text-decoration:underline!important;line-height:1.2!important}.product-photo-box img{font-size:0!important;color:transparent!important}';document.head.appendChild(st);}
  function boot(){injectCss();var changed=cleanProductImages();installNativeLikeReload();if(changed){try{if(currentView==='home'&&typeof renderHome==='function')renderHome();else if(currentView==='shop'&&typeof renderShop==='function')renderShop();else if(currentView==='product'&&typeof updateProduct==='function')updateProduct();else if(currentView==='admin'&&typeof renderAdmin==='function')renderAdmin();}catch(e){}}setTimeout(function(){readyForAutoSync=true;},1200);}
  document.addEventListener('DOMContentLoaded',boot,true); if(document.readyState!=='loading')boot(); setTimeout(boot,800); setTimeout(boot,2200);
  window.sgV2RepairCheck=function(){return {version:VERSION,customOldRefresh:'disabled',refresh:'native-like reload, no popup/redirect',firebaseBridge:!!fb(),orders:(adminOrders||[]).length,customers:(appCustomers||[]).length,plugins:Object.keys((appConfig&&appConfig.plugins)||{}).length,productImages:'no name placeholder'};};
})();

/* ================= SubGalleryBD V3 TARGETED STABILITY PATCH =================
   Scope: only the requested fixes for product image rendering/Firebase initial load,
   layout-shift smoothing, mobile footer layout, pull-to-refresh indicator,
   user force-logout after admin delete, and required-form visual placeholders.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD_v3_targeted_update';
  var bootStartedAt=Date.now();
  var productGateTimer=null;
  var customerUnsubscribe=null;
  var ptrReady=false;
  var NEUTRAL_IMAGE='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><rect width="500" height="500" rx="38" fill="#f8fafc"/><path d="M112 348l82-94 61 67 45-52 88 79H112z" fill="#e2e8f0"/><circle cx="338" cy="169" r="38" fill="#cbd5e1"/><rect x="92" y="104" width="316" height="292" rx="28" fill="none" stroke="#cbd5e1" stroke-width="18"/></svg>');
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function A(v){return S(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function E(v){return S(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function appRoot(){return document.getElementById('app-content')||window.app||null;}
  function fb(){return window.SG_FIREBASE||null;}
  function knownImage(name){
    name=S(name);
    try{
      var maps=[];
      if(typeof PRODUCT_IMAGES_V6!=='undefined')maps.push(PRODUCT_IMAGES_V6);
      if(typeof imgMap!=='undefined')maps.push(imgMap);
      for(var m=0;m<maps.length;m++){
        var map=maps[m]||{};
        var keys=Object.keys(map);
        for(var i=0;i<keys.length;i++){
          var k=keys[i];
          if(name===k||name.indexOf(k)>-1||k.indexOf(name)>-1)return map[k];
        }
      }
    }catch(e){}
    return '';
  }
  function badImage(url){
    url=S(url);
    return !url||/placehold\.co|dummyimage|avatar|profile-default|fa-user|undefined|null|text=/i.test(url);
  }
  function productImage(p){
    p=p||{};
    var mapped=knownImage(p.name);
    var current=S(p.imgUrl||p.image||p.photo||p.thumbnail);
    if(mapped && badImage(current))return mapped;
    if(mapped && /human|avatar|profile|user-circle/i.test(current))return mapped;
    if(!badImage(current))return current;
    return mapped||NEUTRAL_IMAGE;
  }
  function cleanProductImageState(){
    var changed=false;
    try{
      (allProducts||[]).forEach(function(p){
        var img=productImage(p);
        if(p&&S(p.imgUrl)!==img){p.imgUrl=img;changed=true;}
      });
      if(changed){
        try{localStorage.setItem('userpanel_sg_products',JSON.stringify(allProducts||[]));}catch(e){}
      }
    }catch(e){}
    return changed;
  }
  function productDataReady(){return window.__sgV3ProductDataReady===true;}
  function markProductReady(source){
    window.__sgV3ProductDataReady=true;
    window.__sgV3ProductDataSource=source||'ready';
    cleanProductImageState();
    rerenderProductViews(false);
  }
  function loadingScreen(){
    var foot=(typeof footer==='function')?footer():'';
    return '<div class="sg-v3-loading min-h-full bg-white"><div class="sg-v3-hero-placeholder"></div><div class="sg-v3-loader-card"><div class="sg-v3-spinner"></div><div class="sg-v3-loader-title">Loading products...</div><div class="sg-v3-loader-text">Please wait while the latest Firebase data loads.</div></div></div>'+foot;
  }
  function rerenderProductViews(keepScroll){
    var sc=appRoot(), y=sc?sc.scrollTop:0, v=(typeof currentView!=='undefined'?currentView:'home');
    try{
      if(v==='home'&&typeof renderHome==='function')renderHome();
      else if(v==='shop'&&typeof renderShop==='function')renderShop();
      else if(v==='product'&&typeof updateProduct==='function')updateProduct();
      else if(v==='admin'&&typeof renderAdmin==='function')renderAdmin();
    }catch(e){console.warn('V3 rerender failed',e);}
    if(keepScroll)setTimeout(function(){try{appRoot().scrollTo(0,y||0);}catch(e){}},40);
  }
  async function loadFirebaseProductsInitial(){
    if(window.__sgV3InitialLoadStarted)return;
    window.__sgV3InitialLoadStarted=true;
    var bridge=fb();
    if(!bridge){return;}
    try{
      var statePromise=(typeof bridge.loadSiteState==='function')?bridge.loadSiteState().catch(function(){return null;}):Promise.resolve(null);
      var productPromise=(typeof bridge.loadProducts==='function')?bridge.loadProducts(1200).catch(function(){return [];}):Promise.resolve([]);
      var results=await Promise.all([statePromise,productPromise]);
      var state=results[0]||{}, prods=Array.isArray(results[1])?results[1]:[];
      if(state){
        if(Array.isArray(state.categories)&&state.categories.length)appCategories=state.categories.map(String);
        if(state.categoryData&&typeof state.categoryData==='object')categoryData=state.categoryData;
        if(Array.isArray(state.payments)&&state.payments.length)paymentGateways=state.payments;
        if(Array.isArray(state.sliders))appSliders=state.sliders;
        if(state.config&&typeof state.config==='object')appConfig=Object.assign({},appConfig,state.config,{plugins:Object.assign({},(appConfig&&appConfig.plugins)||{},(state.config.plugins)||{})});
        if(Array.isArray(state.products)&&state.products.length)prods=state.products;
      }
      if(Array.isArray(prods)&&prods.length){
        allProducts=prods.map(function(p){return Object.assign({},p,{imgUrl:productImage(p)});});
        try{if(typeof normalize==='function')normalize();}catch(e){}
        cleanProductImageState();
        try{if(typeof saveAll==='function')saveAll();}catch(e){}
      }
      markProductReady('firebase-initial-fetch');
    }catch(e){
      console.warn('V3 Firebase initial product load failed',e);
      markProductReady('firebase-error-local-cache');
    }
  }
  function startProductGate(){
    cleanProductImageState();
    clearTimeout(productGateTimer);
    productGateTimer=setTimeout(function(){
      if(!productDataReady()){
        cleanProductImageState();
        markProductReady('one-second-cache-fallback');
      }
    },1000);
    if(fb())loadFirebaseProductsInitial();
  }

  var oldProductCard=window.productCard||((typeof productCard==='function')?productCard:null);
  window.productCard=function(p){
    p=p||{};
    var prices=(p.variants||[]).map(function(v){return Number(v.price)||0;}).filter(Boolean);
    var min=prices.length?Math.min.apply(null,prices):(Number(p.price)||0);
    var max=prices.length?Math.max.apply(null,prices):(Number(p.price)||0);
    var range=min===max?'৳'+min:'৳'+min+' - ৳'+max;
    var disc=(Number(p.originalPrice)>Number(p.price))?'<div class="absolute top-2 right-2 bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full z-20">-'+Math.round((p.originalPrice-p.price)/p.originalPrice*100)+'%</div>':'';
    var img=productImage(p);
    return '<div onclick="renderProduct('+Number(p.id)+')" class="reveal-card sg-product-card-v3 bg-white rounded-xl shadow border border-gray-100 overflow-hidden cursor-pointer flex flex-col relative" data-product-id="'+A(p.id)+'">'+disc+'<div class="sg-v3-product-imgbox bg-gray-100 h-40 md:h-48 overflow-hidden border-b relative"><img src="'+A(img)+'" onerror="this.onerror=null;this.alt=\'\';this.src=\''+A(NEUTRAL_IMAGE)+'\'" class="w-full h-full object-cover" loading="lazy" decoding="async" alt=""></div><div class="p-3 md:p-4 flex flex-col flex-1"><h3 class="text-sm md:text-base font-bold text-gray-800 mb-2 leading-tight">'+E(p.name)+'</h3><p class="text-primary font-bold mt-auto text-[13px] md:text-lg">'+E(range)+'</p></div></div>';
  };
  try{productCard=window.productCard;}catch(e){}

  var oldUpdateProduct=window.updateProduct||((typeof updateProduct==='function')?updateProduct:null);
  if(oldUpdateProduct){
    window.updateProduct=function(){
      try{if(typeof viewProd!=='undefined'&&viewProd)viewProd.imgUrl=productImage(viewProd);}catch(e){}
      var out=oldUpdateProduct.apply(this,arguments);
      setTimeout(function(){
        try{
          document.querySelectorAll('.product-photo-box img,.reveal-card img,.sg-product-card-v3 img').forEach(function(img){
            img.alt='';
            if(badImage(img.getAttribute('src')))img.src=NEUTRAL_IMAGE;
            img.onerror=function(){this.onerror=null;this.alt='';this.src=NEUTRAL_IMAGE;};
          });
        }catch(e){}
      },0);
      return out;
    };
    try{updateProduct=window.updateProduct;}catch(e){}
  }

  var oldRenderHome=window.renderHome||((typeof renderHome==='function')?renderHome:null);
  if(oldRenderHome){
    window.renderHome=function(){
      if(!productDataReady()){
        if(typeof setApp==='function')setApp(loadingScreen());
        else if(appRoot())appRoot().innerHTML=loadingScreen();
        return;
      }
      cleanProductImageState();
      return oldRenderHome.apply(this,arguments);
    };
    try{renderHome=window.renderHome;}catch(e){}
  }
  var oldRenderShop=window.renderShop||((typeof renderShop==='function')?renderShop:null);
  if(oldRenderShop){
    window.renderShop=function(){
      if(!productDataReady()){
        if(typeof setApp==='function')setApp(loadingScreen());
        else if(appRoot())appRoot().innerHTML=loadingScreen();
        return;
      }
      cleanProductImageState();
      return oldRenderShop.apply(this,arguments);
    };
    try{renderShop=window.renderShop;}catch(e){}
  }

  function injectCss(){
    if(document.getElementById('sg-v3-targeted-css'))return;
    var css=`
      #app-content{scroll-behavior:auto!important;}
      .page-zoom,.reveal-card{animation:none!important;}
      .reveal-card{opacity:1!important;transform:none!important;}
      .sg-product-card-v3{contain:layout paint!important;transition:box-shadow .16s ease!important;}
      .sg-v3-product-imgbox{aspect-ratio:1/1!important;min-height:10rem!important;}
      .sg-v3-product-imgbox img,.product-photo-box img{font-size:0!important;color:transparent!important;background:#f8fafc!important;}
      .sg-v3-loading{min-height:calc(100vh - 130px)!important;}
      .sg-v3-hero-placeholder{height:10rem;background:linear-gradient(90deg,#f1f5f9,#f8fafc,#f1f5f9);border-bottom:1px solid #eef2f7;}
      @media(min-width:768px){.sg-v3-hero-placeholder{height:420px;}}
      .sg-v3-loader-card{max-width:360px;margin:3rem auto;padding:1.25rem;text-align:center;color:#64748b;}
      .sg-v3-spinner{width:30px;height:30px;border-radius:999px;border:3px solid #e5e7eb;border-top-color:var(--primary,#9b2cfa);margin:0 auto .8rem;animation:sgV3Spin .75s linear infinite;}
      .sg-v3-loader-title{font-weight:900;color:#334155;margin-bottom:.25rem;}
      .sg-v3-loader-text{font-size:.8rem;}
      @keyframes sgV3Spin{to{transform:rotate(360deg)}}
      #sg-pull-refresh-v1,#sg-normal-refresh-v2,#sg-native-refresh,#sg-v006-refresh,.sg-pull-refresh{display:none!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;}
      #sg-v3-refresh-indicator{position:absolute;top:8px;left:50%;width:34px;height:34px;border-radius:999px;background:#fff;box-shadow:0 8px 22px rgba(15,23,42,.14);z-index:120;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;pointer-events:none;transform:translateX(-50%) translateY(-130%);transition:transform .16s ease,opacity .16s ease,visibility .16s ease;}
      #sg-v3-refresh-indicator.show{opacity:1;visibility:visible;}
      #sg-v3-refresh-indicator span{width:18px;height:18px;border-radius:999px;border:2.5px solid #e5e7eb;border-top-color:var(--primary,#9b2cfa);display:block;}
      #sg-v3-refresh-indicator.loading span{animation:sgV3Spin .7s linear infinite;}
      @media(max-width:767px){
        .footer-v007-section h3,.footer-v005-section-title,.footer-v003-section h3,.footer-v002-section h3,.footer-cat-title,.footer-v13-main h3,.footer-v10 h3{display:none!important;}
        .footer-v007-wrap,.footer-v005-wrap,.footer-v003-wrap,.footer-v002-wrap,.footer-v10,.footer-v13-wrap{text-align:left!important;}
        .footer-v007-grid,.footer-v005-grid,.footer-v003-wrap,.footer-v002-wrap,.footer-v13-main,.footer-v13-links-mobile{display:grid!important;grid-template-columns:1fr!important;gap:.55rem!important;align-items:start!important;}
        .footer-v007-contact-section,.footer-v007-link-section,.footer-v007-cat-section,.footer-v005-contact-section,.footer-v005-link-section,.footer-v005-cat-section{grid-column:1!important;grid-row:auto!important;text-align:left!important;align-items:flex-start!important;}
        .footer-v007-links,.footer-v007-cats,.footer-v005-links,.footer-v005-cats,.footer-policy-links,.footer-cat-grid{display:flex!important;flex-direction:column!important;align-items:flex-start!important;text-align:left!important;gap:.22rem!important;}
        .footer-v007-links button,.footer-v007-cats button,.footer-v005-links button,.footer-v005-cats button,.footer-policy-links button,.footer-cat-btn{display:block!important;width:100%!important;text-align:left!important;margin:0!important;padding:.08rem 0!important;line-height:1.35!important;}
        .footer-v007-link-section button,.footer-v007-cat-section button{margin-left:0!important;margin-right:0!important;text-align:left!important;}
        .footer-v007-contact,.footer-contact-line,.footer-v10-desc,.footer-v13-trust{text-align:left!important;justify-content:flex-start!important;}
      }
    `;
    var st=document.createElement('style');st.id='sg-v3-targeted-css';st.textContent=css;document.head.appendChild(st);
  }

  function installPullRefresh(){
    var sc=appRoot(); if(!sc||ptrReady)return; ptrReady=true;
    sc.style.overscrollBehaviorY='auto';
    sc.style.webkitOverflowScrolling='touch';
    var ind=document.getElementById('sg-v3-refresh-indicator');
    if(!ind){ind=document.createElement('div');ind.id='sg-v3-refresh-indicator';ind.innerHTML='<span></span>';sc.appendChild(ind);}
    var start=0,dist=0,pulling=false,active=false;
    function interactive(t){return !!(t&&t.closest&&t.closest('input,textarea,select,button,a,.modal,.pay-card,.file-box,#sidebar'))}
    sc.addEventListener('touchstart',function(e){
      if(!e.touches||e.touches.length!==1||sc.scrollTop>1||interactive(e.target)){pulling=false;return;}
      start=e.touches[0].clientY;dist=0;pulling=true;active=true;e.stopImmediatePropagation();
    },{capture:true,passive:true});
    sc.addEventListener('touchmove',function(e){
      if(!pulling||!e.touches)return;
      dist=Math.max(0,e.touches[0].clientY-start);
      if(dist>24){ind.classList.add('show');ind.style.transform='translateX(-50%) translateY('+Math.min(44,dist/2.7)+'px)';}
      if(active)e.stopImmediatePropagation();
    },{capture:true,passive:true});
    function end(e){
      if(!pulling)return;pulling=false;active=false;
      if(e&&e.stopImmediatePropagation)e.stopImmediatePropagation();
      if(dist>82){ind.classList.add('show','loading');setTimeout(function(){location.reload();},260);}
      else{ind.classList.remove('show','loading');ind.style.transform='translateX(-50%) translateY(-130%)';}
    }
    sc.addEventListener('touchend',end,{capture:true,passive:true});
    sc.addEventListener('touchcancel',end,{capture:true,passive:true});
  }

  function sameCustomer(a,b){
    if(!a||!b)return false;
    var av=[a.firebaseDocId,a.uid,a.id,a.email,a.phone].map(L).filter(Boolean);
    var bv=[b.firebaseDocId,b.uid,b.id,b.email,b.phone].map(L).filter(Boolean);
    return av.some(function(x){return bv.indexOf(x)>-1;});
  }
  function forceLogoutDeletedUser(){
    try{
      if(typeof isAdminLoggedIn!=='undefined'&&isAdminLoggedIn)return;
      var oldName=(currentUser&&currentUser.name)||'Your account';
      try{localStorage.clear();}catch(e){}
      try{sessionStorage.clear();}catch(e){}
      try{currentUser=null;isLoggedIn=false;cart=[];checkoutDraft={};}catch(e){}
      if(typeof notify==='function')notify(oldName+' was removed by admin. You have been logged out.','error');
      else if(typeof toast==='function')toast('Account removed by admin. Logged out.');
      if(typeof navigate==='function')navigate('auth');
      else if(appRoot())appRoot().innerHTML='<div class="p-8 text-center bg-white min-h-full"><h2 class="font-black text-xl text-gray-800">Account removed</h2><p class="text-sm text-gray-500 mt-2">Please contact support.</p></div>';
    }catch(e){location.reload();}
  }
  function watchDeletedUserSession(){
    if(customerUnsubscribe||!fb()||typeof fb().subscribeCustomers!=='function')return;
    try{
      customerUnsubscribe=fb().subscribeCustomers(function(list){
        try{
          if(typeof isLoggedIn==='undefined'||!isLoggedIn||!currentUser)return;
          if(typeof isAdminLoggedIn!=='undefined'&&isAdminLoggedIn)return;
          if(!Array.isArray(list))return;
          var exists=list.some(function(c){return sameCustomer(c,currentUser);});
          if(!exists)forceLogoutDeletedUser();
        }catch(e){console.warn('V3 user session watcher failed',e);}
      });
    }catch(e){console.warn('V3 customer session watcher failed',e);}
  }

  function fixFormPlaceholders(){
    var map={
      'checkout-name':'Enter Name','checkout-phone':'Enter Whatsapp Number','checkout-email':'Enter Email',
      'reg-name':'Enter Name','reg-phone':'Enter Whatsapp Number','reg-email':'Enter Email'
    };
    Object.keys(map).forEach(function(id){var el=document.getElementById(id);if(el){el.placeholder=map[id];if(/name|phone|email/.test(id))el.required=true;}});
    try{
      document.querySelectorAll('label,span,small,em').forEach(function(el){
        if(/^\s*required\s*$/i.test(el.textContent||''))el.style.display='none';
      });
    }catch(e){}
  }
  var oldRenderCartV3=window.renderCart||((typeof renderCart==='function')?renderCart:null);
  if(oldRenderCartV3){window.renderCart=function(){var r=oldRenderCartV3.apply(this,arguments);setTimeout(fixFormPlaceholders,0);return r;};try{renderCart=window.renderCart;}catch(e){}}
  var oldRenderAuthV3=window.renderAuth||((typeof renderAuth==='function')?renderAuth:null);
  if(oldRenderAuthV3){window.renderAuth=function(){var r=oldRenderAuthV3.apply(this,arguments);setTimeout(fixFormPlaceholders,0);return r;};try{renderAuth=window.renderAuth;}catch(e){}}
  var oldSetAppV3=window.setApp||((typeof setApp==='function')?setApp:null);
  if(oldSetAppV3&&!window.__sgV3SetAppWrapped){
    window.__sgV3SetAppWrapped=true;
    window.setApp=function(){var r=oldSetAppV3.apply(this,arguments);setTimeout(fixFormPlaceholders,0);return r;};
    try{setApp=window.setApp;}catch(e){}
  }

  function boot(){
    injectCss();
    startProductGate();
    installPullRefresh();
    watchDeletedUserSession();
    fixFormPlaceholders();
  }
  window.addEventListener('sg-firebase-ready',function(){loadFirebaseProductsInitial();watchDeletedUserSession();});
  document.addEventListener('DOMContentLoaded',boot,true);
  if(document.readyState!=='loading')boot();
  setTimeout(boot,500);setTimeout(boot,1200);
  window.sgV3TargetedCheck=function(){return {version:VERSION,productGate:window.__sgV3ProductDataReady===true,productSource:window.__sgV3ProductDataSource||'waiting',neutralFallback:'no human icon / no product-name placeholder',mobileFooter:'titles hidden and left aligned on mobile only',pullRefresh:'v3 spinner + normal reload',deletedUserWatcher:!!customerUnsubscribe,formPlaceholders:'Enter Name / Enter Whatsapp Number / Enter Email'};};
})();

/* ================= SubGalleryBD V5 EXACT REDO PATCH =================
   Base: SubGalleryBD_v3. Scope: user's final fixes only.
   Fixes: mobile footer category placement, product image mapping, product scroll jerk,
   order-success support hiding, mobile In Stock placement, admin payment screenshot text,
   and catalog/category ordering with localStorage + Firebase sync.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD_v5_exact_redo';
  var desiredCatalog=[
    ['Streaming Service',['YouTube Premium','Netflix Premium','Prime Video','HBO Max Premium','SonyLIV Premium','Disney+ Premium','JioHotstar Premium','ZEE5 Premium','Hoichoi Premium','Chorki Premium','Bongo Premium','Crunchyroll Premium','Hulu Premium','Ullu Premium','Apple TV+','AMC+']],
    ['AI ProductivityTools',['ChatGPT Plus','Gemini Pro','Perplexity Pro','Super Grok Ai','LinkedIn Premium','Zoom Pro','Grammarly Premium','QuillBot Premium','Telegram Premium','Truecaller Premium']],
    ['Cloud Storage',['Google One','Apple One','iCloud Storage']],
    ['Software & PC Key',['Microsoft 365','Microsoft Office','Activation Product Key','IDM Lifetime License']],
    ['Editing Tools',['Adobe Creative Cloud','Acrobat Reader','Lightroom Pro','PhotoRoom Pro','Photoshop Pro','CamScanner Pro','Canva Pro','CapCut Pro','Picsart Pro','Remini Pro']],
    ['Music service',['YouTube Music','Spotify Premium','Apple Music','Amazon Music','TIDAL Music','Deezer Premium']],
    ['VPN Services',['ExpressVPN','Nord VPN','Surfshark VPN','Proton VPN','CyberGhost VPN','IPVanish VPN','PureVPN','Panda VPN','Hotspot Shield']]
  ];
  var canonicalAliases={
    'amazon prime video':'Prime Video','prime video':'Prime Video','amazon prime':'Prime Video',
    'hbo max premium':'HBO Max Premium','hbo max':'HBO Max Premium',
    'sonyliv premium':'SonyLIV Premium','sony liv premium':'SonyLIV Premium','sonyliv':'SonyLIV Premium',
    'disney+ premium':'Disney+ Premium','disney plus premium':'Disney+ Premium','disney+':'Disney+ Premium',
    'jiohotstar premium':'JioHotstar Premium','jio hotstar premium':'JioHotstar Premium','jiohotstar':'JioHotstar Premium','hotstar':'JioHotstar Premium',
    'zee5 premium':'ZEE5 Premium','zee5':'ZEE5 Premium',
    'hoichoi premium':'Hoichoi Premium','chorki premium':'Chorki Premium','bongo premium':'Bongo Premium','crunchyroll premium':'Crunchyroll Premium',
    'hulu premium':'Hulu Premium','ullu premium':'Ullu Premium','apple tv+':'Apple TV+','apple tv plus':'Apple TV+','amc+':'AMC+',
    'perplexity premium':'Perplexity Pro','perplexity pro':'Perplexity Pro',
    'super grok ai':'Super Grok Ai','super grok':'Super Grok Ai','grok ai':'Super Grok Ai',
    'google one storage':'Google One','google one':'Google One',
    'microsoft 365 (personal / family)':'Microsoft 365','microsoft 365 personal family':'Microsoft 365','microsoft 365':'Microsoft 365',
    'microsoft office (2021 / 2024)':'Microsoft Office','microsoft office':'Microsoft Office',
    'windows activation (windows 10 / 11 pro)':'Activation Product Key','windows activation':'Activation Product Key','activation product key':'Activation Product Key',
    'camscanner premium':'CamScanner Pro','camscanner pro':'CamScanner Pro','cam scanner pro':'CamScanner Pro',
    'youtube music premium':'YouTube Music','youtube music':'YouTube Music',
    'tidal':'TIDAL Music','tidal music':'TIDAL Music',
    'nordvpn premium':'Nord VPN','nordvpn':'Nord VPN','nord vpn':'Nord VPN',
    'hotspot shield premium':'Hotspot Shield','hotspot shield':'Hotspot Shield'
  };
  var imageAliasSource={
    'Prime Video':'Amazon Prime Video','Perplexity Pro':'Perplexity Premium','Super Grok Ai':'Super Grok AI',
    'Google One':'Google One Storage','Activation Product Key':'Windows Activation','CamScanner Pro':'Camscanner Premium',
    'YouTube Music':'YouTube Music Premium','TIDAL Music':'TIDAL','Nord VPN':'NordVPN Premium','Hotspot Shield':'Hotspot Shield Premium'
  };
  var inlineImages={
    'YouTube Premium':'https://i.postimg.cc/W4GbrfLf/Picsart-26-04-21-20-33-57-439-(1).jpg',
    'Netflix Premium':'https://i.postimg.cc/VNqLMHQh/Picsart-26-04-21-20-36-39-383.jpg',
    'Prime Video':'https://i.postimg.cc/YS6qgyKD/Picsart-26-04-21-20-38-58-893.jpg',
    'HBO Max Premium':'https://i.postimg.cc/JnR7QcMF/Picsart-26-04-21-20-57-09-465.jpg',
    'SonyLIV Premium':'https://i.postimg.cc/XJnNgc4m/Picsart-26-04-30-14-07-03-389.jpg',
    'Disney+ Premium':'https://i.postimg.cc/Zq8K3DtM/Picsart-26-04-21-20-41-42-329.jpg',
    'JioHotstar Premium':'https://i.postimg.cc/mDTZSNB5/Picsart-26-04-21-21-06-58-759.jpg',
    'ZEE5 Premium':'https://i.postimg.cc/d02tdSPb/Picsart-26-04-21-20-51-40-525.jpg',
    'Hoichoi Premium':'https://i.postimg.cc/vBG8vLGF/Picsart-26-04-21-21-16-30-157.jpg',
    'Chorki Premium':'https://i.postimg.cc/Kzmc5rm2/Picsart-26-04-21-21-23-14-120.jpg',
    'Bongo Premium':'https://i.postimg.cc/TwT2cqTP/Picsart-26-04-21-21-25-25-608.jpg',
    'Crunchyroll Premium':'https://i.postimg.cc/63B6hLBs/Picsart-26-04-21-21-11-13-024.jpg',
    'Hulu Premium':'https://i.postimg.cc/QMQx5nZL/Picsart-26-04-21-21-02-23-535.jpg',
    'Ullu Premium':'https://i.postimg.cc/hjK40bck/Picsart-26-04-21-21-09-14-151.jpg',
    'Apple TV+':'https://i.postimg.cc/C1wM4HwV/Picsart-26-04-21-21-13-46-483.jpg',
    'AMC+':'https://i.postimg.cc/85TkbBTG/Picsart-26-04-21-23-41-46-032.jpg',
    'ChatGPT Plus':'https://i.postimg.cc/xC9jPy9J/Picsart-26-04-21-23-46-52-391.jpg',
    'Gemini Pro':'https://i.postimg.cc/3R98f4wx/Picsart-26-04-21-23-48-46-380.jpg',
    'Perplexity Pro':'https://i.postimg.cc/j5vx3wj2/Picsart-26-04-21-23-51-04-746.jpg',
    'Super Grok Ai':'https://i.postimg.cc/bJLyVDvv/Picsart-26-04-21-23-50-33-980.jpg',
    'Grammarly Premium':'https://i.postimg.cc/26CjxFCW/Picsart-26-04-22-00-03-14-511.jpg',
    'LinkedIn Premium':'https://i.postimg.cc/B6NS7LvK/Picsart-26-04-22-00-09-49-694.jpg',
    'Zoom Pro':'https://i.postimg.cc/cHTxkgJ3/Picsart-26-04-22-00-10-31-424.jpg',
    'QuillBot Premium':'https://i.postimg.cc/nzTFSjLB/Picsart-26-04-22-00-07-59-087.jpg',
    'Telegram Premium':'https://i.postimg.cc/rmgVZ0p1/Picsart-26-04-22-00-11-30-118.jpg',
    'Truecaller Premium':'https://i.postimg.cc/JnKrYDhT/Picsart-26-04-22-00-12-52-560.jpg',
    'Google One':'https://i.postimg.cc/yxbVBMcq/Picsart-26-04-22-00-28-54-225.jpg',
    'Apple One':'https://i.postimg.cc/cCHspxg1/Picsart-26-04-22-00-28-20-739.jpg',
    'iCloud Storage':'https://i.postimg.cc/D0Z29vJ3/Picsart-26-04-22-00-27-42-208.jpg',
    'Microsoft 365':'https://i.postimg.cc/jjH3byPq/Picsart-26-04-25-11-23-37-871.jpg',
    'Microsoft Office':'https://i.postimg.cc/xdvp2LM0/Picsart-26-04-25-11-26-28-254.jpg',
    'Activation Product Key':'https://i.postimg.cc/25Q9Dnh8/Picsart-26-04-25-11-13-46-024.jpg',
    'IDM Lifetime License':'https://i.postimg.cc/QMQY3c18/Picsart-26-04-25-10-29-09-023.jpg',
    'Adobe Creative Cloud':'https://i.postimg.cc/qqRkPJtj/Picsart-26-04-22-00-13-31-297.jpg',
    'Acrobat Reader':'https://i.postimg.cc/9M1mgRf8/Picsart-26-04-22-00-14-51-033.jpg',
    'Lightroom Pro':'https://i.postimg.cc/3R98f4wn/Picsart-26-04-22-00-15-59-808.jpg',
    'PhotoRoom Pro':'https://i.postimg.cc/FzR9Mrfx/Picsart-26-04-22-00-21-36-416.jpg',
    'Photoshop Pro':'https://i.postimg.cc/4ydJDfKP/Picsart-26-04-22-00-17-41-190.jpg',
    'CamScanner Pro':'https://i.postimg.cc/Vkd237YD/Picsart-26-04-29-20-05-29-533.jpg',
    'Canva Pro':'https://i.postimg.cc/gjJYCzwC/Picsart-26-04-22-00-26-14-436.jpg',
    'CapCut Pro':'https://i.postimg.cc/8c512pJQ/Picsart-26-04-22-00-26-46-499.jpg',
    'Picsart Pro':'https://i.postimg.cc/tTDqvZgM/Picsart-26-04-22-00-22-20-754.jpg',
    'Remini Pro':'https://i.postimg.cc/d31qbs7W/Picsart-26-04-22-00-25-17-348.jpg',
    'YouTube Music':'https://i.postimg.cc/xC9jPy9f/Picsart-26-04-21-23-42-33-954.jpg',
    'Spotify Premium':'https://i.postimg.cc/bJqYRHqJ/Picsart-26-04-21-23-43-11-353.jpg',
    'Apple Music':'https://i.postimg.cc/50f9mqfy/Picsart-26-04-21-23-43-56-575.jpg',
    'Amazon Music':'https://i.postimg.cc/bJqYRHqZ/Picsart-26-04-21-23-44-52-262.jpg',
    'TIDAL Music':'https://i.postimg.cc/7LPwG1D0/file-000000003d0472099db8c036997b564c.png',
    'Deezer Premium':'https://i.postimg.cc/LXm4VBmn/Picsart-26-04-21-23-45-29-908.jpg',
    'ExpressVPN':'https://i.postimg.cc/sf4zcZLj/Picsart-26-04-22-13-14-00-544.webp',
    'Nord VPN':'https://i.postimg.cc/D0M2F9Lk/Picsart-26-04-22-13-10-40-334.jpg',
    'Surfshark VPN':'https://i.postimg.cc/MZmwDjLW/Picsart-26-04-22-13-14-41-221.webp',
    'Proton VPN':'https://i.postimg.cc/5yRx1hLt/Picsart-26-04-22-13-18-28-326.webp',
    'CyberGhost VPN':'https://i.postimg.cc/C5QFY3kB/Picsart-26-04-22-13-15-54-816.jpg',
    'IPVanish VPN':'https://i.postimg.cc/C5QFY3kp/Picsart-26-04-22-13-15-20-268.jpg',
    'PureVPN':'https://i.postimg.cc/SRvyqBCY/Picsart-26-04-22-13-17-59-608.webp',
    'Panda VPN':'https://i.postimg.cc/90nWV6ZQ/Picsart-26-04-22-13-17-25-294.jpg',
    'Hotspot Shield':'https://i.postimg.cc/D0M2F9L7/Picsart-26-04-22-13-16-50-030.jpg'
  };
  var neutralImage='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><rect width="500" height="500" rx="40" fill="#f8fafc"/><path d="M110 355l92-102 62 69 48-56 78 89H110z" fill="#e2e8f0"/><circle cx="348" cy="170" r="36" fill="#cbd5e1"/><rect x="90" y="102" width="320" height="296" rx="30" fill="none" stroke="#cbd5e1" stroke-width="18"/></svg>');
  var syncTimer=null, booted=false;
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function esc5(v){return S(v).replace(/[&<>'"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m];});}
  function js5(v){return JSON.stringify(S(v));}
  function norm(v){return L(v).replace(/&/g,'and').replace(/\+/g,' plus ').replace(/[()\/|._-]+/g,' ').replace(/\s+/g,' ').trim();}
  var catOrder={}, prodOrder={}, prodCat={};
  desiredCatalog.forEach(function(pair,ci){catOrder[pair[0]]=ci;pair[1].forEach(function(n,pi){prodOrder[n]=ci*100+pi;prodCat[n]=pair[0];canonicalAliases[norm(n)]=n;});});
  function canonicalName(name){
    var n=norm(name); if(canonicalAliases[n])return canonicalAliases[n];
    var keys=Object.keys(canonicalAliases); for(var i=0;i<keys.length;i++){if(n.indexOf(keys[i])>-1||keys[i].indexOf(n)>-1)return canonicalAliases[keys[i]];}
    var names=Object.keys(prodCat); for(var j=0;j<names.length;j++){var nn=norm(names[j]); if(n===nn||n.indexOf(nn)>-1||nn.indexOf(n)>-1)return names[j];}
    return S(name);
  }
  function imageFromAnyMap(name){
    var can=canonicalName(name), source=imageAliasSource[can]||can;
    if(inlineImages[can])return inlineImages[can];
    try{ if(typeof PRODUCT_IMAGES_V6!=='undefined'){ if(PRODUCT_IMAGES_V6[source])return PRODUCT_IMAGES_V6[source]; if(PRODUCT_IMAGES_V6[can])return PRODUCT_IMAGES_V6[can]; var ks=Object.keys(PRODUCT_IMAGES_V6); for(var i=0;i<ks.length;i++){var k=ks[i]; if(norm(k)===norm(source)||norm(k)===norm(can)||norm(source).indexOf(norm(k))>-1||norm(k).indexOf(norm(source))>-1)return PRODUCT_IMAGES_V6[k];} } }catch(e){}
    try{ if(typeof imgMap!=='undefined'){ var imk=Object.keys(imgMap); for(var j=0;j<imk.length;j++){var kk=imk[j]; if(norm(kk)===norm(source)||norm(kk)===norm(can)||norm(can).indexOf(norm(kk))>-1)return imgMap[kk];} } }catch(e){}
    return '';
  }
  function badImg(url){url=S(url);return !url||/placehold\.co|dummyimage|avatar|user-circle|profile-default|human|undefined|null|text=/i.test(url)||(/^data:image\/svg/i.test(url)&&url.indexOf('Picsart')<0);}
  function fixedImg(p){var mapped=imageFromAnyMap(p&&p.name); if(mapped)return mapped; var u=S(p&&(p.imgUrl||p.image||p.photo||p.thumbnail)); return badImg(u)?neutralImage:u;}
  function findProductByKey(key){key=S(key);return (allProducts||[]).find(function(p){return S(p.id)===key||S(p.firebaseDocId)===key||S(p.name)===key||S(p.slug)===key;});}
  function localPersistOnly(){try{localStorage.setItem('userpanel_sg_products',JSON.stringify(allProducts||[]));localStorage.setItem('userpanel_sg_categories',JSON.stringify(appCategories||[]));localStorage.setItem('userpanel_sg_categoryData',JSON.stringify(categoryData||{}));localStorage.setItem('userpanel_sg_config',JSON.stringify(appConfig||{}));}catch(e){}}
  function syncCatalogNow(reason){
    localPersistOnly();
    var b=window.SG_FIREBASE; if(!b)return Promise.resolve(false);
    return Promise.resolve().then(function(){
      if(typeof b.saveSiteState==='function')return b.saveSiteState({products:allProducts||[],categories:appCategories||[],categoryData:categoryData||{},payments:paymentGateways||[],sliders:appSliders||[],config:appConfig||{},idCounter:idCounter||Date.now(),schemaVersion:VERSION,updatedFrom:reason||'v5'});
    }).then(function(){
      if(typeof b.saveProduct==='function')return Promise.all((allProducts||[]).slice(0,1200).map(function(p){return b.saveProduct(p).catch(function(){});}));
    }).catch(function(e){try{console.warn('V5 Firebase catalog sync failed',e);}catch(x){} return false;});
  }
  function scheduleSync(reason, delay){clearTimeout(syncTimer);syncTimer=setTimeout(function(){syncCatalogNow(reason);},delay==null?700:delay);}
  function applyCatalogOrder(reason, sync){
    var changed=false, desiredCats=desiredCatalog.map(function(p){return p[0];});
    var manualLocked=false; try{manualLocked=localStorage.getItem('userpanel_sg_v5_manual_ordered')==='1';}catch(e){}
    appCategories=Array.isArray(appCategories)?appCategories:[];
    if(!manualLocked){
      var extras=appCategories.filter(function(c){return desiredCats.indexOf(c)<0&&desiredCats.indexOf(canonicalName(c))<0;});
      if(JSON.stringify(appCategories)!==JSON.stringify(desiredCats.concat(extras))){appCategories=desiredCats.concat(extras);changed=true;}
    }
    categoryData=categoryData||{};appCategories.forEach(function(c,i){categoryData[c]=Object.assign({},categoryData[c]||{},{name:c,sortOrder:i,order:i});});
    (allProducts||[]).forEach(function(p,idx){
      if(!p)return; var old=S(p.name), can=canonicalName(old), known=!!prodCat[can];
      if(known){ if(p.name!==can){p.name=can;changed=true;} if(!manualLocked&&p.cat!==prodCat[can]){p.cat=prodCat[can];changed=true;} if(!manualLocked){var so=prodOrder[can]; if(Number(p.sortOrder)!==so||Number(p.order)!==so){p.sortOrder=so;p.order=so;changed=true;}} }
      else { if(!Number.isFinite(Number(p.sortOrder))){p.sortOrder=99900+idx;p.order=p.sortOrder;changed=true;} }
      var img=fixedImg(p); if(img&&S(p.imgUrl)!==img){p.imgUrl=img;changed=true;}
    });
    if(!manualLocked){
      allProducts=(allProducts||[]).sort(function(a,b){
        var ca=catOrder[a.cat]; if(ca==null)ca=999; var cb=catOrder[b.cat]; if(cb==null)cb=999;
        if(ca!==cb)return ca-cb; var oa=Number(a.sortOrder); if(!Number.isFinite(oa))oa=99999; var ob=Number(b.sortOrder); if(!Number.isFinite(ob))ob=99999; if(oa!==ob)return oa-ob; return S(a.name).localeCompare(S(b.name));
      });
    }
    if(changed){localPersistOnly(); if(sync!==false)scheduleSync(reason||'catalog-order',900);}
    return changed;
  }
  function injectCss(){
    if(document.getElementById('sg-v5-exact-css'))return;
    var css='\
      #app-content{scroll-behavior:auto!important;overflow-anchor:none!important;-webkit-overflow-scrolling:touch!important;will-change:scroll-position!important;}\
      .page-zoom,.page-zoom-out,.reveal-card,.sg-product-card-v3,.sg-product-card-v5{animation:none!important;transition:none!important;transform:none!important;}\
      .reveal-card{opacity:1!important;transform:none!important;}\
      .reveal-card:hover,.sg-product-card-v3:hover,.sg-product-card-v5:hover{transform:none!important;}\
      .sg-product-card-v5{contain:layout paint style!important;content-visibility:auto!important;contain-intrinsic-size:245px 310px!important;}\
      .sg-product-card-v5 .sg-v5-imgbox{height:10rem!important;aspect-ratio:1/1!important;background:#f1f5f9!important;overflow:hidden!important;}\
      .sg-product-card-v5 img,.product-photo-box img,#admin-product-list img{font-size:0!important;color:transparent!important;background:#f8fafc!important;}\
      body.sg-order-success-active #help-widget-container,#help-widget-container.sg-hide-on-success{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;}\
      .sg-v5-view-shot{display:inline!important;background:transparent!important;border:0!important;padding:0!important;margin:0!important;color:#2563eb!important;font-weight:800!important;font-size:12px!important;text-decoration:underline!important;line-height:1.2!important;cursor:pointer!important;}\
      .sg-v5-payment-line{font-size:12px!important;color:#374151!important;}\
      @media(max-width:767px){\
        .footer-v005-grid{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;column-gap:2.6rem!important;row-gap:.65rem!important;align-items:start!important;text-align:left!important;}\
        .footer-v005-contact-section{grid-column:1/3!important;grid-row:1!important;text-align:left!important;padding-bottom:.75rem!important;border-bottom:1px solid rgba(255,255,255,.16)!important;margin-bottom:.15rem!important;}\
        .footer-v005-link-section{grid-column:1!important;grid-row:2!important;text-align:left!important;align-items:flex-start!important;}\
        .footer-v005-cat-section{grid-column:2!important;grid-row:2!important;text-align:left!important;align-items:flex-start!important;min-height:13rem!important;}\
        .footer-v005-section-title,.footer-v005 h3,.footer-v005-cat-section .footer-v005-section-title,.footer-v005-link-section .footer-v005-section-title,.footer-v005-contact-section .footer-v005-section-title{display:none!important;}\
        .footer-v005-links,.footer-v005-cats{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;gap:.32rem!important;width:100%!important;text-align:left!important;}\
        .footer-v005-links button,.footer-v005-cats button{display:block!important;width:100%!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;padding:.03rem 0!important;margin:0!important;background:transparent!important;border:0!important;border-radius:0!important;font-size:13px!important;line-height:1.5!important;color:#cbd5e1!important;}\
        .footer-v005-wrap{padding-left:1.15rem!important;padding-right:1.15rem!important;}\
        .footer-v005-pay{grid-column:1/3!important;width:100%!important;margin-top:.75rem!important;}\
        .product-detail-col-v161 .flex.justify-between.items-start h1,.sg-v5-mobile-title{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;display:block!important;font-size:20px!important;line-height:1.25!important;min-width:0!important;}\
        .product-detail-col-v161>.flex.justify-between.items-start .stock-badge{display:none!important;}\
        .sg-v5-delivery-row{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:.6rem!important;width:100%!important;white-space:nowrap!important;margin-bottom:1rem!important;}\
        .sg-v5-stock-inline{display:inline-flex!important;align-items:center!important;gap:.25rem!important;flex-shrink:0!important;font-size:10px!important;padding:.18rem .45rem!important;border-radius:999px!important;}\
        #help-widget-container{will-change:auto!important;transition:none!important;}\
      }\
    ';
    var st=document.createElement('style');st.id='sg-v5-exact-css';st.textContent=css;document.head.appendChild(st);
  }
  function stableSupportVisibility(){
    var help=document.getElementById('help-widget-container'); if(!help)return;
    var active=false; try{active=Object.values(appConfig.plugins||{}).some(function(p){return p&&p.active;});}catch(e){}
    var hide=!active||currentView==='admin'||document.body.classList.contains('sg-order-success-active')||!!document.querySelector('.sg-order-success-v5');
    if(window.innerWidth<768&&currentView==='auth')hide=true;
    help.classList.toggle('sg-hide-on-success',hide);
    help.classList.remove('support-hidden-by-footer');
    help.style.display=hide?'none':'flex';
  }
  try{window.updateSupportVisibilityV161=stableSupportVisibility;updateSupportVisibilityV161=stableSupportVisibility;}catch(e){}
  try{window.updateSupportVisibilityV15=stableSupportVisibility;updateSupportVisibilityV15=stableSupportVisibility;}catch(e){}
  try{window.updateSupportFooterVisibilityV12=stableSupportVisibility;updateSupportFooterVisibilityV12=stableSupportVisibility;}catch(e){}
  var oldSetup=typeof setupLayout==='function'?setupLayout:null;
  if(oldSetup){window.setupLayout=function(v){document.body.classList.remove('sg-order-success-active');var r=oldSetup.apply(this,arguments);setTimeout(stableSupportVisibility,0);return r;};try{setupLayout=window.setupLayout;}catch(e){}}
  var oldSetApp=typeof setApp==='function'?setApp:null;
  if(oldSetApp&&!window.__sgV5SetApp){window.__sgV5SetApp=true;window.setApp=function(){if(!window.__sgV5RenderingSuccess)document.body.classList.remove('sg-order-success-active');var r=oldSetApp.apply(this,arguments);setTimeout(stableSupportVisibility,0);return r;};try{setApp=window.setApp;}catch(e){}}

  window.renderProduct=function(id){
    clearInterval(slideTimer); applyCatalogOrder('render-product',false);
    var p=findProductByKey(id); if(!p)return navigate('shop');
    previousView=currentView; currentView='product'; setupLayout('product'); viewProd=p; viewProd.imgUrl=fixedImg(p); viewDuration=(p.variants&&p.variants[0]&&p.variants[0].duration)||'1 Month'; viewPrice=(p.variants&&p.variants[0]&&p.variants[0].price)||p.price; updateProduct();
  };
  try{renderProduct=window.renderProduct;}catch(e){}
  function postProductViewFix(){
    try{
      if(currentView!=='product')return;
      var p=viewProd||{}; var img=fixedImg(p); var photo=document.querySelector('.product-photo-box img');
      if(photo){photo.src=img;photo.alt='';photo.onerror=function(){this.onerror=null;this.src=neutralImage;};}
      var title=document.querySelector('.product-detail-col-v161 h1'); if(title)title.classList.add('sg-v5-mobile-title');
      var delivery=[].slice.call(document.querySelectorAll('.product-detail-col-v161 p')).find(function(el){return /Delivery:\s*3-5\s*Mins/i.test(el.textContent||'');});
      var badge=document.querySelector('.product-detail-col-v161>.flex.justify-between.items-start .stock-badge')||document.querySelector('.product-detail-col-v161 .stock-badge');
      if(delivery&&badge&&!delivery.querySelector('.sg-v5-stock-inline')){delivery.classList.add('sg-v5-delivery-row');var clone=badge.cloneNode(true);clone.classList.add('sg-v5-stock-inline');delivery.appendChild(clone);} else if(delivery){delivery.classList.add('sg-v5-delivery-row');}
      stableSupportVisibility();
    }catch(e){}
  }
  var oldUpdate=typeof updateProduct==='function'?updateProduct:null;
  if(oldUpdate){window.updateProduct=function(){if(viewProd)viewProd.imgUrl=fixedImg(viewProd);var r=oldUpdate.apply(this,arguments);setTimeout(postProductViewFix,0);return r;};try{updateProduct=window.updateProduct;}catch(e){}}
  window.productCard=function(p){
    p=p||{}; var img=fixedImg(p); p.imgUrl=img;
    var prices=(p.variants||[]).map(function(v){return Number(v.price)||0;}).filter(Boolean), min=prices.length?Math.min.apply(null,prices):(Number(p.price)||0), max=prices.length?Math.max.apply(null,prices):(Number(p.price)||0), range=min===max?'৳'+min:'৳'+min+' - ৳'+max;
    var op=Number(p.originalPrice)||0, pp=Number(p.price)||0, disc=op>pp?'<div class="absolute top-2 right-2 bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full z-20">-'+Math.round((op-pp)/op*100)+'%</div>':'';
    return '<div onclick="renderProduct('+esc5(js5(p.id)) +')" class="reveal-card sg-product-card-v5 bg-white rounded-xl shadow border border-gray-100 overflow-hidden cursor-pointer flex flex-col relative" data-product-id="'+esc5(p.id)+'">'+disc+'<div class="sg-v5-imgbox bg-gray-100 h-40 md:h-48 overflow-hidden border-b relative"><img src="'+esc5(img)+'" onerror="this.onerror=null;this.alt=\'\';this.src=\''+esc5(neutralImage)+'\'" class="w-full h-full object-cover" loading="lazy" decoding="async" alt=""></div><div class="p-3 md:p-4 flex flex-col flex-1"><h3 class="text-sm md:text-base font-bold text-gray-800 mb-2 leading-tight">'+esc5(p.name)+'</h3><p class="text-primary font-bold mt-auto text-[13px] md:text-lg">'+esc5(range)+'</p></div></div>';
  };
  try{productCard=window.productCard;}catch(e){}
  function wrapRender(fnName){var old=window[fnName]; if(typeof old==='function'&&!window['__sgV5Wrap_'+fnName]){window['__sgV5Wrap_'+fnName]=true;window[fnName]=function(){applyCatalogOrder(fnName,false);var r=old.apply(this,arguments);setTimeout(function(){injectCss();stableSupportVisibility();},0);return r;};}}
  wrapRender('renderHome'); wrapRender('renderShop');

  var oldSuccess=typeof renderSuccess==='function'?renderSuccess:null;
  if(oldSuccess){window.renderSuccess=function(o){window.__sgV5RenderingSuccess=true;var r=oldSuccess.apply(this,arguments);window.__sgV5RenderingSuccess=false;document.body.classList.add('sg-order-success-active');var root=document.querySelector('#app-content .checkout')||document.querySelector('#app-content > div');if(root)root.classList.add('sg-order-success-v5');setTimeout(stableSupportVisibility,0);return r;};try{renderSuccess=window.renderSuccess;}catch(e){}}

  function orderKey(o){return S(o&&(o.firebaseDocId||o.id||o.orderId||o.createdAtMs));}
  function findOrder(key){key=S(key);return (adminOrders||[]).find(function(o){return [o&&o.firebaseDocId,o&&o.id,o&&o.orderId,o&&o.createdAtMs].map(S).indexOf(key)>-1;});}
  function proofOf(o){return S(o&&(o.paymentProofUrl||o.screenshotUrl||o.proofUrl||o.paymentProof||o.screenshot));}
  window.openPaymentScreenshotV5=function(key){var o=findOrder(key),src=proofOf(o);if(!src){if(typeof toast==='function')toast('No payment screenshot found','error');return;}if(/^https?:\/\//i.test(src)){window.open(src,'_blank','noopener,noreferrer');return;}var d=document.createElement('div');d.className='absolute inset-0 bg-black/90 z-[95] flex items-center justify-center p-4';d.innerHTML='<button onclick="this.parentElement.remove()" class="absolute top-4 right-4 w-10 h-10 bg-white/10 text-white rounded-full"><i class="fas fa-times"></i></button><img src="'+esc5(src)+'" class="max-w-full max-h-[90vh] object-contain rounded shadow-2xl" alt="Payment Screenshot">';(document.getElementById('app-wrapper')||document.body).appendChild(d);};
  window.changeOrderStatusV5=async function(key,statusValue){var o=findOrder(key);if(!o)return;if(!statusValue)return;o.status=statusValue;o.updatedAtMs=Date.now();try{localStorage.setItem('userpanel_sg_orders',JSON.stringify(adminOrders||[]));}catch(e){}try{if(typeof saveAll==='function')saveAll();}catch(e){}var b=window.SG_FIREBASE;try{if(b&&typeof b.updateOrderStatus==='function')await b.updateOrderStatus(o.firebaseDocId||o.id||key,statusValue);else if(b&&typeof b.saveOrder==='function')await b.saveOrder(o);}catch(e){try{if(b&&typeof b.saveOrder==='function')await b.saveOrder(o);}catch(x){}}if(typeof toast==='function')toast('Order status updated');if(typeof renderAdmin==='function')renderAdmin();};
  try{changeOrderStatus=window.changeOrderStatusV5;}catch(e){}
  window.adminOrdersHTML=function(){
    var h='<div class="bg-white p-4 rounded-2xl shadow-sm border mb-5"><div class="flex flex-col md:flex-row gap-3"><input placeholder="Search by name, phone, email, ID..." class="flex-1 border p-3 rounded-xl" value="'+esc5(currentAdminSearchTerm||'')+'" oninput="currentAdminSearchTerm=this.value;renderAdmin()"><select class="border p-3 rounded-xl font-bold" onchange="currentAdminOrderFilter=this.value;renderAdmin()">'+['All','Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option '+(currentAdminOrderFilter===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select></div></div>';
    var orders=(adminOrders||[]).slice().sort(function(a,b){return (Number(b.createdAtMs||b.id)||0)-(Number(a.createdAtMs||a.id)||0);});
    if(currentAdminOrderFilter&&currentAdminOrderFilter!=='All')orders=orders.filter(function(o){return S(o.status||'Pending')===S(currentAdminOrderFilter);});
    if(currentAdminSearchTerm){var q=L(currentAdminSearchTerm);orders=orders.filter(function(o){return L(o.customerName).indexOf(q)>-1||L(o.email).indexOf(q)>-1||L(o.phone).indexOf(q)>-1||L(o.id).indexOf(q)>-1;});}
    if(!orders.length)return h+'<div class="bg-white p-10 rounded-2xl text-center font-bold text-gray-400">No Orders Found</div>';
    h+='<div class="grid grid-cols-1 md:grid-cols-2 gap-4">';
    orders.forEach(function(o){var k=orderKey(o),wa=(typeof formatWa==='function'?formatWa(o.phone):S(o.phone)),items=(o.items||[]).map(function(i){return '<div class="bg-white border rounded p-2 mb-1 flex justify-between text-xs"><b>'+esc5(i.name||'Manual Item')+' <span class="text-gray-500">'+esc5(i.duration||'')+'</span> x'+(Number(i.qty)||1)+'</b><b class="text-primary">৳'+(Number(i.totalLinePrice)||0)+'</b></div>';}).join('')||'<div class="text-xs text-gray-400 bg-white border rounded p-2">Manual order / no item list</div>';var proof=proofOf(o);var payment=proof?'<button type="button" onclick="openPaymentScreenshotV5('+js5(k)+')" class="sg-v5-view-shot">view screenshot</button>':'<span class="text-red-500 font-bold">no screenshot</span>';h+='<div class="bg-white p-4 rounded-2xl shadow-sm border flex flex-col"><div class="flex justify-between border-b pb-3 mb-3 gap-3"><b>Order #'+esc5(o.id||k)+'</b><span class="text-[10px] font-bold px-3 py-1 rounded-full '+(o.status==='Fake'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-700')+'">'+esc5(o.status||'Pending')+'</span></div><div class="text-xs bg-gray-50 p-3 rounded-xl border mb-3 grid gap-1"><div><b>Name:</b> '+esc5(o.customerName||'')+'</div><div><b>WhatsApp:</b> '+esc5(o.phone||'')+' <a href="https://wa.me/'+esc5(wa)+'" target="_blank" rel="noopener noreferrer" class="text-green-600 font-bold">Chat</a></div><div><b>Email:</b> '+esc5(o.email||'')+'</div><div class="pt-2 mt-2 border-t grid gap-1"><div><b>Payment Method:</b> '+esc5(o.paymentMethod||'N/A')+'</div><div><b>Transaction ID:</b> <span class="font-mono">'+esc5(o.trxId||'N/A')+'</span></div><div><b>Paid Amount:</b> '+(o.paidCurrency==='USD'?'$':'৳')+(Number(o.paidAmount)||Number(o.total)||0)+'</div><div class="sg-v5-payment-line"><b>Payment:</b> '+payment+'</div></div></div><div class="bg-gray-50 p-3 rounded-xl mb-3 flex-1">'+items+'<div class="text-right font-black pt-2 border-t">Total: <span class="text-primary">৳'+(Number(o.total)||0)+'</span></div></div><div class="flex gap-2 mt-auto"><select class="border rounded-lg p-2 font-bold flex-1" onchange="changeOrderStatusV5('+js5(k)+',this.value)">'+['Pending','Processing','Delivered','Cancelled','Fake'].map(function(s){return '<option value="'+s+'" '+((o.status||'Pending')===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select><button onclick="editOrder('+js5(k)+')" class="bg-blue-50 text-blue-600 p-2 rounded-lg px-4 border"><i class="fas fa-edit"></i></button><button onclick="deleteOrder('+js5(k)+')" class="bg-red-50 text-red-600 p-2 rounded-lg px-4 border"><i class="fas fa-trash"></i></button></div></div>';});
    return h+'</div>';
  };
  try{adminOrdersHTML=window.adminOrdersHTML;}catch(e){}

  var prevInitSortable=typeof initSortable==='function'?initSortable:null;
  window.initSortable=function(){
    try{if(prevInitSortable)prevInitSortable.apply(this,arguments);}catch(e){}
    try{
      var el=document.getElementById('admin-product-list');
      if(el&&window.Sortable&&!el.dataset.v5Sortable){el.dataset.v5Sortable='1';new Sortable(el,{handle:'.drag-handle',animation:80,ghostClass:'sortable-ghost',onEnd:function(){var ids=[].slice.call(el.children).map(function(ch){return S(ch.getAttribute('data-id'));}).filter(Boolean);var by={};(allProducts||[]).forEach(function(p){by[S(p.id)]=p;});var displayed=ids.map(function(id){return by[id];}).filter(Boolean);var displaySet={};ids.forEach(function(id){displaySet[id]=1;});var rest=(allProducts||[]).filter(function(p){return !displaySet[S(p.id)];});allProducts=displayed.concat(rest);allProducts.forEach(function(p,i){p.sortOrder=i;p.order=i;});try{localStorage.setItem('userpanel_sg_v5_manual_ordered','1');}catch(e){}localPersistOnly();scheduleSync('admin-product-reorder',250);if(typeof toast==='function')toast('Product order updated');}});}
      var cat=document.getElementById('admin-category-list');
      if(cat&&window.Sortable&&!cat.dataset.v5Sortable){cat.dataset.v5Sortable='1';new Sortable(cat,{handle:'.drag-handle',animation:80,ghostClass:'sortable-ghost',onEnd:function(){var names=[].slice.call(cat.children).map(function(ch){var i=Number(ch.getAttribute('data-id'));return appCategories[i];}).filter(Boolean);var used={};names.forEach(function(n){used[n]=1;});appCategories=names.concat((appCategories||[]).filter(function(n){return !used[n];}));appCategories.forEach(function(c,i){categoryData[c]=Object.assign({},categoryData[c]||{},{name:c,sortOrder:i,order:i});});try{localStorage.setItem('userpanel_sg_v5_manual_ordered','1');}catch(e){}localPersistOnly();scheduleSync('admin-category-reorder',250);if(typeof updateSidebarCategories==='function')updateSidebarCategories();if(typeof toast==='function')toast('Category order updated');if(typeof renderAdmin==='function')renderAdmin();}});}
    }catch(e){try{console.warn('V5 sortable init failed',e);}catch(x){}}
  };
  try{initSortable=window.initSortable;}catch(e){}

  var oldSave=typeof saveAll==='function'?saveAll:null;
  if(oldSave&&!window.__sgV5SaveWrapped){window.__sgV5SaveWrapped=true;window.saveAll=function(){applyCatalogOrder('saveAll',false);var r=oldSave.apply(this,arguments);scheduleSync('saveAll',1000);return r;};try{saveAll=window.saveAll;}catch(e){}}
  function boot(){injectCss();applyCatalogOrder('v5-boot',true);stableSupportVisibility();postProductViewFix();booted=true;}
  document.addEventListener('DOMContentLoaded',boot,true); if(document.readyState!=='loading')boot(); setTimeout(boot,500); setTimeout(boot,1600); window.addEventListener('sg-firebase-ready',function(){setTimeout(function(){applyCatalogOrder('firebase-ready',true);},700);});
  window.sgV5RedoCheck=function(){return {version:VERSION,base:'v3',footer:'mobile contact full width, footer links left, categories right red-mark area',images:'case-insensitive original postimg map applied',scroll:'support footer scroll calculation disabled, animations neutralized',successSupport:'hidden on order success',stockMobile:'In Stock moved to delivery row on mobile',payment:'Payment: view screenshot only, no raw URL',categories:desiredCatalog.map(function(x){return x[0];}),products:(allProducts||[]).length,booted:booted};};
})();
/* ================= SubGallery BD v6 targeted final fixes =================
   Scope: only the requested fixes — scroll stability, mobile footer category
   position, duplicate product guard, and WhatsApp order message.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD_v6_requested_fixes';
  var desiredCatalog=[
    ['Streaming Service',['YouTube Premium','Netflix Premium','Prime Video','HBO Max Premium','SonyLIV Premium','Disney+ Premium','JioHotstar Premium','ZEE5 Premium','Hoichoi Premium','Chorki Premium','Bongo Premium','Crunchyroll Premium','Hulu Premium','Ullu Premium','Apple TV+','AMC+']],
    ['AI ProductivityTools',['ChatGPT Plus','Gemini Pro','Perplexity Pro','Super Grok Ai','LinkedIn Premium','Zoom Pro','Grammarly Premium','QuillBot Premium','Telegram Premium','Truecaller Premium']],
    ['Cloud Storage',['Google One','Apple One','iCloud Storage']],
    ['Software & PC Key',['Microsoft 365','Microsoft Office','Activation Product Key','IDM Lifetime License']],
    ['Editing Tools',['Adobe Creative Cloud','Acrobat Reader','Lightroom Pro','PhotoRoom Pro','Photoshop Pro','CamScanner Pro','Canva Pro','CapCut Pro','Picsart Pro','Remini Pro']],
    ['Music service',['YouTube Music','Spotify Premium','Apple Music','Amazon Music','TIDAL Music','Deezer Premium']],
    ['VPN Services',['ExpressVPN','Nord VPN','Surfshark VPN','Proton VPN','CyberGhost VPN','IPVanish VPN','PureVPN','Panda VPN','Hotspot Shield']]
  ];
  var aliases={
    'amazon prime video':'Prime Video','prime video':'Prime Video','amazon prime':'Prime Video',
    'hbo max premium':'HBO Max Premium','hbo max':'HBO Max Premium',
    'sonyliv premium':'SonyLIV Premium','sony liv premium':'SonyLIV Premium','sonyliv':'SonyLIV Premium',
    'disney+ premium':'Disney+ Premium','disney plus premium':'Disney+ Premium','disney+':'Disney+ Premium',
    'jiohotstar premium':'JioHotstar Premium','jio hotstar premium':'JioHotstar Premium','jiohotstar':'JioHotstar Premium','hotstar':'JioHotstar Premium',
    'zee5 premium':'ZEE5 Premium','zee5':'ZEE5 Premium','hoichoi premium':'Hoichoi Premium','chorki premium':'Chorki Premium','bongo premium':'Bongo Premium','crunchyroll premium':'Crunchyroll Premium',
    'hulu premium':'Hulu Premium','ullu premium':'Ullu Premium','apple tv+':'Apple TV+','apple tv plus':'Apple TV+','amc+':'AMC+',
    'perplexity premium':'Perplexity Pro','perplexity pro':'Perplexity Pro','super grok ai':'Super Grok Ai','super grok':'Super Grok Ai','grok ai':'Super Grok Ai',
    'google one storage':'Google One','google one':'Google One','microsoft 365 (personal / family)':'Microsoft 365','microsoft 365 personal family':'Microsoft 365','microsoft 365':'Microsoft 365',
    'microsoft office (2021 / 2024)':'Microsoft Office','microsoft office':'Microsoft Office','windows activation (windows 10 / 11 pro)':'Activation Product Key','windows activation':'Activation Product Key','activation product key':'Activation Product Key',
    'camscanner premium':'CamScanner Pro','camscanner pro':'CamScanner Pro','cam scanner pro':'CamScanner Pro','youtube music premium':'YouTube Music','youtube music':'YouTube Music',
    'tidal':'TIDAL Music','tidal music':'TIDAL Music','nordvpn premium':'Nord VPN','nordvpn':'Nord VPN','nord vpn':'Nord VPN','hotspot shield premium':'Hotspot Shield','hotspot shield':'Hotspot Shield'
  };
  var catByName={}, orderByName={}, expectedNames=[];
  desiredCatalog.forEach(function(group,ci){
    var cat=group[0];
    group[1].forEach(function(name,pi){catByName[name]=cat;orderByName[name]=ci*100+pi;expectedNames.push(name);aliases[norm(name)]=name;});
  });
  function S(v){return String(v==null?'':v).trim();}
  function norm(v){return S(v).toLowerCase().replace(/&/g,'and').replace(/\+/g,' plus ').replace(/[()\/|._-]+/g,' ').replace(/\s+/g,' ').trim();}
  function escHtml(v){return S(v).replace(/[&<>'"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m];});}
  function attrHtml(v){return escHtml(v).replace(/`/g,'&#96;');}
  function canonicalName(name){
    var n=norm(name);
    if(aliases[n])return aliases[n];
    for(var i=0;i<expectedNames.length;i++){
      var en=expectedNames[i], nn=norm(en);
      if(n===nn || n.indexOf(nn)>-1 || nn.indexOf(n)>-1)return en;
    }
    return '';
  }
  function isBadImage(url){return !S(url)||/placehold\.co|dummyimage|avatar|user-circle|profile-default|human|undefined|null|text=/i.test(S(url));}
  function productScore(p,can){
    var s=0;
    if(S(p&&p.name)===can)s+=30;
    if(p&&Array.isArray(p.variants)&&p.variants.length)s+=10+Math.min(p.variants.length,8);
    if(p&&Number(p.price)>0)s+=8;
    if(p&&!isBadImage(p.imgUrl||p.image||p.photo||p.thumbnail))s+=7;
    if(p&&S(p.description))s+=3;
    if(p&&p.stockStatus==='stock')s+=1;
    s+=Math.min(Number(p&&p.updatedAtMs)||Number(p&&p.createdAtMs)||Number(p&&p.id)||0,9999999999999)/100000000000000;
    return s;
  }
  function proofOf(o){return S(o&&(o.paymentProofUrl||o.screenshotUrl||o.proofUrl||o.paymentProof||o.screenshot));}
  function persistProductsLocal(){
    try{localStorage.setItem('userpanel_sg_products',JSON.stringify(allProducts||[]));}catch(e){}
    try{localStorage.setItem('userpanel_sg_categories',JSON.stringify(appCategories||[]));}catch(e){}
    try{localStorage.setItem('userpanel_sg_categoryData',JSON.stringify(categoryData||{}));}catch(e){}
  }
  function saveUniqueCatalogRemote(duplicateIds){
    var bridge=window.SG_FIREBASE;
    if(!bridge||window.__sgV6DuplicateCleanupRunning)return;
    window.__sgV6DuplicateCleanupRunning=true;
    Promise.resolve().then(function(){
      if(typeof bridge.saveSiteState==='function'){
        return bridge.saveSiteState({products:allProducts||[],categories:appCategories||[],categoryData:categoryData||{},payments:paymentGateways||[],sliders:appSliders||[],config:appConfig||{},idCounter:idCounter||Date.now(),schemaVersion:VERSION,updatedFrom:'dedupe_products'});
      }
    }).then(function(){
      duplicateIds=(duplicateIds||[]).filter(Boolean);
      if(typeof bridge.deleteProduct==='function'&&duplicateIds.length){
        return Promise.all(duplicateIds.slice(0,500).map(function(id){return bridge.deleteProduct(id).catch(function(){});}));
      }
    }).catch(function(e){try{console.warn('V6 duplicate cleanup sync skipped',e);}catch(x){}}).finally(function(){window.__sgV6DuplicateCleanupRunning=false;});
  }
  function dedupeProducts(reason, remoteCleanup){
    if(!Array.isArray(allProducts)||!allProducts.length)return false;
    var buckets={}, unknown=[], duplicateIds=[];
    allProducts.forEach(function(p){
      if(!p)return;
      var can=canonicalName(p.name||p.title||p.productName);
      if(!can){unknown.push(p);return;}
      p.__sgV6Canonical=can;
      (buckets[can]=buckets[can]||[]).push(p);
    });
    var unique=[];
    expectedNames.forEach(function(can){
      var list=(buckets[can]||[]).slice();
      if(!list.length)return;
      list.sort(function(a,b){return productScore(b,can)-productScore(a,can);});
      var keep=Object.assign({},list[0]);
      delete keep.__sgV6Canonical;
      keep.name=can;
      keep.cat=catByName[can]||keep.cat;
      keep.sortOrder=orderByName[can];
      keep.order=orderByName[can];
      keep.id=keep.id||keep.firebaseDocId||Date.now()+Math.random();
      if(!Array.isArray(keep.variants)||!keep.variants.length)keep.variants=[{duration:'1 Month',price:Number(keep.price)||0}];
      if(!keep.stockStatus)keep.stockStatus='stock';
      unique.push(keep);
      list.slice(1).forEach(function(p){duplicateIds.push(S(p.firebaseDocId||p.id));});
    });
    unknown.forEach(function(p){duplicateIds.push(S(p.firebaseDocId||p.id));});
    if(unique.length===expectedNames.length){
      allProducts=unique;
    }else{
      allProducts=unique.concat(unknown.filter(function(p){return !canonicalName(p.name||p.title||p.productName);}));
    }
    appCategories=desiredCatalog.map(function(group){return group[0];});
    categoryData=categoryData||{};
    appCategories.forEach(function(c,i){categoryData[c]=Object.assign({},categoryData[c]||{},{name:c,sortOrder:i,order:i});});
    try{if(typeof normalize==='function')normalize();}catch(e){}
    persistProductsLocal();
    if(remoteCleanup&&duplicateIds.length)saveUniqueCatalogRemote(duplicateIds);
    return duplicateIds.length>0 || unique.length!==(Array.isArray(allProducts)?allProducts.length:0) || reason==='force';
  }
  function injectCss(){
    if(document.getElementById('sg-v6-requested-fixes-css'))return;
    var st=document.createElement('style');
    st.id='sg-v6-requested-fixes-css';
    st.textContent='\
      html,body,#app-wrapper{overflow:hidden!important;}\
      #app-content{overflow-y:auto!important;overflow-x:hidden!important;scroll-behavior:auto!important;overflow-anchor:none!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior-y:contain!important;will-change:auto!important;}\
      .page-zoom,.page-zoom-out,.reveal-card,.sg-product-card-v3,.sg-product-card-v5{animation:none!important;transition:none!important;transform:none!important;}\
      .reveal-card{opacity:1!important;transform:none!important;}\
      .reveal-card:hover,.sg-product-card-v3:hover,.sg-product-card-v5:hover{transform:none!important;}\
      .sg-product-card-v5{content-visibility:visible!important;contain:none!important;contain-intrinsic-size:auto!important;}\
      #slider-track{will-change:transform!important;backface-visibility:hidden!important;}\
      @media(max-width:767px){\
        .footer-v161 .footer-v161-mobile-two{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:1.05rem!important;align-items:start!important;}\
        .footer-v161 .footer-v161-cats{grid-column:1!important;grid-row:1!important;align-items:flex-start!important;text-align:left!important;}\
        .footer-v161 .footer-v161-links{grid-column:2!important;grid-row:1!important;align-items:flex-start!important;text-align:left!important;}\
        .footer-v161 .footer-v161-cats button,.footer-v161 .footer-v161-links button{width:100%!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}\
      }';
    document.head.appendChild(st);
  }
  function productNames(o){return (o&&Array.isArray(o.items)?o.items:[]).map(function(i){return S(i.name||i.productName||'Product');}).filter(Boolean);}
  function packageLines(o){return (o&&Array.isArray(o.items)?o.items:[]).map(function(i){
    var name=S(i.name||i.productName||'Product');
    var pack=S(i.duration||i.packageName||i.package||'Package');
    var amount=Number(i.totalLinePrice||i.total||i.price||i.unitPrice||0);
    var currency=(o&&o.paidCurrency==='USD')?'$':'৳';
    return name+' - '+pack+' = '+currency+amount;
  });}
  function paidText(o){var currency=(o&&o.paidCurrency==='USD')?'$':'৳';return currency+(Number(o&&o.paidAmount)||Number(o&&o.total)||0);}
  window.buildWa=function(o){
    var raw=(appConfig&&appConfig.plugins&&appConfig.plugins.whatsapp&&appConfig.plugins.whatsapp.link)||'https://wa.me/8801837322393';
    var m=S(raw).match(/wa\.me\/(\d+)/), num=m?m[1]:'8801837322393';
    var names=productNames(o), productText=names.length?names.join(', '):'Product';
    var msg='Hello SubGallery BD!\n'
      +'I have ordered '+productText+'! Please verify the payment information and provide the subscription as soon as possible.\n\n'
      +'Order Details:-\n'
      +'Order ID: '+S(o&&(o.id||o.orderId||o.firebaseDocId))+'\n'
      +'Products: '+productText+'\n'
      +'Package: '+(packageLines(o).join('\nPackage: ')||'N/A')+'\n'
      +'Email: '+S(o&&(o.email||o.userEmail||'N/A'))+'\n'
      +'Payment Method: '+S(o&&(o.paymentMethod||'N/A'))+'\n'
      +'Transaction ID: '+S(o&&(o.trxId||o.transactionId||'N/A'))+'\n'
      +'Paid Amount: '+paidText(o)+'\n'
      +'Payment Screenshot: '+(proofOf(o)||'N/A');
    return 'https://wa.me/'+num+'?text='+encodeURIComponent(msg);
  };
  try{buildWa=window.buildWa;}catch(e){}
  function wrapRender(fnName){
    var old=window[fnName];
    if(typeof old!=='function'||old.__sgV6Wrapped)return;
    var wrapped=function(){dedupeProducts(fnName,true);injectCss();return old.apply(this,arguments);};
    wrapped.__sgV6Wrapped=true;
    try{window[fnName]=wrapped;}catch(e){}
  }
  function boot(){
    injectCss();
    dedupeProducts('boot',true);
    wrapRender('renderHome');wrapRender('renderShop');wrapRender('renderAdmin');wrapRender('updateProduct');
  }
  var oldSave=typeof saveAll==='function'?saveAll:null;
  if(oldSave&&!oldSave.__sgV6Wrapped){
    var saveWrapped=function(){dedupeProducts('saveAll',false);return oldSave.apply(this,arguments);};
    saveWrapped.__sgV6Wrapped=true;
    try{window.saveAll=saveWrapped;saveAll=saveWrapped;}catch(e){}
  }
  document.addEventListener('DOMContentLoaded',boot,true);
  if(document.readyState!=='loading')boot();
  setTimeout(boot,350);setTimeout(function(){dedupeProducts('late-firebase-check',true);},1400);setTimeout(function(){dedupeProducts('late-firebase-check-2',true);},3200);
  window.addEventListener('sg-firebase-ready',function(){setTimeout(function(){dedupeProducts('firebase-ready',true);},900);setTimeout(function(){dedupeProducts('firebase-ready-late',true);},2600);});
  window.sgV6RequestedFixesCheck=function(){return {version:VERSION,products:(allProducts||[]).length,expectedProducts:58,footer:'mobile categories left / footer buttons right, desktop unchanged',whatsapp:'order details template active',scroll:'animations and content-visibility stabilized'};};
})();


/* ================= SubGallery BD v6 audit corrections =================
   Extra-safe corrections after reviewing the V6 ZIP:
   - Apply the requested mobile footer position to the active footer-v007 layout.
   - Keep desktop footer unchanged.
   - Refine WhatsApp success message package/screenshot formatting.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD_v6_audit_corrections';
  function S(v){return String(v==null?'':v).trim();}
  function esc(v){return S(v).replace(/[&<>'"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m];});}
  function proofOf(o){return S(o&&(o.paymentProofUrl||o.screenshotUrl||o.proofUrl||o.paymentProof||o.screenshot));}
  function money(o,amount){var cur=(o&&o.paidCurrency==='USD')?'$':'৳';return cur+(Number(amount)||0);}
  function productText(o){
    var items=Array.isArray(o&&o.items)?o.items:[];
    var names=items.map(function(i){return S(i&& (i.name||i.productName||i.title));}).filter(Boolean);
    return names.length?names.join(', '):S(o&&(o.productName||o.name||o.products))||'Product';
  }
  function packageLines(o){
    var items=Array.isArray(o&&o.items)?o.items:[];
    if(!items.length)return 'N/A';
    return items.map(function(i){
      var pack=S(i&&(i.duration||i.packageName||i.package||i.variant))||'Package';
      var amount=Number(i&&(i.totalLinePrice||i.total||i.price||i.unitPrice))||0;
      return pack+' = '+money(o,amount);
    }).join('\nPackage: ');
  }
  function paidText(o){return money(o,Number(o&&o.paidAmount)||Number(o&&o.total)||0);}
  function proofText(o){
    var src=proofOf(o);
    if(!src)return 'N/A';
    if(/^data:image\//i.test(src))return 'Uploaded screenshot saved with the order record';
    return src;
  }
  window.buildWa=function(o){
    o=o||{};
    var raw=S(appConfig&&appConfig.plugins&&appConfig.plugins.whatsapp&&appConfig.plugins.whatsapp.link)||'https://wa.me/8801837322393';
    var m=raw.match(/wa\.me\/(\d+)/), num=m?m[1]:'8801837322393';
    var products=productText(o);
    var msg='Hello SubGallery BD!\n'
      +'I have ordered '+products+'! Please verify the payment information and provide the subscription as soon as possible.\n\n'
      +'Order Details:-\n'
      +'Order ID: '+S(o.id||o.orderId||o.firebaseDocId)+'\n'
      +'Products: '+products+'\n'
      +'Package: '+packageLines(o)+'\n'
      +'Email: '+S(o.email||o.userEmail||'N/A')+'\n'
      +'Payment Method: '+S(o.paymentMethod||'N/A')+'\n'
      +'Transaction ID: '+S(o.trxId||o.transactionId||'N/A')+'\n'
      +'Paid Amount: '+paidText(o)+'\n'
      +'Payment Screenshot: '+proofText(o);
    return 'https://wa.me/'+num+'?text='+encodeURIComponent(msg);
  };
  try{buildWa=window.buildWa;}catch(e){}

  function injectCss(){
    if(document.getElementById('sg-v6-audit-corrections-css'))return;
    var st=document.createElement('style');
    st.id='sg-v6-audit-corrections-css';
    st.textContent='\
      #app-content{overflow-y:auto!important;overflow-x:hidden!important;scroll-behavior:auto!important;overflow-anchor:none!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior-y:contain!important;}\
      .page-zoom,.page-zoom-out,.reveal-card,.sg-product-card-v008,.sg-product-card-v006,.sg-product-card-v5,.sg-product-card-v3{animation:none!important;transition:none!important;transform:none!important;}\
      .reveal-card{opacity:1!important;transform:none!important;}\
      .reveal-card:hover,.sg-product-card-v008:hover,.sg-product-card-v006:hover,.sg-product-card-v5:hover,.sg-product-card-v3:hover{transform:none!important;}\
      @media(max-width:767px){\
        .footer-v007-grid{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:.65rem 1rem!important;align-items:start!important;}\
        .footer-v007-contact-section{grid-column:1 / -1!important;grid-row:1!important;text-align:left!important;border-bottom:1px solid rgba(255,255,255,.16)!important;padding-bottom:.6rem!important;margin-bottom:.15rem!important;}\
        .footer-v007-cat-section{grid-column:1!important;grid-row:2!important;text-align:left!important;align-items:flex-start!important;}\
        .footer-v007-link-section{grid-column:2!important;grid-row:2!important;text-align:right!important;align-items:flex-end!important;}\
        .footer-v007-section h3{display:block!important;font-size:12px!important;margin:0 0 .35rem!important;color:#fff!important;}\
        .footer-v007-links,.footer-v007-cats{display:flex!important;flex-direction:column!important;gap:.14rem!important;align-items:stretch!important;}\
        .footer-v007-cats button{width:100%!important;text-align:left!important;margin:0!important;padding:.05rem 0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}\
        .footer-v007-links button{width:100%!important;text-align:right!important;margin:0!important;padding:.05rem 0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;}\
      }';
    document.head.appendChild(st);
  }
  function boot(){injectCss();}
  document.addEventListener('DOMContentLoaded',boot,true);
  if(document.readyState!=='loading')boot();
  setTimeout(boot,450);setTimeout(boot,1600);setTimeout(boot,3200);
  window.sgV6AuditCheck=function(){return {version:VERSION,activeFooter:'footer-v007 mobile categories-left links-right CSS applied',desktopFooter:'unchanged',whatsapp:'requested order-details template with package-only line',products:(typeof allProducts!=='undefined'&&allProducts)?allProducts.length:null};};
})();


/* ================= USER PANEL SEPARATION PATCH =================
   Customer bundle only. Admin route/login is blocked here.
   Admin and user browser-cache keys are separated; Firebase is the shared data layer.
*/
(function(){
  'use strict';
  window.SG_PANEL_TYPE='user';
  function S(v){return String(v==null?'':v).trim();}
  function notify(m,t){try{toast(m,t||'info');}catch(e){try{console.log(m);}catch(x){}}}
  function lockAdminState(){
    try{isAdminLoggedIn=false;}catch(e){}
    try{localStorage.removeItem('userpanel_sg_admin_until');}catch(e){}
  }
  function customerLoginOnly(){
    var id=S(document.getElementById('log-identifier')&&document.getElementById('log-identifier').value);
    var pw=S(document.getElementById('log-pass')&&document.getElementById('log-pass').value);
    if(!id)return (typeof err==='function'?err('Please enter email/phone and password.'):alert('Please enter email/phone and password.'));
    lockAdminState();
    var u=(Array.isArray(appCustomers)?appCustomers:[]).find(function(c){return (c.email===id||c.phone===id)&&c.password===pw;});
    if(u){
      isLoggedIn=true; currentUser=u;
      try{localStorage.setItem('userpanel_sg_user',JSON.stringify(u));}catch(e){}
      if(typeof toast==='function')toast('Logged in successfully');
      if(typeof renderAuth==='function')renderAuth();
      return;
    }
    return (typeof err==='function'?err('Incorrect email/phone or password.'):alert('Incorrect email/phone or password.'));
  }
  function blockAdminRender(){
    lockAdminState();
    if(typeof setApp==='function'){
      setApp('<div class="min-h-full flex items-center justify-center bg-gray-50 p-5"><div class="max-w-md w-full bg-white rounded-3xl border shadow-xl p-6 text-center"><div class="w-16 h-16 mx-auto mb-3 rounded-2xl bg-purple-100 text-primary flex items-center justify-center text-3xl"><i class="fas fa-lock"></i></div><h2 class="text-xl font-black text-gray-800 mb-2">Admin Panel Separated</h2><p class="text-sm text-gray-500 mb-5">This customer website does not include admin panel access. Please open the separate admin-panel folder.</p><button onclick="navigate(\'home\')" class="bg-primary text-white rounded-xl px-5 py-3 font-bold">Go Home</button></div></div>');
    }
  }

  function customerGoogleOnly(){
    var b=window.SG_FIREBASE;
    if(!b||typeof b.signInWithGoogle!=='function')return notify('Firebase Auth is not ready. Please refresh the page.','error');
    Promise.resolve().then(async function(){
      var g=await b.signInWithGoogle();
      if(!g||!g.email)throw new Error('Google email not found');
      lockAdminState();
      var email=String(g.email||'').trim().toLowerCase();
      var existing=(Array.isArray(appCustomers)?appCustomers:[]).find(function(c){return String(c.email||'').trim().toLowerCase()===email;});
      var mode=(typeof authMode!=='undefined'?authMode:'login');
      if(mode==='login'&&!existing){try{if(typeof b.logoutGoogle==='function')await b.logoutGoogle();}catch(e){}; return notify('এই Google email দিয়ে account নেই. আগে Sign Up করুন.','error');}
      var u=existing||{id:'google_'+(g.uid||Date.now()),uid:g.uid||'',name:g.name||g.displayName||String(g.email).split('@')[0],phone:g.phone||'',email:g.email,provider:'google',photo:g.photo||g.photoURL||g.profilePhotoUrl||'',profilePhotoUrl:g.profilePhotoUrl||g.photoURL||g.photo||'',isEditing:false,updatedAtMs:Date.now()};
      if(existing){Object.assign(existing,u);}else{appCustomers=Array.isArray(appCustomers)?appCustomers:[];appCustomers.push(u);} 
      currentUser=existing||u;isLoggedIn=true;isAdminLoggedIn=false;
      try{localStorage.setItem('userpanel_sg_user',JSON.stringify(currentUser));localStorage.setItem('userpanel_sg_customers',JSON.stringify(appCustomers));}catch(e){}
      try{if(b.saveCustomer)await b.saveCustomer(currentUser);}catch(e){}
      try{if(typeof saveAll==='function')saveAll();}catch(e){}
      notify(mode==='register'?'Google account created successfully':'Google login successful','success');
      if(typeof renderAuth==='function')renderAuth();
    }).catch(function(e){try{console.warn(e);}catch(x){} notify('Google login failed.','error');});
  }

  function install(){
    lockAdminState();
    try{window.processLogin=customerLoginOnly; processLogin=customerLoginOnly;}catch(e){}
    try{window.googleAuthNotice=customerGoogleOnly; googleAuthNotice=customerGoogleOnly;}catch(e){}
    try{window.renderAdmin=blockAdminRender; renderAdmin=blockAdminRender;}catch(e){}
    try{window.adminLogout=function(){lockAdminState(); if(typeof navigate==='function')navigate('home');}; adminLogout=window.adminLogout;}catch(e){}
    var oldNav=null;
    try{oldNav=window.navigate||navigate;}catch(e){}
    if(typeof oldNav==='function'&&!oldNav.__userPanelLocked){
      var nav=function(v){
        if(String(v)==='admin'){
          lockAdminState();
          notify('Admin panel is separated from the customer website.','info');
          return oldNav.call(this,'home');
        }
        return oldNav.apply(this,arguments);
      };
      nav.__userPanelLocked=true;
      try{window.navigate=nav; navigate=nav;}catch(e){}
    }
    try{
      var side=document.getElementById('sidebar-menu');
      if(side){side.querySelectorAll('button').forEach(function(btn){ if(/admin/i.test(btn.textContent||'')) btn.remove(); });}
    }catch(e){}
  }
  install();
  document.addEventListener('DOMContentLoaded',function(){setTimeout(install,80);setTimeout(install,700);},true);
  window.addEventListener('sg-firebase-ready',function(){setTimeout(function(){lockAdminState();install();},600);});
})();


/* ================= SECURITY HARDENING CLEANUP PATCH =================
   Final customer-panel guard layer.
   - No plaintext customer/admin password persistence.
   - Login/register uses Firebase Auth only.
   - Admin panel functions are blocked in this customer bundle.
   - ImgBB upload is enabled using window.SG_IMGBB_KEY from index.html.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD_USER_CLEAN_FIXED_2026_05_10';
  window.SG_PANEL_TYPE='user';
  window.SG_IMGBB_KEY=window.SG_IMGBB_KEY||'f1e636f7ae2eca76e4cc3df57c10ee5e';
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function phoneKey(v){return S(v).replace(/\D/g,'').replace(/^88/,'').replace(/^0/,'');}
  function emailOk(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(S(v));}
  function escH(v){return S(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function notify(m,t){try{toast(m,t||'info');}catch(e){try{console.log(m);}catch(x){}}}
  function fb(){return window.SG_FIREBASE||null;}
  function stripSensitive(obj){
    if(!obj||typeof obj!=='object')return obj;
    if(Array.isArray(obj))return obj.map(stripSensitive);
    var out={};
    Object.keys(obj).forEach(function(k){
      if(/^(password|pass|adminPassword|adminEmail|admins|secret|token|apiSecret)$/i.test(k))return;
      if(k==='config'&&obj[k]&&typeof obj[k]==='object'){out[k]=stripSensitive(obj[k]);return;}
      out[k]=stripSensitive(obj[k]);
    });
    return out;
  }
  function cleanCustomer(c){
    c=stripSensitive(Object.assign({},c||{}));
    if(c.email)c.email=L(c.email);
    if(c.phone)c.phone=(typeof normalizePhone==='function'?normalizePhone(c.phone):S(c.phone));
    c.provider=c.provider||'email';
    c.updatedAtMs=Number(c.updatedAtMs)||Date.now();
    return c;
  }
  function cleanConfig(conf){return stripSensitive(Object.assign({},conf||{}));}
  function setJson(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch(e){}}
  function sanitizeMemory(){
    try{isAdminLoggedIn=false;}catch(e){}
    try{localStorage.removeItem('userpanel_sg_admin_until');}catch(e){}
    try{appConfig=cleanConfig(appConfig||{});}catch(e){}
    try{window.appConfig=appConfig;}catch(e){}
    try{appCustomers=Array.isArray(appCustomers)?appCustomers.map(cleanCustomer):[];}catch(e){}
    try{currentUser=currentUser?cleanCustomer(currentUser):null;}catch(e){}
    try{setJson('userpanel_sg_config',appConfig||{});}catch(e){}
    try{setJson('userpanel_sg_customers',appCustomers||[]);}catch(e){}
    try{if(currentUser)setJson('userpanel_sg_user',currentUser);else localStorage.removeItem('userpanel_sg_user');}catch(e){}
  }

  // Intercept future localStorage writes so old code cannot re-save passwords/admin secrets.
  try{
    if(!Storage.prototype.__sgCleanFixedSetItem){
      var nativeSet=Storage.prototype.setItem;
      var nativeRemove=Storage.prototype.removeItem;
      Storage.prototype.setItem=function(k,v){
        try{
          if(k==='userpanel_sg_admin_until')return nativeRemove.call(this,k);
          if(k==='userpanel_sg_config')v=JSON.stringify(cleanConfig(JSON.parse(v)));
          if(k==='userpanel_sg_customers')v=JSON.stringify((JSON.parse(v)||[]).map(cleanCustomer));
          if(k==='userpanel_sg_user')v=JSON.stringify(cleanCustomer(JSON.parse(v)||{}));
        }catch(e){}
        return nativeSet.call(this,k,v);
      };
      Storage.prototype.__sgCleanFixedSetItem=true;
    }
  }catch(e){}

  function findCustomer(key){
    var low=L(key), ph=phoneKey(key);
    return (Array.isArray(appCustomers)?appCustomers:[]).find(function(c){return L(c&&c.email)===low || (ph&&phoneKey(c&&c.phone)===ph);})||null;
  }
  function upsertCustomer(u){
    u=cleanCustomer(u);
    appCustomers=Array.isArray(appCustomers)?appCustomers:[];
    var idx=appCustomers.findIndex(function(c){return (u.uid&&c.uid===u.uid)||L(c.email)===L(u.email)||(u.phone&&phoneKey(c.phone)===phoneKey(u.phone));});
    if(idx>=0)appCustomers[idx]=Object.assign({},appCustomers[idx],u); else appCustomers.push(u);
    currentUser=idx>=0?appCustomers[idx]:u; isLoggedIn=true; isAdminLoggedIn=false;
    setJson('userpanel_sg_user',currentUser); setJson('userpanel_sg_customers',appCustomers);
    try{if(typeof saveAll==='function')saveAll();}catch(e){}
    return currentUser;
  }
  async function saveCustomerRemote(u){try{var b=fb();if(b&&typeof b.saveCustomer==='function')await b.saveCustomer(cleanCustomer(u));}catch(e){console.warn('Customer save skipped:',e);}}
  function firebaseErrorMessage(e){
    var code=String(e&&e.code||'');
    if(code.indexOf('email-already-in-use')>-1)return 'এই email দিয়ে account আগে থেকেই আছে. Login করুন অথবা Forgot Password ব্যবহার করুন।';
    if(code.indexOf('invalid-credential')>-1||code.indexOf('wrong-password')>-1||code.indexOf('user-not-found')>-1)return 'Email/phone অথবা password সঠিক নয়।';
    if(code.indexOf('weak-password')>-1)return 'Password কমপক্ষে 6 অক্ষরের হতে হবে।';
    if(code.indexOf('too-many-requests')>-1)return 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।';
    if(code)return 'Firebase error: '+code;
    return 'কাজটি সম্পন্ন করা যায়নি। Internet/Firebase settings check করুন।';
  }

  window.processRegister=async function(){
    var n=S((document.getElementById('reg-name')||{}).value), p=(typeof normalizePhone==='function'?normalizePhone((document.getElementById('reg-phone')||{}).value):S((document.getElementById('reg-phone')||{}).value)), e=L((document.getElementById('reg-email')||{}).value), pw=S((document.getElementById('reg-pass')||{}).value);
    if(!n||!p||!e)return notify('Name, WhatsApp number, email and password are required.','error');
    if(typeof validName==='function'&&!validName(n))return notify('Please enter a valid full name.','error');
    if(typeof validPhone==='function'&&!validPhone(p))return notify('Please enter a valid WhatsApp number.','error');
    if(!emailOk(e))return notify('Please enter a valid email.','error');
    if(pw.length<6)return notify('Password must be at least 6 characters.','error');
    if(findCustomer(e)||findCustomer(p))return notify('Email or phone already exists.','error');
    var b=fb();
    if(!b||typeof b.createEmailAccount!=='function')return notify('Firebase Auth is not ready. Refresh করে আবার চেষ্টা করুন।','error');
    try{
      var au=await b.createEmailAccount(e,pw,{name:n});
      var u=upsertCustomer({id:'email_'+(au&&au.uid||Date.now()),uid:au&&au.uid||'',name:n,phone:p,email:e,provider:'email',profilePhotoUrl:'',photo:'',isEditing:false});
      await saveCustomerRemote(u);
      notify('Account created successfully','success');
      if(typeof renderAuth==='function')renderAuth();
    }catch(err){notify(firebaseErrorMessage(err),'error');}
  };
  try{processRegister=window.processRegister;}catch(e){}

  window.processLogin=async function(){
    var key=S((document.getElementById('log-identifier')||{}).value), pw=S((document.getElementById('log-pass')||{}).value);
    if(!key)return notify('Please enter email/phone and password.','error');
    var known=findCustomer(key), email=emailOk(key)?L(key):L(known&&known.email);
    if(!email)return notify('Phone login needs a saved email on this account. Use email login or reset password.','error');
    var b=fb(); if(!b||typeof b.loginEmailAccount!=='function')return notify('Firebase Auth is not ready. Refresh করে আবার চেষ্টা করুন।','error');
    try{
      var au=await b.loginEmailAccount(email,pw);
      var base=known||{};
      var u=upsertCustomer(Object.assign({},base,{id:base.id||('email_'+(au&&au.uid||Date.now())),uid:au&&au.uid||base.uid||'',name:base.name||(au&&au.displayName)||email.split('@')[0],email:email,phone:base.phone||'',provider:'email'}));
      await saveCustomerRemote(u);
      notify('Logged in successfully','success');
      if(typeof renderAuth==='function')renderAuth();
    }catch(err){notify(firebaseErrorMessage(err),'error');}
  };
  try{processLogin=window.processLogin;}catch(e){}

  window.googleAuthNotice=async function(){
    var b=fb(); if(!b||typeof b.signInWithGoogle!=='function')return notify('Firebase Auth is not ready. Refresh করুন।','error');
    try{
      var g=await b.signInWithGoogle();
      if(!g||!g.email)throw new Error('Google email not found');
      var email=L(g.email), existing=findCustomer(email), mode=(typeof authMode!=='undefined'?authMode:'login');
      if(mode==='login'&&!existing){try{if(typeof b.logoutGoogle==='function')await b.logoutGoogle();}catch(e){} return notify('এই Google email দিয়ে account নেই. আগে Sign Up করুন।','error');}
      var u=upsertCustomer(Object.assign({},existing||{}, {id:(existing&&existing.id)||('google_'+(g.uid||Date.now())),uid:g.uid||'',name:(existing&&existing.name)||g.name||email.split('@')[0],email:email,phone:(existing&&existing.phone)||g.phone||'',provider:'google',profilePhotoUrl:g.profilePhotoUrl||g.photoURL||g.photo||'',photo:g.profilePhotoUrl||g.photoURL||g.photo||''}));
      await saveCustomerRemote(u);
      notify(mode==='register'?'Google account created successfully':'Google login successful','success');
      if(typeof renderAuth==='function')renderAuth();
    }catch(err){console.warn(err);notify('Google login failed.','error');}
  };
  try{googleAuthNotice=window.googleAuthNotice;}catch(e){}

  window.logout=function(){
    try{var b=fb();if(b&&typeof b.logoutGoogle==='function')b.logoutGoogle();}catch(e){}
    isLoggedIn=false; currentUser=null; isAdminLoggedIn=false;
    try{localStorage.removeItem('userpanel_sg_user');localStorage.removeItem('userpanel_sg_admin_until');}catch(e){}
    notify('Logged out successfully','success');
    if(typeof renderAuth==='function')renderAuth();
  };
  try{logout=window.logout;}catch(e){}

  window.openProfileEditV002=function(){
    var u=currentUser||{};
    var photo=(u.profilePhotoUrl||u.photoURL||u.photo)?'<img src="'+escH(u.profilePhotoUrl||u.photoURL||u.photo)+'" style="width:86px;height:86px;border-radius:50%;object-fit:cover;margin:0 auto 12px;display:block" alt="Profile">':'<div style="width:86px;height:86px;border-radius:50%;background:#f3e8ff;color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:34px;margin:0 auto 12px"><i class="fas fa-user"></i></div>';
    var html='<div class="sg-edit-page-v002 page-zoom"><div class="sg-edit-card-v002"><button onclick="renderAuth()" class="sg-page-close-v002"><i class="fas fa-times"></i></button>'+photo+'<h2 class="text-center text-2xl font-black text-gray-800 mb-4">Edit Profile</h2><input id="profile-name-v002" class="inputx mb-3" placeholder="Full Name" value="'+escH(u.name||'')+'"><input id="profile-phone-v002" class="inputx mb-3" placeholder="WhatsApp Number" value="'+escH(u.phone||'')+'"><input id="profile-email-v002" class="inputx mb-3" placeholder="Email Address" value="'+escH(u.email||'')+'"><input id="profile-photo-v002" class="inputx mb-4" placeholder="Profile Photo URL" value="'+escH(u.profilePhotoUrl||u.photoURL||u.photo||'')+'"><button onclick="saveProfileV002()" class="main-btn"><i class="fas fa-save mr-2"></i> Save Changes</button><p class="text-xs text-gray-500 mt-3 text-center">Password change করতে Forgot Password ব্যবহার করুন। Password কখনো localStorage/Firestore-এ save করা হয় না।</p></div></div>';
    if(typeof setApp==='function')setApp(html);else if(typeof app!=='undefined')app.innerHTML=html;
  };
  try{openProfileEditV002=window.openProfileEditV002;}catch(e){}

  window.saveProfileV002=async function(){
    if(!currentUser)return;
    var n=S((document.getElementById('profile-name-v002')||{}).value), p=(typeof normalizePhone==='function'?normalizePhone((document.getElementById('profile-phone-v002')||{}).value):S((document.getElementById('profile-phone-v002')||{}).value)), e=L((document.getElementById('profile-email-v002')||{}).value), ph=S((document.getElementById('profile-photo-v002')||{}).value);
    if(!n||!p||!emailOk(e))return notify('Name, phone and valid email are required.','error');
    var u=upsertCustomer(Object.assign({},currentUser,{name:n,phone:p,email:e,profilePhotoUrl:ph,photo:ph,updatedAtMs:Date.now()}));
    await saveCustomerRemote(u);
    notify('Profile updated','success');
    if(typeof renderAuth==='function')renderAuth();
  };
  try{saveProfileV002=window.saveProfileV002;}catch(e){}

  // Secure password reset; no password display/edit recovery.
  window.sendForgotResetV002=async function(){
    var key=S((document.getElementById('forgot-key-v002')||document.getElementById('forgot-key-v15')||{}).value), box=document.getElementById('forgot-result-v002')||document.getElementById('forgot-result-v15');
    if(!key){if(box)box.innerHTML='<div class="text-red-600 font-bold">Please enter email or phone number.</div>';return;}
    var c=findCustomer(key), email=emailOk(key)?L(key):L(c&&c.email);
    if(!email){if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">No email found for this account.</div>';return;}
    var b=fb(); if(!b||typeof b.sendPasswordReset!=='function'){if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">Firebase reset service is not ready.</div>';return;}
    try{await b.sendPasswordReset(email); if(box)box.innerHTML='<div class="bg-green-50 border border-green-100 rounded-xl p-3 text-green-700 font-bold">Password reset link sent to '+escH(email)+'. Check Inbox/Spam.</div>';}catch(err){if(box)box.innerHTML='<div class="bg-red-50 border border-red-100 rounded-xl p-3 text-red-700 font-bold">'+escH(firebaseErrorMessage(err))+'</div>';}
  };
  try{sendForgotResetV002=window.sendForgotResetV002;}catch(e){}

  // Payment proof image is uploaded through ImgBB; compressed fallback is used only if upload fails.
  function fileToCompressedDataUrl(file){return new Promise(function(resolve,reject){var r=new FileReader();r.onerror=reject;r.onload=function(e){var img=new Image();img.onerror=reject;img.onload=function(){var canvas=document.createElement('canvas'),max=900,w=img.width,h=img.height;if(w>h&&w>max){h=Math.round(h*max/w);w=max;}else if(h>=w&&h>max){w=Math.round(w*max/h);h=max;}canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0,w,h);resolve(canvas.toDataURL('image/jpeg',0.72));};img.src=e.target.result;};r.readAsDataURL(file);});}
  window.readShot=function(input){
    var file=input&&input.files&&input.files[0]; if(!file)return;
    if(!/^image\//.test(file.type||''))return notify('Please upload a valid image screenshot.','error');
    var box=document.getElementById('file-box'), empty=document.getElementById('upload-empty'), ready=document.getElementById('upload-ready'), name=document.getElementById('upload-file-name');
    if(box)box.classList.add('ready'); if(empty)empty.classList.add('hidden'); if(ready)ready.classList.remove('hidden'); if(name)name.textContent='Processing '+file.name+'...';
    window.__sgPaymentProofFile=file; currentScreenshotBase64='';
    window.__sgPaymentProofPromise=(async function(){
      var fallback=await fileToCompressedDataUrl(file), url='';
      currentScreenshotBase64=url||fallback;
      if(name)name.textContent=url?(file.name+' uploaded'):(file.name+' selected');
      notify(url?'Screenshot uploaded':'Screenshot selected','success');
      return currentScreenshotBase64;
    })();
  };
  try{readShot=window.readShot;}catch(e){}

  function blockAdmin(){
    sanitizeMemory();
    if(typeof setApp==='function')setApp('<div class="min-h-full flex items-center justify-center bg-gray-50 p-5"><div class="max-w-md w-full bg-white rounded-3xl border shadow-xl p-6 text-center"><div class="w-16 h-16 mx-auto mb-3 rounded-2xl bg-purple-100 text-primary flex items-center justify-center text-3xl"><i class="fas fa-lock"></i></div><h2 class="text-xl font-black text-gray-800 mb-2">Admin Panel Separated</h2><p class="text-sm text-gray-500 mb-5">This is the customer website only. Use the separate admin build for admin tasks.</p><button onclick="navigate(\'home\')" class="bg-primary text-white rounded-xl px-5 py-3 font-bold">Go Home</button></div></div>');
  }
  window.renderAdmin=blockAdmin; try{renderAdmin=window.renderAdmin;}catch(e){}
  ['addOrder','editOrder','deleteOrder','changeOrderStatus','saveProduct','deleteProduct','addCustomer','saveCustomer','deleteCustomer','saveAdminLogin','saveAdminFinal','saveAdminV17'].forEach(function(fn){window[fn]=function(){notify('Admin function is disabled in customer panel.','info');};try{if(typeof self!=='undefined')self[fn]=window[fn];}catch(e){}});
  var oldNav=null; try{oldNav=window.navigate||navigate;}catch(e){}
  if(typeof oldNav==='function'&&!oldNav.__sgCleanFixedNav){
    var nav=function(v){if(String(v)==='admin'){sanitizeMemory();notify('Admin panel is separated from customer website.','info');return oldNav.call(this,'home');}return oldNav.apply(this,arguments);};
    nav.__sgCleanFixedNav=true; window.navigate=nav; try{navigate=nav;}catch(e){}
  }
  function boot(){sanitizeMemory();try{document.querySelectorAll('[onclick*="admin" i]').forEach(function(el){if(/admin/i.test(el.textContent||el.getAttribute('onclick')||''))el.remove();});}catch(e){}}
  document.addEventListener('DOMContentLoaded',function(){boot();setTimeout(boot,250);setTimeout(boot,1500);},true);
  window.addEventListener('sg-firebase-ready',function(){setTimeout(boot,300);});
  if(document.readyState!=='loading')boot();
  window.sgSecurityCheck=function(){sanitizeMemory();return {version:VERSION,panel:window.SG_PANEL_TYPE,plaintextPasswordsBlocked:true,adminBlocked:true,imgbbHardcoded:false,customers:(Array.isArray(appCustomers)?appCustomers.length:0),firebaseReady:!!fb()};};
})();

/* ================= USER PROFILE + FIREBASE STORAGE READY PATCH =================
   - Profile edit keeps name, phone, email, photo update enabled.
   - Profile photo and payment proof upload use ImgBB when available.
   - Password is changed through Firebase Auth only, never saved in Firestore/localStorage.
   - Email change updates Firebase Auth first; if Auth rejects it, profile email is not silently changed.
*/
(function(){
  'use strict';
  var VERSION='SubGalleryBD_USER_READY_PROFILE_STORAGE_2026_05_10';
  function S(v){return String(v==null?'':v).trim();}
  function L(v){return S(v).toLowerCase();}
  function esc(v){return S(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function phoneKey(v){return S(v).replace(/\D/g,'').replace(/^88/,'').replace(/^0/,'');}
  function validMail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(S(v));}
  function fb(){return window.SG_FIREBASE||null;}
  function note(m,t){try{toast(m,t||'info');}catch(e){try{console.log(m);}catch(x){}}}
  function cleanCustomer(c){
    c=Object.assign({},c||{});
    ['password','pass','adminPassword','adminEmail','admins','secret','token','apiSecret'].forEach(function(k){delete c[k];});
    if(c.email)c.email=L(c.email);
    if(c.phone)c.phone=(typeof normalizePhone==='function'?normalizePhone(c.phone):S(c.phone));
    c.updatedAtMs=Date.now();
    return c;
  }
  function saveLocalUser(u){
    u=cleanCustomer(u);
    try{currentUser=u;isLoggedIn=true;isAdminLoggedIn=false;}catch(e){}
    try{
      appCustomers=Array.isArray(appCustomers)?appCustomers:[];
      var oldEmail=L((currentUser&&currentUser.email)||u.email), pk=phoneKey(u.phone);
      var idx=appCustomers.findIndex(function(c){return (u.uid&&c.uid===u.uid)||String(c.id)===String(u.id)||L(c.email)===oldEmail||L(c.email)===L(u.email)||(pk&&phoneKey(c.phone)===pk);});
      if(idx>=0)appCustomers[idx]=Object.assign({},appCustomers[idx],u); else appCustomers.push(u);
      localStorage.setItem('userpanel_sg_user',JSON.stringify(u));
      localStorage.setItem('userpanel_sg_customers',JSON.stringify(appCustomers.map(cleanCustomer)));
    }catch(e){}
    return u;
  }
  function firebaseMessage(e){
    var code=String(e&&e.code||e&&e.message||'');
    if(code.indexOf('requires-recent-login')>-1)return 'Email/password change করার জন্য current password দিয়ে আবার save করুন অথবা logout করে login করে আবার চেষ্টা করুন।';
    if(code.indexOf('wrong-password')>-1||code.indexOf('invalid-credential')>-1)return 'Current password সঠিক নয়।';
    if(code.indexOf('email-already-in-use')>-1)return 'এই email দিয়ে আগে থেকেই অন্য account আছে।';
    if(code.indexOf('invalid-email')>-1)return 'Email address valid নয়।';
    if(code.indexOf('weak-password')>-1)return 'New password কমপক্ষে 6 characters হতে হবে।';
    if(code.indexOf('storage')>-1)return 'Image upload failed. ImgBB key/network check করুন।';
    return code||'Update failed. Firebase/network check করুন।';
  }
  function compressImage(file,max,quality){
    max=max||1000; quality=quality||0.75;
    return new Promise(function(resolve,reject){
      var r=new FileReader();
      r.onerror=reject;
      r.onload=function(e){
        var img=new Image();
        img.onerror=reject;
        img.onload=function(){
          var w=img.width,h=img.height;
          if(w>h&&w>max){h=Math.round(h*max/w);w=max;} else if(h>=w&&h>max){w=Math.round(w*max/h);h=max;}
          var canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
          canvas.getContext('2d').drawImage(img,0,0,w,h);
          resolve(canvas.toDataURL('image/jpeg',quality));
        };
        img.src=e.target.result;
      };
      r.readAsDataURL(file);
    });
  }
  function setPreview(src){
    var p=document.getElementById('profile-photo-preview-ready');
    if(!p)return;
    if(src){p.outerHTML='<img id="profile-photo-preview-ready" src="'+esc(src)+'" style="width:86px;height:86px;border-radius:50%;object-fit:cover;margin:0 auto 12px;display:block" alt="Profile">';}
  }

  async function sgUploadImageToImgBBReady(file,folder){
    if(!file)throw new Error('No file selected.');
    if(!/^image\//.test(String(file.type||'')))throw new Error('Please select a valid image.');
    var key=S(window.SG_IMGBB_KEY||'');
    if(!key)throw new Error('ImgBB API key missing.');
    var fd=new FormData();
    fd.append('key',key);
    fd.append('image',file);
    fd.append('name',S(folder||'subgallery')+'_'+Date.now());
    var res=await fetch('https://api.imgbb.com/1/upload',{method:'POST',body:fd});
    var data=await res.json().catch(function(){return null;});
    if(!res.ok||!data||!data.success)throw new Error((data&&data.error&&data.error.message)||'ImgBB upload failed.');
    var url=(data.data&&(data.data.url||data.data.display_url||(data.data.image&&data.data.image.url)))||'';
    if(!url)throw new Error('ImgBB did not return image URL.');
    return url;
  }

  window.sgSelectProfilePhotoReady=function(input){
    var file=input&&input.files&&input.files[0]; if(!file)return;
    if(!/^image\//.test(file.type||''))return note('Please select a valid image.','error');
    var label=document.getElementById('profile-photo-label-ready');
    if(label)label.innerHTML='<i class="fas fa-spinner fa-spin"></i> Uploading photo...<input type="file" accept="image/*" onchange="sgSelectProfilePhotoReady(this)">';
    window.__sgProfilePhotoReadyPromise=(async function(){
      var fallback=await compressImage(file,900,0.78), url='';
      setPreview(fallback);
      try{url=await sgUploadImageToImgBBReady(file,'profilePhotos');}catch(e){console.warn('Profile photo ImgBB upload failed; fallback data URL used.',e);}
      window.__sgProfilePhotoReadyUrl=url||fallback;
      setPreview(window.__sgProfilePhotoReadyUrl);
      var manual=document.getElementById('profile-photo-url-ready'); if(manual)manual.value=window.__sgProfilePhotoReadyUrl;
      if(label)label.innerHTML='<i class="fas fa-check-circle"></i> Photo selected<input type="file" accept="image/*" onchange="sgSelectProfilePhotoReady(this)">';
      note(url?'Profile photo uploaded':'Photo selected','success');
      return window.__sgProfilePhotoReadyUrl;
    })().catch(function(e){if(label)label.innerHTML='<i class="fas fa-camera"></i> Upload Profile Photo<input type="file" accept="image/*" onchange="sgSelectProfilePhotoReady(this)">';note(firebaseMessage(e),'error');});
  };

  window.openProfileEditV002=function(){
    var u=currentUser||{};
    window.__sgProfilePhotoReadyUrl=S(u.profilePhotoUrl||u.photoURL||u.photo||'');
    var photo=window.__sgProfilePhotoReadyUrl?'<img id="profile-photo-preview-ready" src="'+esc(window.__sgProfilePhotoReadyUrl)+'" style="width:86px;height:86px;border-radius:50%;object-fit:cover;margin:0 auto 12px;display:block" alt="Profile">':'<div id="profile-photo-preview-ready" style="width:86px;height:86px;border-radius:50%;background:#f3e8ff;color:var(--primary);display:flex;align-items:center;justify-content:center;font-size:34px;margin:0 auto 12px"><i class="fas fa-user"></i></div>';
    var html=''+
      '<div class="sg-edit-page-v002 page-zoom"><div class="sg-edit-card-v002">'+
      '<button onclick="renderAuth()" class="sg-page-close-v002"><i class="fas fa-times"></i></button>'+photo+
      '<h2 class="text-center text-2xl font-black text-gray-800 mb-4">Edit Profile</h2>'+
      '<input id="profile-name-v002" class="inputx mb-3" placeholder="Full Name" value="'+esc(u.name||'')+'">'+
      '<input id="profile-phone-v002" class="inputx mb-3" placeholder="WhatsApp Number" value="'+esc(u.phone||'')+'">'+
      '<input id="profile-email-v002" class="inputx mb-3" placeholder="Email Address" value="'+esc(u.email||'')+'">'+
      '<label id="profile-photo-label-ready" class="sg-photo-upload-box-v005"><i class="fas fa-camera"></i> Upload Profile Photo<input type="file" accept="image/*" onchange="sgSelectProfilePhotoReady(this)"></label>'+
      '<input id="profile-photo-url-ready" class="inputx mb-3" placeholder="Profile Photo URL (optional)" value="'+esc(window.__sgProfilePhotoReadyUrl)+'">'+
      '<div class="bg-gray-50 border rounded-xl p-3 mb-3 text-xs text-gray-600 leading-relaxed">Email বা password change করলে security-এর জন্য current password লাগতে পারে। Password কখনো website database/localStorage-এ save হবে না।</div>'+
      '<input id="profile-current-pass-ready" type="password" class="inputx mb-3" placeholder="Current Password (only for email/password change)">'+
      '<input id="profile-new-pass-ready" type="password" class="inputx mb-3" placeholder="New Password (optional)">'+
      '<input id="profile-confirm-pass-ready" type="password" class="inputx mb-4" placeholder="Confirm New Password">'+
      '<button onclick="saveProfileV002()" class="main-btn"><i class="fas fa-save mr-2"></i> Save Changes</button>'+ 
      '</div></div>';
    if(typeof setApp==='function')setApp(html);else if(typeof app!=='undefined')app.innerHTML=html;
  };
  try{openProfileEditV002=window.openProfileEditV002;}catch(e){}

  window.saveProfileV002=async function(){
    if(!currentUser)return;
    var oldEmail=L(currentUser.email||''), n=S((document.getElementById('profile-name-v002')||{}).value), p=(typeof normalizePhone==='function'?normalizePhone((document.getElementById('profile-phone-v002')||{}).value):S((document.getElementById('profile-phone-v002')||{}).value));
    var e=L((document.getElementById('profile-email-v002')||{}).value), ph=S((document.getElementById('profile-photo-url-ready')||{}).value||window.__sgProfilePhotoReadyUrl||''), curPass=S((document.getElementById('profile-current-pass-ready')||{}).value), newPass=S((document.getElementById('profile-new-pass-ready')||{}).value), conPass=S((document.getElementById('profile-confirm-pass-ready')||{}).value);
    if(!n||!p||!validMail(e))return note('Name, phone and valid email are required.','error');
    if(window.__sgProfilePhotoReadyPromise){try{ph=await window.__sgProfilePhotoReadyPromise||ph;}catch(x){}}
    var b=fb();
    try{
      if(e!==oldEmail){
        if(!b||typeof b.updateUserEmail!=='function')throw new Error('Firebase email update service is not ready.');
        await b.updateUserEmail(e,curPass);
      }
      if(newPass||conPass){
        if(newPass!==conPass)return note('New password and confirm password do not match.','error');
        if(newPass.length<6)return note('New password must be at least 6 characters.','error');
        if(!b||typeof b.updateUserPassword!=='function')throw new Error('Firebase password update service is not ready.');
        await b.updateUserPassword(curPass,newPass);
      }
      if(b&&typeof b.updateUserProfile==='function')await b.updateUserProfile({name:n,photoURL:ph});
    }catch(err){console.warn('Profile auth update failed',err);return note(firebaseMessage(err),'error');}
    var updated=cleanCustomer(Object.assign({},currentUser,{name:n,phone:p,email:e,profilePhotoUrl:ph,photo:ph,photoURL:ph,provider:currentUser.provider||'email'}));
    saveLocalUser(updated);
    try{if(b&&typeof b.saveCustomer==='function')await b.saveCustomer(updated);}catch(x){console.warn('Profile Firestore save failed',x);note('Profile locally updated, but Firebase customer sync failed. Firestore rules check করুন।','error');}
    note(newPass?'Profile and password updated':'Profile updated','success');
    if(typeof renderAuth==='function')renderAuth();
  };
  try{saveProfileV002=window.saveProfileV002;}catch(e){}

  window.readShot=function(input){
    var file=input&&input.files&&input.files[0]; if(!file)return;
    if(!/^image\//.test(file.type||''))return note('Please upload a valid image screenshot.','error');
    var box=document.getElementById('file-box'), empty=document.getElementById('upload-empty'), ready=document.getElementById('upload-ready'), name=document.getElementById('upload-file-name');
    if(box)box.classList.add('ready'); if(empty)empty.classList.add('hidden'); if(ready){ready.classList.remove('hidden');ready.classList.remove('text-green-600');ready.classList.add('text-blue-600');}
    if(name)name.textContent='Uploading '+file.name+'...';
    currentScreenshotBase64='';
    window.__sgPaymentProofPromise=(async function(){
      var fallback=await compressImage(file,1000,0.72), url='';
      try{url=await sgUploadImageToImgBBReady(file,'paymentProofs');}catch(e){console.warn('Payment proof ImgBB upload failed; fallback data URL used.',e);}
      currentScreenshotBase64=url||fallback;
      if(name)name.textContent=url?(file.name+' uploaded'):(file.name+' selected');
      if(ready){ready.classList.remove('text-blue-600');ready.classList.add('text-green-600');}
      note(url?'Payment screenshot uploaded':'Payment screenshot selected','success');
      return currentScreenshotBase64;
    })();
  };
  try{readShot=window.readShot;}catch(e){}

  var previousPlaceOrder=null; try{previousPlaceOrder=window.placeOrder||placeOrder;}catch(e){}
  if(typeof previousPlaceOrder==='function'&&!previousPlaceOrder.__sgReadyWaitUpload){
    var wrapped=async function(){
      if(window.__sgPaymentProofPromise){try{await window.__sgPaymentProofPromise;}catch(e){}}
      return previousPlaceOrder.apply(this,arguments);
    };
    wrapped.__sgReadyWaitUpload=true; window.placeOrder=wrapped; try{placeOrder=wrapped;}catch(e){}
  }

  window.sgReadyPanelCheck=function(){return {version:VERSION,profileEdit:true,profilePhotoUpload:'ImgBB + compressed fallback',emailChange:'Firebase Auth updateEmail',passwordStorage:'blocked',paymentProofUpload:'ImgBB + compressed fallback',firebaseReady:!!fb()};};
})();

/* ================= USER REQUEST PATCH 2026-05-10 =================
   Scope only: product detail layout, stock/delivery alignment, scroll restore,
   mobile footer order, product one-line names, product link copy/deep-link,
   and mobile support button hide on footer.
*/
(function(){
  'use strict';
  var PATCH_VERSION='sg_user_requested_live_fixes_20260510';
  var productReturnState={view:'home',scrollTop:0};

  function S(v){return String(v==null?'':v).trim();}
  function E(v){return (typeof esc==='function'?esc(v):S(v).replace(/[&<>'"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m];}));}
  function A(v){return (typeof attr==='function'?attr(v):E(v).replace(/`/g,'&#96;'));}
  function appRoot(){return document.getElementById('app-content')||(typeof app!=='undefined'?app:null);}
  function fallbackImage(name){return 'https://placehold.co/500x500/f3e8ff/9b2cfa?text='+encodeURIComponent(S(name||'Product').slice(0,12));}
  function appScrollTop(){var r=appRoot();return r?Number(r.scrollTop)||0:0;}
  function restoreScroll(y){
    var r=appRoot(); if(!r)return;
    y=Math.max(0,Number(y)||0);
    var run=function(){try{r.scrollTo({top:y,left:0,behavior:'auto'});}catch(e){r.scrollTop=y;}};
    requestAnimationFrame(run); setTimeout(run,60); setTimeout(run,180); setTimeout(run,420);
  }
  function productKey(p){return encodeURIComponent(S((p&&(p.id||p.firebaseDocId||p.slug))||''));}
  function productLink(p){
    var url=new URL(window.location.href);
    url.search=''; url.hash='';
    url.searchParams.set('product',productKey(p));
    return url.toString();
  }
  function productByKey(key){
    key=decodeURIComponent(S(key));
    var list=(typeof allProducts!=='undefined'&&Array.isArray(allProducts))?allProducts:[];
    return list.find(function(p){return S(p.id)===key||S(p.firebaseDocId)===key||S(p.slug)===key||S(p.name).toLowerCase()===key.toLowerCase();})||
           list.find(function(p){return Number(p.id)===Number(key)&&Number.isFinite(Number(key));})||null;
  }
  function copyText(txt){
    if(navigator.clipboard&&window.isSecureContext){return navigator.clipboard.writeText(txt);}
    return new Promise(function(resolve,reject){
      try{var ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:-9999px';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();resolve();}catch(e){reject(e);}
    });
  }
  window.copyProductLinkSG=function(){
    try{
      var p=(typeof viewProd!=='undefined')?viewProd:null; if(!p)return;
      var url=productLink(p);
      copyText(url).then(function(){ if(typeof toast==='function')toast('Product link copied'); }).catch(function(){ if(typeof prompt==='function')prompt('Copy this product link:',url); });
    }catch(e){ if(typeof err==='function')err('Could not copy product link.'); }
  };

  function descPanel(p){
    var d=S(p&&p.description);
    if(!d)d='No description added for this product yet.';
    return '<div class="border rounded-xl p-4 bg-white shadow-sm mb-4 product-desc-panel-v161 sg-final-desc-panel"><h3 class="font-bold text-gray-800 mb-2 desc-title-v161"><i class="fas fa-align-left text-primary"></i> Description</h3><p class="desc-text text-sm text-gray-600 leading-relaxed">'+E(d)+'</p></div>';
  }
  function deliveryRow(p){
    var stock=(typeof stockBadge==='function')?stockBadge(p):'';
    return '<div class="sg-final-delivery-row text-xs md:text-sm text-green-600 font-bold mb-4"><span class="sg-final-delivery-text"><i class="fas fa-bolt"></i><span>Delivery: 3-5 Mins (Instant)</span></span><span class="sg-final-stock-right">'+stock+'</span></div>';
  }
  function priceBox(orig){
    return '<div class="border bg-purple-50 shadow-sm p-3 rounded-xl mb-3 sg-final-price-row">'+
      '<div class="sg-final-price-left"><p class="text-[10px] text-gray-500 uppercase font-bold">Total Price</p><div id="prod-price" class="text-2xl font-bold text-primary">৳'+Number(viewPrice||0)+(orig>viewPrice?' <span class="text-xs text-gray-400 line-through">৳'+orig+'</span>':'')+'</div></div>'+
      '<button type="button" onclick="copyProductLinkSG()" class="sg-product-copy-btn" aria-label="Copy product link" title="Copy product link"><i class="fas fa-link"></i><span>Copy Link</span></button>'+
      '<div class="sg-final-duration-right text-right"><p class="text-[10px] text-gray-500 uppercase font-bold">Duration</p><div id="prod-duration" class="font-bold text-gray-700">'+E(viewDuration)+'</div></div>'+
      '</div>';
  }
  function suggestionsFor(p){
    var list=((typeof allProducts!=='undefined'&&Array.isArray(allProducts))?allProducts:[]).filter(function(x){return x&&x.cat===p.cat&&String(x.id)!==String(p.id);}).slice(0,6);
    if(!list.length)return '';
    var cards=list.map(function(x){return (typeof productCard==='function')?productCard(x):'';}).join('');
    return '<div class="sg-suggest-wrap mt-4"><h3 class="font-bold text-gray-800 flex items-center gap-2 mb-3"><i class="fas fa-layer-group text-primary"></i>Suggested Products</h3><div class="sg-v2-suggest-grid grid grid-cols-2 md:grid-cols-3 gap-3">'+cards+'</div></div>';
  }

  window.updateProduct=function(){
    var p=(typeof viewProd!=='undefined')?viewProd:null; if(!p)return;
    var img=S(p.imgUrl)||fallbackImage(p.name);
    var variants=((p.variants&&p.variants.length)?p.variants:[{duration:'1 Month',price:p.price}]).map(function(v){return (typeof versionBtn==='function')?versionBtn(v):'<button class="pkg package-option border rounded-lg p-2">'+E(v.duration||'Package')+'</button>';}).join('');
    var orig=p.originalPrice?Math.floor(Number(viewPrice||0)*(Number(p.originalPrice)/(Number(p.price)||Number(viewPrice)||1))):0;
    var wi=(typeof waInfo==='function')?waInfo():{num:'8801837322393',msg:''};
    var sold=p.stockStatus==='soldout', wa=sold?'#':'https://wa.me/'+wi.num+'?text='+wi.msg;
    var el=appRoot(); if(!el)return;
    el.innerHTML=''+
      '<div class="page-zoom bg-white pb-8 min-h-full md:flex md:items-start md:gap-8 md:p-8 product-page-v18 sg-final-product-page">'+
      '<button onclick="productBack()" class="product-close-btn"><i class="fas fa-times"></i></button>'+
      '<div class="product-left-v18 sg-final-product-left"><div class="product-photo-box w-full shrink-0" onclick="openProductImagePreviewV161&&openProductImagePreviewV161(\''+A(img)+'\')"><img src="'+A(img)+'" onerror="this.onerror=null;this.src=\''+A(fallbackImage(p.name))+'\'" loading="eager" alt="'+A(p.name)+'"></div><div class="desktop-desc-v18 sg-final-left-desc">'+descPanel(p)+'</div></div>'+
      '<div class="p-5 md:p-0 product-right-v18 product-detail-col-v161 sg-final-product-right">'+
      '<div class="sg-final-title-row mb-2 border-b pb-3"><h1 class="text-2xl md:text-4xl font-bold text-gray-800 leading-tight">'+E(p.name)+'</h1></div>'+
      deliveryRow(p)+priceBox(orig)+
      '<h3 class="font-bold text-gray-800 flex items-center gap-2 mb-3"><i class="fas fa-box-open text-primary"></i>Select Package</h3><div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">'+variants+'</div>'+
      '<div class="flex flex-col gap-2"><div class="flex gap-2"><button '+(sold?'disabled':'')+' onclick="addToCart(true)" class="flex-1 bg-primary text-white font-bold py-2.5 rounded-lg shadow-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fas fa-bolt"></i> Buy Now</button><button '+(sold?'disabled':'')+' onclick="addToCart(false)" class="flex-1 bg-white text-primary border-2 border-primary font-bold py-2.5 rounded-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fas fa-shopping-cart"></i> Add to Cart</button></div><a id="wa-order-link" href="'+A(wa)+'" '+(sold?'onclick="event.preventDefault();err(&quot;This product is currently sold out.&quot;)"':'')+' target="_blank" rel="noopener noreferrer" class="w-full bg-[#25D366] text-white font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-lg '+(sold?'opacity-50 cursor-not-allowed':'')+'"><i class="fab fa-whatsapp text-xl"></i> Order Via WhatsApp</a></div>'+
      '<div class="mt-4 border-t pt-4"><div class="bg-primary rounded-xl p-2.5 text-white flex items-center justify-between mb-3"><div class="flex items-center gap-3"><div class="w-9 h-9 bg-white text-primary rounded-full flex items-center justify-center"><i class="fas fa-check"></i></div><div><p class="text-[10px] font-bold text-purple-200">We\'re Govt. Certified</p><p class="text-xs font-bold">Digital Business Provider</p></div></div><div class="text-right border-l border-white/30 pl-3"><p class="text-xs font-bold">Secure & Verified</p><p class="text-[10px] text-purple-200">Buy with Confidence</p></div></div><div class="grid grid-cols-3 gap-2 mb-4"><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-shield-alt text-green-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Secure Payment</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-bolt text-yellow-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">Instant Delivery</span></div><div class="border rounded-xl p-2 text-center bg-white shadow-sm"><i class="fas fa-sync text-blue-500 text-xl"></i><span class="block text-[10px] font-bold text-gray-600">24/7 Support</span></div></div>'+suggestionsFor(p)+'</div></div></div>'+(typeof footer==='function'?footer():'');
    try{updateSupportVisibilitySGFinal();}catch(e){}
  };
  try{updateProduct=window.updateProduct;}catch(e){}

  var oldRenderProduct=typeof renderProduct==='function'?renderProduct:null;
  window.renderProduct=function(id){
    try{productReturnState={view:(typeof currentView!=='undefined'&&currentView!=='product'?currentView:'home'),scrollTop:appScrollTop()};}catch(e){}
    if(oldRenderProduct){return oldRenderProduct.apply(this,arguments);} 
    var p=productByKey(id); if(!p){if(typeof navigate==='function')navigate('shop');return;}
    clearInterval(slideTimer); previousView=currentView; currentView='product'; setupLayout('product'); viewProd=p; viewDuration=(p.variants&&p.variants[0]&&p.variants[0].duration)||'1 Month'; viewPrice=(p.variants&&p.variants[0]&&p.variants[0].price)||p.price; updateProduct();
  };
  try{renderProduct=window.renderProduct;}catch(e){}

  window.productBack=function(){
    var target=(productReturnState&&productReturnState.view&&productReturnState.view!=='product')?productReturnState.view:(previousView&&previousView!=='product'?previousView:'home');
    var y=(productReturnState&&Number.isFinite(Number(productReturnState.scrollTop)))?Number(productReturnState.scrollTop):0;
    if(typeof navigate==='function')navigate(target); else if(typeof renderHome==='function')renderHome();
    restoreScroll(y);
  };
  try{productBack=window.productBack;}catch(e){}

  function openDeepLinkProduct(){
    try{
      var params=new URLSearchParams(location.search); var key=params.get('product'); if(!key)return;
      var p=productByKey(key); if(!p)return;
      productReturnState={view:'home',scrollTop:0};
      window.renderProduct(p.id||p.firebaseDocId||key);
    }catch(e){}
  }
  window.addEventListener('sg-firebase-ready',function(){setTimeout(openDeepLinkProduct,850);});
  document.addEventListener('DOMContentLoaded',function(){setTimeout(openDeepLinkProduct,350);setTimeout(openDeepLinkProduct,1400);},true);
  if(document.readyState!=='loading'){setTimeout(openDeepLinkProduct,500);setTimeout(openDeepLinkProduct,1700);}

  function updateSupportVisibilitySGFinal(){
    var help=document.getElementById('help-widget-container'); if(!help)return;
    var hide=false;
    try{hide=hide||!(Object.values(appConfig.plugins||{}).some(function(p){return p&&p.active;}));}catch(e){}
    try{hide=hide||currentView==='admin'||document.body.classList.contains('sg-order-success-active')||!!document.querySelector('.sg-order-success-v5');}catch(e){}
    if(window.innerWidth<768){
      try{hide=hide||currentView==='auth';}catch(e){}
      var footerEl=(appRoot()||document).querySelector('footer');
      var root=appRoot();
      if(footerEl&&root){
        var fr=footerEl.getBoundingClientRect(), rr=root.getBoundingClientRect();
        if(fr.top<=rr.bottom-8)hide=true;
      }
    }
    help.style.display=hide?'none':'flex';
    help.classList.toggle('support-hidden-by-footer',hide);
  }
  window.updateSupportVisibilitySGFinal=updateSupportVisibilitySGFinal;
  try{window.updateSupportVisibilityV161=updateSupportVisibilitySGFinal;updateSupportVisibilityV161=updateSupportVisibilitySGFinal;}catch(e){}
  try{window.updateSupportVisibilityV15=updateSupportVisibilitySGFinal;updateSupportVisibilityV15=updateSupportVisibilitySGFinal;}catch(e){}
  var root=appRoot(); if(root){root.addEventListener('scroll',updateSupportVisibilitySGFinal,{passive:true});}
  window.addEventListener('resize',updateSupportVisibilitySGFinal,{passive:true});
  setInterval(updateSupportVisibilitySGFinal,650);

  function injectFinalCss(){
    if(document.getElementById('sg-user-request-final-css'))return;
    var st=document.createElement('style');
    st.id='sg-user-request-final-css';
    st.textContent='\
      .reveal-card h3,.sg-product-card-v5 h3,.sg-product-card-v006 .sg-product-name-v006,.sg-product-card-v3 h3,.sg-product-card-v2 h3{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;display:block!important;word-break:keep-all!important;overflow-wrap:normal!important;hyphens:none!important;min-height:1.35em!important;}\
      .sg-final-product-page .sg-final-title-row{display:block!important;}\
      .sg-final-product-page h1{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;display:block!important;min-width:0!important;}\
      .sg-final-delivery-row{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:.75rem!important;width:100%!important;white-space:nowrap!important;}\
      .sg-final-delivery-text{display:inline-flex!important;align-items:center!important;gap:.32rem!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;}\
      .sg-final-delivery-text i{display:inline-flex!important;margin:0!important;line-height:1!important;flex-shrink:0!important;}\
      .sg-final-stock-right{margin-left:auto!important;display:inline-flex!important;align-items:center!important;justify-content:flex-end!important;flex-shrink:0!important;}\
      .sg-final-stock-right .stock-badge{display:inline-flex!important;align-items:center!important;gap:.28rem!important;white-space:nowrap!important;}\
      .product-detail-col-v161>.flex.justify-between.items-start .stock-badge{display:none!important;}\
      .sg-final-price-row{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;align-items:center!important;gap:.65rem!important;}\
      .sg-product-copy-btn{width:46px!important;height:46px!important;border-radius:999px!important;border:1px solid rgba(155,44,250,.22)!important;background:#fff!important;color:var(--primary)!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;box-shadow:0 6px 18px rgba(15,23,42,.08)!important;font-weight:900!important;}\
      .sg-product-copy-btn span{display:none!important;}\
      .sg-product-copy-btn i{font-size:18px!important;}\
      .sg-final-left-desc{display:block!important;}\
      .sg-final-product-right>.mt-4 .product-desc-panel-v161:not(.sg-final-desc-panel){display:none!important;}\
      @media(max-width:767px){\
        .sg-final-product-page{display:block!important;}\
        .sg-final-product-left{width:100%!important;}\
        .sg-final-product-right{width:100%!important;}\
        .sg-final-delivery-row{gap:.35rem!important;margin-bottom:.9rem!important;}\
        .sg-final-delivery-text{gap:.22rem!important;font-size:12px!important;}\
        .sg-final-stock-right .stock-badge{font-size:10px!important;padding:.18rem .46rem!important;}\
        .sg-product-copy-btn{width:42px!important;height:42px!important;}\
        .footer-v007-wrap{padding:1.15rem 1.05rem .85rem!important;}\
        .footer-v007-brand{text-align:left!important;}\
        .footer-v007-logo{max-width:175px!important;max-height:62px!important;margin:0 0 .55rem 0!important;object-position:left center!important;}\
        .footer-v007-desc{font-size:12.5px!important;line-height:1.55!important;margin:0 0 .85rem!important;text-align:left!important;}\
        .footer-v007-line{display:block!important;height:1px!important;background:rgba(255,255,255,.16)!important;margin:.75rem 0!important;}\
        .footer-v007-grid{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:.8rem 1.25rem!important;align-items:start!important;text-align:left!important;}\
        .footer-v007-contact-section{grid-column:1/-1!important;grid-row:1!important;border-bottom:1px solid rgba(255,255,255,.16)!important;padding-bottom:.72rem!important;margin-bottom:.08rem!important;text-align:left!important;}\
        .footer-v007-link-section{grid-column:1!important;grid-row:2!important;text-align:left!important;}\
        .footer-v007-cat-section{grid-column:2!important;grid-row:2!important;text-align:left!important;}\
        .footer-v007-section h3,.footer-v005-section-title,.footer-v161-section h3{display:none!important;}\
        .footer-v007-contact{font-size:12.5px!important;line-height:1.4!important;margin:.38rem 0!important;gap:.55rem!important;}\
        .footer-v007-contact i{font-size:13px!important;width:17px!important;min-width:17px!important;}\
        .footer-v007-links,.footer-v007-cats{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:.2rem!important;width:100%!important;}\
        .footer-v007-links button,.footer-v007-cats button{font-size:12.5px!important;line-height:1.35!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;color:#cbd5e1!important;width:100%!important;margin:0!important;padding:.03rem 0!important;}\
        .footer-v007-pay{margin:.85rem auto .25rem!important;border-radius:10px!important;}\
        .footer-v007-bottom{font-size:11.5px!important;line-height:1.55!important;color:#a8adba!important;font-weight:400!important;padding:.75rem .8rem .9rem!important;}\
        .footer-v007-bottom a,.footer-v007-bottom .footer-v161-highlight{font-weight:500!important;color:#c4b5fd!important;text-shadow:none!important;}\
      }\
      @media(min-width:768px){\
        .sg-final-product-left{width:48%!important;max-width:560px!important;flex-shrink:0!important;}\
        .sg-final-product-right{flex:1 1 0%!important;min-width:0!important;}\
        .sg-final-desc-panel{margin-top:1rem!important;}\
        .sg-suggest-wrap .sg-v2-suggest-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;}\
      }';
    document.head.appendChild(st);
  }
  document.addEventListener('DOMContentLoaded',function(){injectFinalCss();setTimeout(updateSupportVisibilitySGFinal,150);},true);
  if(document.readyState!=='loading'){injectFinalCss();setTimeout(updateSupportVisibilitySGFinal,150);}
  window.sgUserRequestedPatchCheck=function(){return {version:PATCH_VERSION,duplicateDescription:'removed-right-side-description',stock:'title-badge-removed-delivery-row-right',copyLink:'enabled-query-product-deeplink',scrollRestore:productReturnState,mobileFooter:'requested-order-headings-hidden',supportFooterHide:'enabled'};};
})();

/* ================= USER REQUEST PATCH V2 2026-05-10 =================
   Scope only: product open top reset + back scroll restore, mobile description position,
   clean ring loading overlay, and same-page refresh/session restore.
*/
(function(){
  'use strict';
  var VERSION='sg_live_issue_fix_v2_20260510';
  var STATE_KEY='sg_user_panel_last_screen_v2';
  var returnState={view:'home',scrollTop:0,productId:''};
  var restoredOnce=false;
  var saveTimer=null;

  function S(v){return String(v==null?'':v).trim();}
  function A(v){try{return (typeof attr==='function'?attr(v):S(v).replace(/[&<>'"`]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;','`':'&#96;'}[m];}));}catch(e){return S(v);}}
  function root(){return document.getElementById('app-content')||(typeof app!=='undefined'?app:null);}
  function current(){try{return S(typeof currentView!=='undefined'?currentView:(window.__sgCurrentScreen||'home'))||'home';}catch(e){return 'home';}}
  function productIdOf(p){return S(p&&(p.id||p.firebaseDocId||p.slug||p.name));}
  function productByAny(key){
    key=decodeURIComponent(S(key));
    var list=(typeof allProducts!=='undefined'&&Array.isArray(allProducts))?allProducts:[];
    return list.find(function(p){return S(p.id)===key||S(p.firebaseDocId)===key||S(p.slug)===key;})||
           list.find(function(p){return S(p.name).toLowerCase()===key.toLowerCase();})||
           list.find(function(p){return Number(p.id)===Number(key)&&Number.isFinite(Number(key));})||null;
  }
  function scrollToY(y){
    var r=root(); if(!r)return; y=Math.max(0,Number(y)||0);
    var run=function(){try{r.scrollTo({top:y,left:0,behavior:'auto'});}catch(e){r.scrollTop=y;}};
    requestAnimationFrame(run); setTimeout(run,40); setTimeout(run,160); setTimeout(run,420); setTimeout(run,780);
  }
  function scrollProductTop(){scrollToY(0); try{var r=root(); if(r)r.classList.add('sg-product-open-top-reset');}catch(e){}}
  function saveScreenState(){
    try{
      var r=root(), v=current(), data={view:v,scrollTop:r?(Number(r.scrollTop)||0):0,productId:'',time:Date.now()};
      if(v==='product'&&typeof viewProd!=='undefined'&&viewProd)data.productId=productIdOf(viewProd);
      sessionStorage.setItem(STATE_KEY,JSON.stringify(data));
    }catch(e){}
  }
  function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(saveScreenState,80);}

  function cleanLoaderHTML(){
    return '<div id="preloader" class="loader-overlay sg-clean-loader-overlay"><div class="loader-content"><div class="rings-wrapper"><div class="ring ring1"></div><div class="ring ring2"></div><div class="ring ring3"></div></div><p class="loading-text">Loading</p></div></div>';
  }
  function replaceLegacyLoader(){
    try{
      var r=root(); if(!r)return;
      var old=r.querySelector('.sg-v3-loading');
      if(old&&!old.querySelector('.sg-clean-loader-overlay'))old.innerHTML=cleanLoaderHTML();
      r.querySelectorAll('.sg-v3-loader-title,.sg-v3-loader-text,.sg-v3-hero-placeholder').forEach(function(x){x.remove();});
    }catch(e){}
  }

  function addMobileDescription(){
    try{
      if(current()!=='product')return;
      var right=document.querySelector('.sg-final-product-right')||document.querySelector('.product-detail-col-v161');
      var left=document.querySelector('.sg-final-left-desc .sg-final-desc-panel')||document.querySelector('.desktop-desc-v18 .product-desc-panel-v161');
      if(!right||!left||right.querySelector('.sg-mobile-right-desc'))return;
      var wrap=document.createElement('div');
      wrap.className='sg-mobile-right-desc';
      wrap.innerHTML=left.outerHTML;
      var sugg=right.querySelector('.sg-suggest-wrap');
      var grid=right.querySelector('.grid.grid-cols-3');
      if(sugg)right.insertBefore(wrap,sugg);
      else if(grid&&grid.parentNode)grid.parentNode.insertBefore(wrap,grid.nextSibling);
      else right.appendChild(wrap);
    }catch(e){}
  }
  function afterProductRender(){
    scrollProductTop();
    setTimeout(addMobileDescription,20); setTimeout(addMobileDescription,180); setTimeout(addMobileDescription,500);
    saveScreenState();
  }

  var oldRenderProduct=null; try{oldRenderProduct=window.renderProduct||renderProduct;}catch(e){}
  if(typeof oldRenderProduct==='function'&&!oldRenderProduct.__sgV2TopWrapped){
    var renderProductV2=function(id){
      try{
        var v=current();
        if(v!=='product')returnState={view:v||'home',scrollTop:(root()?Number(root().scrollTop)||0:0),productId:S(id)};
      }catch(e){}
      var out=oldRenderProduct.apply(this,arguments);
      afterProductRender();
      return out;
    };
    renderProductV2.__sgV2TopWrapped=true;
    window.renderProduct=renderProductV2; try{renderProduct=renderProductV2;}catch(e){}
  }

  var oldProductBack=null; try{oldProductBack=window.productBack||productBack;}catch(e){}
  var productBackV2=function(){
    var target=(returnState&&returnState.view&&returnState.view!=='product')?returnState.view:'home';
    var y=(returnState&&Number.isFinite(Number(returnState.scrollTop)))?Number(returnState.scrollTop):0;
    try{
      if(typeof navigate==='function')navigate(target); else if(typeof renderHome==='function')renderHome();
      scrollToY(y);
      setTimeout(saveScreenState,500);
    }catch(e){ if(typeof oldProductBack==='function')oldProductBack.apply(this,arguments); }
  };
  window.productBack=productBackV2; try{productBack=productBackV2;}catch(e){}

  var oldUpdateProduct=null; try{oldUpdateProduct=window.updateProduct||updateProduct;}catch(e){}
  if(typeof oldUpdateProduct==='function'&&!oldUpdateProduct.__sgV2DescWrapped){
    var updateProductV2=function(){
      var out=oldUpdateProduct.apply(this,arguments);
      replaceLegacyLoader();
      setTimeout(addMobileDescription,20); setTimeout(addMobileDescription,220);
      return out;
    };
    updateProductV2.__sgV2DescWrapped=true;
    window.updateProduct=updateProductV2; try{updateProduct=updateProductV2;}catch(e){}
  }

  function renderSavedView(st){
    var v=S(st&&st.view)||'home', y=Number(st&&st.scrollTop)||0;
    if(v==='product'){
      var p=productByAny(st.productId); if(!p)return false;
      returnState={view:'home',scrollTop:0,productId:productIdOf(p)};
      if(typeof renderProduct==='function')renderProduct(p.id||p.firebaseDocId||p.slug||st.productId);
      scrollProductTop();
      return true;
    }
    try{
      if(v==='shop'&&typeof navigate==='function')navigate('shop');
      else if(v==='cart'&&typeof navigate==='function')navigate('cart');
      else if(v==='auth'&&typeof navigate==='function')navigate('auth');
      else if(v==='about'&&typeof renderAboutPageV002==='function')renderAboutPageV002();
      else if(v==='reseller'&&typeof renderResellerPageV161==='function')renderResellerPageV161();
      else if(v==='blog'&&typeof renderBlogV002==='function')renderBlogV002();
      else if(v==='policy'&&typeof policy==='function'&&st.policyType)policy(st.policyType);
      else if(v==='payment'&&typeof renderPaymentPage==='function')renderPaymentPage();
      else if(typeof navigate==='function')navigate('home'); else if(typeof renderHome==='function')renderHome();
      scrollToY(y);
      return true;
    }catch(e){return false;}
  }
  function restoreSavedScreen(){
    if(restoredOnce)return;
    if(location.search&&new URLSearchParams(location.search).get('product'))return;
    var raw=null, st=null;
    try{raw=sessionStorage.getItem(STATE_KEY);st=raw?JSON.parse(raw):null;}catch(e){}
    if(!st||!st.view||Date.now()-Number(st.time||0)>1000*60*60*12)return;
    if(st.view==='home'&&(!st.scrollTop||Number(st.scrollTop)<20))return;
    if(st.view==='product'&&!productByAny(st.productId))return;
    restoredOnce=renderSavedView(st);
  }

  var oldNavigate=null; try{oldNavigate=window.navigate||navigate;}catch(e){}
  if(typeof oldNavigate==='function'&&!oldNavigate.__sgV2StateWrapped){
    var navV2=function(v){
      var out=oldNavigate.apply(this,arguments);
      try{window.__sgCurrentScreen=v;}catch(e){}
      scheduleSave();
      return out;
    };
    navV2.__sgV2StateWrapped=true;
    window.navigate=navV2; try{navigate=navV2;}catch(e){}
  }

  ['renderAboutPageV002','renderBlogV002','renderResellerPageV161','renderAuth','renderCart','renderShop','renderHome'].forEach(function(fn){
    var old=window[fn];
    if(typeof old==='function'&&!old.__sgV2StateWrapped){
      var wrapped=function(){var out=old.apply(this,arguments); replaceLegacyLoader(); scheduleSave(); return out;};
      wrapped.__sgV2StateWrapped=true;
      window[fn]=wrapped;
      try{ if(fn==='renderHome')renderHome=wrapped; else if(fn==='renderShop')renderShop=wrapped; else if(fn==='renderCart')renderCart=wrapped; else if(fn==='renderAuth')renderAuth=wrapped; }catch(e){}
    }
  });

  function injectCss(){
    if(document.getElementById('sg-live-issues-v2-css'))return;
    var st=document.createElement('style'); st.id='sg-live-issues-v2-css';
    st.textContent='\
      #app-content{scroll-behavior:auto!important;position:relative!important;}\
      .sg-v3-loading{position:absolute!important;inset:0!important;min-height:100%!important;background:rgba(255,255,255,.72)!important;backdrop-filter:blur(7px)!important;-webkit-backdrop-filter:blur(7px)!important;display:flex!important;align-items:center!important;justify-content:center!important;z-index:35!important;padding:0!important;margin:0!important;}\
      body.theme-dark .sg-v3-loading{background:rgba(17,24,39,.76)!important;}\
      .sg-v3-loading+footer{display:none!important;}\
      #app-content .loader-overlay.sg-clean-loader-overlay{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;background:transparent!important;display:flex!important;justify-content:center!important;align-items:center!important;z-index:36!important;font-family:"Segoe UI",Tahoma,Geneva,Verdana,sans-serif!important;transition:opacity .5s ease!important;}\
      .loader-content{display:flex!important;flex-direction:column!important;align-items:center!important;gap:12px!important;}\
      .rings-wrapper{position:relative!important;width:80px!important;height:80px!important;}\
      .ring{position:absolute!important;border-radius:50%!important;background:conic-gradient(currentColor 0deg 90deg,transparent 90deg 120deg,currentColor 120deg 210deg,transparent 210deg 240deg,currentColor 240deg 330deg,transparent 330deg 360deg)!important;-webkit-mask:radial-gradient(closest-side,transparent calc(100% - 5px),black calc(100% - 4px))!important;mask:radial-gradient(closest-side,transparent calc(100% - 5px),black calc(100% - 4px))!important;}\
      .ring1{width:80px!important;height:80px!important;top:0!important;left:0!important;color:var(--primary,#9932CC)!important;animation:spinClockwise 1.5s linear infinite!important;}\
      .ring2{width:60px!important;height:60px!important;top:10px!important;left:10px!important;color:color-mix(in srgb,var(--primary,#9932CC) 78%,#ffffff)!important;animation:spinCounterClockwise 1.2s linear infinite!important;}\
      .ring3{width:40px!important;height:40px!important;top:20px!important;left:20px!important;color:var(--primary,#9932CC)!important;animation:spinClockwise 1s linear infinite!important;}\
      .loading-text{margin:0!important;font-size:21px!important;font-weight:900!important;letter-spacing:2px!important;background:linear-gradient(to left,#000 40%,var(--primary,#9932CC) 50%,#000 60%)!important;background-size:200% auto!important;color:#000!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;animation:shimmerRightToLeft 1.5s linear infinite!important;}\
      body.theme-dark .loading-text{background:linear-gradient(to left,#f8fafc 40%,var(--primary,#a855f7) 50%,#f8fafc 60%)!important;background-size:200% auto!important;-webkit-background-clip:text!important;background-clip:text!important;}\
      @keyframes spinClockwise{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}\
      @keyframes spinCounterClockwise{0%{transform:rotate(0deg)}100%{transform:rotate(-360deg)}}\
      @keyframes shimmerRightToLeft{0%{background-position:200% center}100%{background-position:-200% center}}\
      @media(max-width:767px){.sg-final-left-desc{display:none!important}.sg-mobile-right-desc{display:block!important;margin-top:.75rem!important}.sg-mobile-right-desc .product-desc-panel-v161{margin-bottom:.85rem!important}.sg-final-product-page{align-content:start!important}}\
      @media(min-width:768px){.sg-mobile-right-desc{display:none!important}.sg-final-left-desc{display:block!important}}\
    ';
    document.head.appendChild(st);
  }

  function boot(){injectCss();replaceLegacyLoader();setTimeout(replaceLegacyLoader,80);setTimeout(replaceLegacyLoader,400);}
  document.addEventListener('DOMContentLoaded',function(){boot();setTimeout(restoreSavedScreen,900);setTimeout(restoreSavedScreen,1800);},true);
  window.addEventListener('sg-firebase-ready',function(){setTimeout(restoreSavedScreen,700);setTimeout(restoreSavedScreen,1600);});
  window.addEventListener('beforeunload',saveScreenState);
  window.addEventListener('pagehide',saveScreenState);
  if(root())root().addEventListener('scroll',scheduleSave,{passive:true});
  setInterval(function(){replaceLegacyLoader(); if(root()&&!root().__sgV2ScrollSave){try{root().__sgV2ScrollSave=true;root().addEventListener('scroll',scheduleSave,{passive:true});}catch(e){}}},900);
  if(document.readyState!=='loading'){boot();setTimeout(restoreSavedScreen,900);setTimeout(restoreSavedScreen,1900);}
  window.sgLiveIssueFixV2Check=function(){return {version:VERSION,productOpenTop:'enabled',backScrollRestore:returnState,mobileDescription:'right-side-mobile-only',loader:'blur-ring-theme-aware',samePageRefresh:'sessionStorage restore'};};
})();

/* ================= SAME-PAGE REFRESH POLICY STATE MICRO-PATCH ================= */
(function(){
  'use strict';
  var KEY='sg_user_panel_last_screen_v2';
  function root(){return document.getElementById('app-content')||(typeof app!=='undefined'?app:null);}
  function savePolicyState(){
    try{
      if((typeof currentView!=='undefined'?currentView:'')!=='policy')return;
      var old={}; try{old=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{};}catch(e){}
      old.view='policy'; old.policyType=window.__sgPolicyType||old.policyType||'privacy'; old.scrollTop=root()?Number(root().scrollTop)||0:0; old.time=Date.now();
      sessionStorage.setItem(KEY,JSON.stringify(old));
    }catch(e){}
  }
  var oldPolicy=window.policy;
  if(typeof oldPolicy==='function'&&!oldPolicy.__sgPolicyStateWrapped){
    var wrapped=function(type){window.__sgPolicyType=String(type||'privacy');var out=oldPolicy.apply(this,arguments);setTimeout(savePolicyState,80);return out;};
    wrapped.__sgPolicyStateWrapped=true; window.policy=wrapped; try{policy=wrapped;}catch(e){}
  }
  window.addEventListener('beforeunload',savePolicyState);
  setInterval(savePolicyState,1000);
})();

/* ================= USER REQUEST PATCH V3 2026-05-10 =================
   Scope only: mobile description above Suggested Products, and hold-to-refresh
   with a normal 0.5 second pull/hold before reload.
*/
(function(){
  'use strict';
  var VERSION='sg_mobile_desc_pull_refresh_v4_20260510';
  var installedPull=false;
  function S(v){return String(v==null?'':v).trim();}
  function E(v){
    try{if(typeof esc==='function')return esc(v);}catch(e){}
    return S(v).replace(/[&<>'"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m];});
  }
  function root(){return document.getElementById('app-content')||(typeof app!=='undefined'?app:null);}
  function currentProduct(){try{return (typeof viewProd!=='undefined'&&viewProd)?viewProd:null;}catch(e){return null;}}
  function isProductScreen(){
    try{if((typeof currentView!=='undefined'&&currentView==='product')||window.__sgCurrentScreen==='product')return true;}catch(e){}
    return !!document.querySelector('.sg-final-product-page,.product-page-v18');
  }
  function descHTML(p){
    var d=S(p&&p.description);
    if(!d)d='No description added for this product yet.';
    return '<div class="sg-mobile-right-desc" data-sg-v3="1"><div class="border rounded-xl p-4 bg-white shadow-sm mb-4 product-desc-panel-v161 sg-final-desc-panel"><h3 class="font-bold text-gray-800 mb-2 desc-title-v161"><i class="fas fa-align-left text-primary"></i> Description</h3><p class="desc-text text-sm text-gray-600 leading-relaxed">'+E(d)+'</p></div></div>';
  }
  function ensureMobileDescriptionV3(){
    try{
      if(!isProductScreen())return;
      var p=currentProduct(); if(!p)return;
      document.querySelectorAll('.sg-mobile-right-desc').forEach(function(x){x.remove();});
      var suggestions=document.querySelector('.sg-suggest-wrap');
      var right=document.querySelector('.sg-final-product-right')||document.querySelector('.product-detail-col-v161');
      var holder=null;
      if(suggestions&&suggestions.parentNode){
        suggestions.insertAdjacentHTML('beforebegin',descHTML(p));
        holder=suggestions.previousElementSibling;
      }else{
        holder=right||document.querySelector('.sg-final-product-page');
        if(holder)holder.insertAdjacentHTML('beforeend',descHTML(p));
      }
    }catch(e){try{console.warn('Mobile description restore skipped',e);}catch(x){}}
  }

  var prevUpdate=null; try{prevUpdate=window.updateProduct||updateProduct;}catch(e){}
  if(typeof prevUpdate==='function'&&!prevUpdate.__sgMobileDescV3){
    var updateProductV3=function(){
      var out=prevUpdate.apply(this,arguments);
      setTimeout(ensureMobileDescriptionV3,0);
      setTimeout(ensureMobileDescriptionV3,80);
      setTimeout(ensureMobileDescriptionV3,260);
      setTimeout(ensureMobileDescriptionV3,700);
      return out;
    };
    updateProductV3.__sgMobileDescV3=true;
    window.updateProduct=updateProductV3;
    try{updateProduct=updateProductV3;}catch(e){}
  }
  var prevRenderProduct=null; try{prevRenderProduct=window.renderProduct||renderProduct;}catch(e){}
  if(typeof prevRenderProduct==='function'&&!prevRenderProduct.__sgMobileDescV3){
    var renderProductV3=function(){
      var out=prevRenderProduct.apply(this,arguments);
      setTimeout(ensureMobileDescriptionV3,120);
      setTimeout(ensureMobileDescriptionV3,520);
      return out;
    };
    renderProductV3.__sgMobileDescV3=true;
    window.renderProduct=renderProductV3;
    try{renderProduct=renderProductV3;}catch(e){}
  }

  function interactive(t){return !!(t&&t.closest&&t.closest('input,textarea,select,button,a,.modal,.pay-card,.file-box,#sidebar,.product-close-btn,.sg-product-copy-btn'));}
  function getIndicator(sc){
    var ind=document.getElementById('sg-v4-hold-refresh');
    if(!ind){
      ind=document.createElement('div');
      ind.id='sg-v4-hold-refresh';
      ind.innerHTML='<span></span>';
      (sc||document.body).appendChild(ind);
    }
    return ind;
  }
  function installHoldPullRefresh(){
    if(installedPull)return;
    var sc=root(); if(!sc)return;
    installedPull=true;
    sc.style.overscrollBehaviorY='auto';
    sc.style.webkitOverflowScrolling='touch';
    var ind=getIndicator(sc);
    var startY=0,startT=0,dist=0,pulling=false,ready=false,holdTimer=null;
    function reset(){
      pulling=false;ready=false;dist=0;clearTimeout(holdTimer);holdTimer=null;
      ind.classList.remove('show','ready','loading');
      ind.style.transform='translateX(-50%) translateY(-140%)';
    }
    function setPos(y){
      ind.style.transform='translateX(-50%) translateY('+Math.min(58,Math.max(0,y))+'px)';
    }
    document.addEventListener('touchstart',function(e){
      if(!e.touches||e.touches.length!==1||interactive(e.target)||!sc||sc.scrollTop>1){reset();return;}
      startY=e.touches[0].clientY;startT=Date.now();dist=0;pulling=true;ready=false;
      clearTimeout(holdTimer);
      holdTimer=setTimeout(function(){
        if(pulling&&dist>90){ready=true;ind.classList.add('ready');setPos(56);}
      },350);
      e.stopPropagation();
    },{capture:true,passive:true});
    document.addEventListener('touchmove',function(e){
      if(!pulling||!e.touches)return;
      dist=Math.max(0,e.touches[0].clientY-startY);
      if(dist<=0){reset();return;}
      if(dist>18){ind.classList.add('show');setPos(dist/2.15);}
      if(dist>90&&Date.now()-startT>=350){ready=true;ind.classList.add('ready');setPos(56);}
      e.stopPropagation();
    },{capture:true,passive:true});
    function end(e){
      if(!pulling)return;
      var ok=dist>90&&(Date.now()-startT)>=350;
      clearTimeout(holdTimer);holdTimer=null;pulling=false;ready=false;
      if(e&&e.stopPropagation)e.stopPropagation();
      if(ok){
        ind.classList.add('show','loading');
        ind.classList.remove('ready');
        setPos(56);
        try{if(typeof sessionStorage!=='undefined'&&typeof currentView!=='undefined')sessionStorage.setItem('sg_user_panel_last_screen_v2',JSON.stringify({view:currentView,scrollTop:sc?Number(sc.scrollTop)||0:0,productId:(currentProduct()&&(currentProduct().id||currentProduct().firebaseDocId||currentProduct().slug))||'',time:Date.now()}));}catch(x){}
        setTimeout(function(){location.reload();},260);
      }else{
        reset();
      }
    }
    document.addEventListener('touchend',end,{capture:true,passive:true});
    document.addEventListener('touchcancel',end,{capture:true,passive:true});
  }

  function injectCss(){
    if(document.getElementById('sg-mobile-desc-hold-refresh-v3-css'))return;
    var st=document.createElement('style');
    st.id='sg-mobile-desc-hold-refresh-v3-css';
    st.textContent='\
      #sg-native-refresh,#sg-pull-refresh-v1,#sg-normal-refresh-v2,#sg-v3-refresh-indicator,#sg-v006-refresh,.sg-pull-refresh{display:none!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;}\
      #sg-v4-hold-refresh{position:fixed!important;top:54px!important;left:50%!important;width:38px!important;height:38px!important;border-radius:999px!important;background:#fff!important;box-shadow:0 8px 22px rgba(15,23,42,.18)!important;z-index:99999!important;display:flex!important;align-items:center!important;justify-content:center!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;transform:translateX(-50%) translateY(-140%);transition:transform .16s ease,opacity .16s ease,visibility .16s ease!important;}\
      #sg-v4-hold-refresh.show{opacity:1!important;visibility:visible!important;}\
      #sg-v4-hold-refresh span{width:19px!important;height:19px!important;border-radius:999px!important;border:2.8px solid #e5e7eb!important;border-top-color:var(--primary,#9b2cfa)!important;display:block!important;}\
      #sg-v4-hold-refresh.show span{animation:sgV4HoldSpin .75s linear infinite!important;}\
      #sg-v4-hold-refresh.ready{box-shadow:0 10px 26px rgba(155,44,250,.22)!important;}\
      #sg-v4-hold-refresh.loading span{animation:sgV4HoldSpin .55s linear infinite!important;}\
      @keyframes sgV4HoldSpin{to{transform:rotate(360deg)}}\
      @media(max-width:767px){\
        .sg-mobile-right-desc{display:block!important;margin:1rem 0 .85rem!important;}\
        .sg-mobile-right-desc .product-desc-panel-v161{display:block!important;margin-bottom:.85rem!important;}\
        .sg-final-left-desc,.desktop-desc-v18{display:none!important;}\
      }\
      @media(min-width:768px){\
        .sg-mobile-right-desc{display:none!important;}\
        .sg-final-left-desc,.desktop-desc-v18{display:block!important;}\
      }';
    document.head.appendChild(st);
  }

  function boot(){injectCss();installHoldPullRefresh();setTimeout(ensureMobileDescriptionV3,150);setTimeout(ensureMobileDescriptionV3,650);}
  document.addEventListener('DOMContentLoaded',boot,true);
  if(document.readyState!=='loading')boot();
  setInterval(function(){try{installHoldPullRefresh();ensureMobileDescriptionV3();}catch(e){}},1200);
  window.sgMobileDescHoldRefreshV3Check=function(){return {version:VERSION,mobileDescription:'above-suggested-products-mobile-only',desktopDescription:'unchanged-left-photo-bottom',pullRefresh:'distance>90px and hold>=0.35s; fixed top-down spinner visible'};};
})();

/* ================= NO-JERK SMOOTH TRANSITION PATCH 2026-05-10 =================
   Scope: remove lower-product close/open scroll jerk with a tiny professional transition.
   No full-site heavy animation; only hides the scroll jump, restores position, then fades in.
*/
(function(){
  'use strict';
  var VERSION='sg_no_jerk_smooth_transition_20260510';
  var RETURN_KEY='sg_product_return_no_jerk_v1';
  var transitionTimer=null;

  function S(v){return String(v==null?'':v).trim();}
  function appRoot(){return document.getElementById('app-content')||(typeof app!=='undefined'?app:null);}
  function getView(){try{return S(typeof currentView!=='undefined'?currentView:(window.__sgCurrentScreen||'home'))||'home';}catch(e){return 'home';}}
  function getY(){var r=appRoot();return r?Number(r.scrollTop)||0:0;}
  function hardScroll(y){
    var r=appRoot(); if(!r)return; y=Math.max(0,Number(y)||0);
    var run=function(){try{r.scrollTo({top:y,left:0,behavior:'auto'});}catch(e){r.scrollTop=y;}};
    requestAnimationFrame(run); setTimeout(run,20); setTimeout(run,70); setTimeout(run,160); setTimeout(run,320);
  }
  function beginTransition(){
    try{
      clearTimeout(transitionTimer);
      document.body.classList.add('sg-no-jerk-routing');
      var r=appRoot(); if(r){r.classList.remove('sg-no-jerk-enter');r.classList.add('sg-no-jerk-hidden');}
    }catch(e){}
  }
  function finishTransition(delay){
    clearTimeout(transitionTimer);
    transitionTimer=setTimeout(function(){
      try{
        var r=appRoot();
        if(r){r.classList.remove('sg-no-jerk-hidden');r.classList.add('sg-no-jerk-enter');}
        document.body.classList.remove('sg-no-jerk-routing');
        setTimeout(function(){try{var x=appRoot(); if(x)x.classList.remove('sg-no-jerk-enter');}catch(e){}},360);
      }catch(e){}
    }, typeof delay==='number'?delay:120);
  }
  function saveReturn(id){
    try{
      var v=getView();
      if(v==='product')return;
      var state={view:v||'home',scrollTop:getY(),productId:S(id),time:Date.now()};
      window.__sgNoJerkProductReturn=state;
      if(typeof sessionStorage!=='undefined')sessionStorage.setItem(RETURN_KEY,JSON.stringify(state));
    }catch(e){}
  }
  function readReturn(){
    try{
      if(window.__sgNoJerkProductReturn&&window.__sgNoJerkProductReturn.view)return window.__sgNoJerkProductReturn;
      var raw=(typeof sessionStorage!=='undefined')?sessionStorage.getItem(RETURN_KEY):null;
      return raw?JSON.parse(raw):null;
    }catch(e){return null;}
  }
  function targetFromReturn(st){
    var v=S(st&&st.view)||'home';
    if(v==='product')v='home';
    return v||'home';
  }

  function injectCss(){
    if(document.getElementById('sg-no-jerk-transition-css'))return;
    var st=document.createElement('style');
    st.id='sg-no-jerk-transition-css';
    st.textContent='\
      #app-content{overflow-anchor:none!important;scroll-behavior:auto!important;}\
      #app-content.sg-no-jerk-hidden{opacity:0!important;transform:translateY(8px)!important;transition:opacity .16s ease,transform .16s ease!important;pointer-events:none!important;}\
      #app-content.sg-no-jerk-enter{opacity:1!important;transform:translateY(0)!important;transition:opacity .28s ease,transform .28s ease!important;}\
      body.sg-no-jerk-routing{cursor:default!important;}\
      body.sg-no-jerk-routing *{scroll-behavior:auto!important;}\
      @media (prefers-reduced-motion:reduce){#app-content.sg-no-jerk-hidden,#app-content.sg-no-jerk-enter{transition:none!important;transform:none!important;}}\
    ';
    document.head.appendChild(st);
  }

  var oldRenderProduct=null; try{oldRenderProduct=window.renderProduct||renderProduct;}catch(e){}
  if(typeof oldRenderProduct==='function'&&!oldRenderProduct.__sgNoJerkWrapped){
    var renderProductNoJerk=function(id){
      saveReturn(id);
      beginTransition();
      var out=oldRenderProduct.apply(this,arguments);
      hardScroll(0);
      finishTransition(130);
      return out;
    };
    renderProductNoJerk.__sgNoJerkWrapped=true;
    window.renderProduct=renderProductNoJerk; try{renderProduct=renderProductNoJerk;}catch(e){}
  }

  var oldProductBack=null; try{oldProductBack=window.productBack||productBack;}catch(e){}
  var productBackNoJerk=function(){
    var st=readReturn()||{view:'home',scrollTop:0};
    var target=targetFromReturn(st), y=Number(st.scrollTop)||0;
    beginTransition();
    try{
      if(typeof navigate==='function')navigate(target);
      else if(target==='shop'&&typeof renderShop==='function')renderShop();
      else if(typeof renderHome==='function')renderHome();
      hardScroll(y);
      setTimeout(function(){hardScroll(y);},180);
      finishTransition(210);
    }catch(e){
      try{if(typeof oldProductBack==='function')oldProductBack.apply(this,arguments);}catch(x){}
      finishTransition(220);
    }
  };
  window.productBack=productBackNoJerk; try{productBack=productBackNoJerk;}catch(e){}

  var oldNavigate=null; try{oldNavigate=window.navigate||navigate;}catch(e){}
  if(typeof oldNavigate==='function'&&!oldNavigate.__sgNoJerkWrapped){
    var navigateNoJerk=function(){
      var from=getView(), to=S(arguments[0]||'home');
      var shouldAnimate=from&&to&&from!==to&&from!=='product';
      if(shouldAnimate)beginTransition();
      var out=oldNavigate.apply(this,arguments);
      if(shouldAnimate)finishTransition(90);
      return out;
    };
    navigateNoJerk.__sgNoJerkWrapped=true;
    window.navigate=navigateNoJerk; try{navigate=navigateNoJerk;}catch(e){}
  }

  function boot(){injectCss();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();
  window.sgNoJerkTransitionCheck=function(){return {version:VERSION,returnState:readReturn(),currentView:getView(),scrollTop:getY()};};
})();


/* ================= FOOTER SUPPORT BLACK AREA + 350MS REFRESH FINAL PATCH =================
   Requested changes only:
   - Mobile support button fully hides while footer black area is visible/touched.
   - Pull refresh hold time is 350ms instead of 500ms.
*/
(function(){
  'use strict';
  var VERSION='sg_footer_support_black_touch_refresh_350_v1_20260510';
  var HIDE_CLASS='sg-footer-black-hidden-final';
  var footerTouchActive=false;
  var footerTouchUntil=0;

  function appRoot(){return document.getElementById('app-content') || (typeof app!=='undefined'?app:null);}
  function mobile(){return window.innerWidth<768;}
  function footerEl(){var r=appRoot(); return (r&&r.querySelector&&r.querySelector('footer')) || document.querySelector('#app-content footer, footer');}
  function helpEl(){return document.getElementById('help-widget-container');}
  function pluginsActive(){try{return Object.values(appConfig.plugins||{}).some(function(p){return p&&p.active;});}catch(e){return true;}}
  function inFooterAt(x,y){
    try{
      var el=document.elementFromPoint(x,y);
      return !!(el && el.closest && el.closest('footer'));
    }catch(e){return false;}
  }
  function footerIntersectsScreen(){
    try{
      var f=footerEl(); if(!f||!mobile())return false;
      var fr=f.getBoundingClientRect();
      var root=appRoot();
      var rr=root?root.getBoundingClientRect():{top:0,bottom:window.innerHeight};
      // Hide from the moment the black footer area crosses into the app viewport,
      // and keep hidden through footer info/category/bottom sections.
      return fr.top < rr.bottom-2 && fr.bottom > rr.top+2;
    }catch(e){return false;}
  }
  function shouldHideSupport(){
    var hide=false;
    try{hide=hide||!pluginsActive();}catch(e){}
    try{hide=hide||currentView==='admin'||currentView==='auth'||document.body.classList.contains('sg-order-success-active')||!!document.querySelector('.sg-order-success-v5');}catch(e){}
    if(mobile()){
      hide = hide || footerIntersectsScreen() || footerTouchActive || Date.now()<footerTouchUntil;
    }
    return !!hide;
  }
  function applySupportFooterBlackFix(){
    var h=helpEl(); if(!h)return;
    var hide=shouldHideSupport();
    h.classList.toggle(HIDE_CLASS,hide);
    h.classList.toggle('support-hidden-by-footer',hide);
    if(hide){
      h.style.setProperty('display','none','important');
      h.style.setProperty('opacity','0','important');
      h.style.setProperty('visibility','hidden','important');
      h.style.setProperty('pointer-events','none','important');
    }else{
      h.style.removeProperty('opacity');
      h.style.removeProperty('visibility');
      h.style.removeProperty('pointer-events');
      if(pluginsActive()) h.style.setProperty('display','flex','important');
    }
  }

  function updateTouchState(e){
    if(!mobile()||!e||!e.touches||!e.touches.length){footerTouchActive=false;return;}
    var t=e.touches[0];
    if(inFooterAt(t.clientX,t.clientY)){
      footerTouchActive=true;
      footerTouchUntil=Date.now()+700;
    }else{
      footerTouchActive=false;
    }
    applySupportFooterBlackFix();
  }
  function endTouch(){
    footerTouchActive=false;
    setTimeout(applySupportFooterBlackFix,0);
    setTimeout(applySupportFooterBlackFix,180);
  }

  function injectCss(){
    if(document.getElementById('sg-footer-black-support-hide-css'))return;
    var st=document.createElement('style');
    st.id='sg-footer-black-support-hide-css';
    st.textContent='\
      @media(max-width:767px){\
        #help-widget-container.sg-footer-black-hidden-final,\
        #help-widget-container.support-hidden-by-footer{display:none!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important;transform:translateY(10px)!important;}\
      }\
    ';
    document.head.appendChild(st);
  }

  // Override the older visibility helpers so any previous patch cannot show the button inside footer.
  window.updateSupportVisibilitySGFinal=applySupportFooterBlackFix;
  try{updateSupportVisibilitySGFinal=applySupportFooterBlackFix;}catch(e){}
  try{window.updateSupportVisibilityV161=applySupportFooterBlackFix;updateSupportVisibilityV161=applySupportFooterBlackFix;}catch(e){}
  try{window.updateSupportVisibilityV15=applySupportFooterBlackFix;updateSupportVisibilityV15=applySupportFooterBlackFix;}catch(e){}

  // Improve the same visible pull-refresh indicator for 350ms readiness even if older listeners are still installed.
  (function installRefresh350Assist(){
    if(window.__sgRefresh350AssistInstalled)return;
    window.__sgRefresh350AssistInstalled=true;
    var sc=appRoot();
    var startY=0,startT=0,dist=0,pulling=false;
    function ind(){return document.getElementById('sg-v4-hold-refresh');}
    function setPos(y){var x=ind(); if(x){x.classList.add('show'); x.style.transform='translateX(-50%) translateY('+Math.min(58,Math.max(0,y))+'px)';}}
    function reset(){var x=ind(); if(x){x.classList.remove('ready');}}
    document.addEventListener('touchstart',function(e){
      sc=appRoot();
      if(!mobile()||!sc||!e.touches||e.touches.length!==1||sc.scrollTop>1)return;
      var target=e.target;
      if(target&&target.closest&&target.closest('input,textarea,select,button,a,.modal,.pay-card,.file-box,#sidebar,.product-close-btn,.sg-product-copy-btn,footer'))return;
      startY=e.touches[0].clientY; startT=Date.now(); dist=0; pulling=true; reset();
    },{capture:true,passive:true});
    document.addEventListener('touchmove',function(e){
      if(!pulling||!e.touches||!e.touches.length)return;
      dist=Math.max(0,e.touches[0].clientY-startY);
      if(dist>18)setPos(dist/2.15);
      if(dist>90 && Date.now()-startT>=350){var x=ind(); if(x){x.classList.add('ready'); setPos(56);}}
    },{capture:true,passive:true});
    document.addEventListener('touchend',function(){
      if(!pulling)return;
      var ok=dist>90 && (Date.now()-startT)>=350;
      pulling=false;
      if(ok){
        var x=ind(); if(x){x.classList.add('show','loading');x.classList.remove('ready');x.style.transform='translateX(-50%) translateY(56px)';}
        try{if(typeof sessionStorage!=='undefined'&&typeof currentView!=='undefined')sessionStorage.setItem('sg_user_panel_last_screen_v2',JSON.stringify({view:currentView,scrollTop:sc?Number(sc.scrollTop)||0:0,productId:(typeof currentProduct==='function'&&currentProduct()&&(currentProduct().id||currentProduct().firebaseDocId||currentProduct().slug))||'',time:Date.now()}));}catch(e){}
        setTimeout(function(){location.reload();},240);
      }
    },{capture:true,passive:true});
  })();

  function boot(){
    injectCss();
    applySupportFooterBlackFix();
    var r=appRoot(); if(r&&!r.__sgFooterSupportBlackScroll){r.__sgFooterSupportBlackScroll=true;r.addEventListener('scroll',applySupportFooterBlackFix,{passive:true});}
    document.addEventListener('touchstart',updateTouchState,{capture:true,passive:true});
    document.addEventListener('touchmove',updateTouchState,{capture:true,passive:true});
    document.addEventListener('touchend',endTouch,{capture:true,passive:true});
    window.addEventListener('resize',applySupportFooterBlackFix,{passive:true});
    window.addEventListener('orientationchange',function(){setTimeout(applySupportFooterBlackFix,120);},{passive:true});
    setInterval(applySupportFooterBlackFix,180);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();
  window.sgFooterSupportRefresh350Check=function(){return {version:VERSION,holdMs:350,footerVisible:footerIntersectsScreen(),footerTouchActive:footerTouchActive,hidden:shouldHideSupport()};};
})();
