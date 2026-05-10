/*
  SubGallery BD Admin Final Firebase Link Fix
  Scope: admin-panel only.
  - User panel code is untouched.
  - Firebase is the only shared data layer.
  - Fixes product read/edit/delete/save with numeric and Firestore string IDs.
  - Keeps product order stable and mirrors admin changes to site/state + products collection.
*/
(function(){
  'use strict';
  var VERSION = 'admin-final-firebase-link-v10';
  var applyingRemote = false;
  var publishTimer = null;
  var listenersStarted = false;
  var lastSiteHash = '';
  var defaultOrderMap = {};
  var stableOrderCaptured = false;

  function S(v){ return String(v == null ? '' : v).trim(); }
  function L(v){ return S(v).toLowerCase(); }
  function E(v){ try { return (typeof esc === 'function' ? esc(v) : S(v).replace(/[&<>'"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m];})); } catch(e){ return S(v); } }
  function A(v){ try { return (typeof attr === 'function' ? attr(v) : E(v).replace(/`/g,'&#96;')); } catch(e){ return S(v); } }
  function JS(v){ return JSON.stringify(S(v)); }
  function notify(msg, type){ try { if(type === 'error' && typeof err === 'function') err(msg); else if(typeof toast === 'function') toast(msg, type || 'success'); } catch(e){} }
  function bridge(){ return window.SG_FIREBASE || null; }
  function now(){ return Date.now(); }
  function cleanClone(v){ try { return JSON.parse(JSON.stringify(v == null ? null : v)); } catch(e){ return v; } }
  function safeSet(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function normName(v){ return L(v).replace(/&/g,'and').replace(/\+/g,' plus ').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim(); }
  function productKey(p){ p = p || {}; return S(p.firebaseDocId || p.id || p.slug || p.name || p.title || p.productName); }
  function productNameKey(p){ return normName((p || {}).name || (p || {}).title || (p || {}).productName || ''); }
  function sameProduct(a,b){
    if(!a || !b) return false;
    var keysA = [a.firebaseDocId,a.id,a.slug].map(S).filter(Boolean);
    var keysB = [b.firebaseDocId,b.id,b.slug].map(S).filter(Boolean);
    for(var i=0;i<keysA.length;i++){ if(keysB.indexOf(keysA[i])>-1) return true; }
    var na = productNameKey(a), nb = productNameKey(b);
    return !!na && na === nb;
  }
  function findProduct(key){
    key = S(key);
    if(!key) return null;
    return (Array.isArray(allProducts) ? allProducts : []).find(function(p){
      if(!p) return false;
      if([p.firebaseDocId,p.id,p.slug,p.name,p.title,p.productName].map(S).indexOf(key) > -1) return true;
      if(Number.isFinite(Number(key)) && Number.isFinite(Number(p.id)) && Number(p.id) === Number(key)) return true;
      return false;
    }) || null;
  }
  function captureDefaultOrder(){
    if(stableOrderCaptured) return;
    stableOrderCaptured = true;
    try {
      (Array.isArray(allProducts) ? allProducts : []).forEach(function(p, i){
        var nk = productNameKey(p);
        if(nk && defaultOrderMap[nk] == null) defaultOrderMap[nk] = i;
      });
    } catch(e){}
  }
  function finiteNumber(v, fallback){
    var n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }
  function ensureProductIdentity(p, idx){
    p = p || {};
    // Do not force string Firestore IDs into random numeric IDs. Preserve real product id.
    if(p.id == null || S(p.id) === '') {
      if(p.productId != null && S(p.productId)) p.id = p.productId;
      else if(p.firebaseDocId != null && S(p.firebaseDocId)) p.id = p.firebaseDocId;
      else p.id = Date.now() + idx;
    }
    if(!S(p.name)) p.name = S(p.title || p.productName || 'Untitled Product');
    if(!S(p.cat)) p.cat = (Array.isArray(appCategories) && appCategories[0]) || 'Streaming Service';
    p.price = finiteNumber(p.price || p.salePrice || p.basePrice, 0);
    p.originalPrice = finiteNumber(p.originalPrice || p.oldPrice, 0);
    if(!S(p.imgUrl)) p.imgUrl = S(p.image || p.photo || p.thumbnail || p.imageUrl || '');
    if(!S(p.imgUrl) || /placehold\.co|undefined|null|text=/i.test(S(p.imgUrl))) {
      try { if(typeof sgCompleteAdminProducts === 'function') { /* later completion fills better image */ } } catch(e){}
      if(!S(p.imgUrl)) p.imgUrl = 'https://placehold.co/500x500/f3e8ff/9b2cfa?text=' + encodeURIComponent(S(p.name).slice(0,14) || 'Product');
    }
    p.stockStatus = (p.stockStatus === 'soldout' || p.status === 'soldout') ? 'soldout' : 'stock';
    p.description = S(p.description || p.details || p.shortDescription || '');
    if(!Array.isArray(p.variants) || !p.variants.length) {
      p.variants = [{ duration:'1 Month', price:p.price }];
    }
    p.variants = p.variants.map(function(v){ return { duration:S(v && (v.duration || v.packageName || v.name || v.title)) || 'Package', price:finiteNumber(v && (v.price || v.amount), 0) }; }).filter(function(v){ return S(v.duration); });
    var nk = productNameKey(p);
    var order = finiteNumber(p.sortOrder, NaN);
    if(!Number.isFinite(order)) order = finiteNumber(p.order, NaN);
    if(!Number.isFinite(order) && nk && defaultOrderMap[nk] != null) order = defaultOrderMap[nk];
    if(!Number.isFinite(order)) order = 100000 + idx;
    p.sortOrder = order;
    p.order = order;
    p.updatedAtMs = finiteNumber(p.updatedAtMs, p.updatedAtMs || 0);
    return p;
  }
  function normalizeProductsOnly(){
    captureDefaultOrder();
    allProducts = (Array.isArray(allProducts) ? allProducts : []).filter(Boolean).map(ensureProductIdentity);
    // Remove true duplicates by doc/id/name, keeping the most complete record.
    var out = [];
    allProducts.forEach(function(p){
      var i = out.findIndex(function(x){ return sameProduct(x,p); });
      if(i < 0) out.push(p);
      else {
        var old = out[i];
        var merged = Object.assign({}, old, p);
        // Preserve the usable numeric product id when available; keep Firestore doc id too.
        if(Number.isFinite(Number(old.id))) merged.id = old.id;
        if(!S(merged.firebaseDocId) && S(old.firebaseDocId)) merged.firebaseDocId = old.firebaseDocId;
        out[i] = merged;
      }
    });
    allProducts = out.sort(function(a,b){
      var ao = finiteNumber(a && a.sortOrder, 999999), bo = finiteNumber(b && b.sortOrder, 999999);
      return (ao - bo) || S(a && a.name).localeCompare(S(b && b.name));
    });
    try { if(typeof sgCompleteAdminProducts === 'function') sgCompleteAdminProducts('final_link_normalize', false); } catch(e){}
    allProducts = (Array.isArray(allProducts) ? allProducts : []).map(ensureProductIdentity).sort(function(a,b){ return finiteNumber(a.sortOrder,999999)-finiteNumber(b.sortOrder,999999) || S(a.name).localeCompare(S(b.name)); });
  }

  // Replace old normalize because the old function converts Firebase string IDs into random numbers.
  var originalNormalize = (typeof normalize === 'function') ? normalize : null;
  window.normalize = function(){
    try {
      normalizeProductsOnly();
      cart = (Array.isArray(cart) ? cart : []).map(function(i){ var q=Math.min(Math.max(Number(i.qty)||1,1),10), u=Number(i.unitPrice || i.price)||0; return Object.assign({}, i, {qty:q, unitPrice:u, totalLinePrice:q*u}); }).filter(function(i){ return i && (i.id || i.name); });
    } catch(e) {
      if(originalNormalize) try { originalNormalize(); } catch(x){}
    }
  };
  try { normalize = window.normalize; } catch(e){}

  function persistLocal(){
    try { normalizeProductsOnly(); } catch(e){}
    safeSet('sg_products', allProducts || []);
    safeSet('sg_categories', appCategories || []);
    safeSet('sg_categoryData', categoryData || {});
    safeSet('sg_payments', paymentGateways || []);
    safeSet('sg_sliders', appSliders || []);
    safeSet('sg_config', appConfig || {});
    safeSet('sg_orders', adminOrders || []);
    safeSet('sg_customers', appCustomers || []);
    safeSet('sg_carts', window.sgUserCarts || []);
    safeSet('sg_clientData', window.sgClientData || []);
  }
  function statePayload(reason){
    try { if(typeof ensureV10Config === 'function') ensureV10Config(); } catch(e){}
    try { if(typeof ensureV17Config === 'function') ensureV17Config(); } catch(e){}
    normalizeProductsOnly();
    return {
      products: cleanClone(allProducts || []),
      categories: cleanClone(appCategories || []),
      categoryData: cleanClone(categoryData || {}),
      payments: cleanClone(paymentGateways || []),
      sliders: cleanClone(appSliders || []),
      config: cleanClone(appConfig || {}),
      idCounter: (typeof idCounter !== 'undefined' ? idCounter : Date.now()),
      schemaVersion: 'admin-final-firebase-link',
      updatedFrom: reason || VERSION,
      updatedAtMs: now()
    };
  }
  function hashState(payload){
    try { return JSON.stringify({p:(payload.products||[]).map(function(p){return [p.firebaseDocId,p.id,p.name,p.cat,p.price,p.imgUrl,p.stockStatus,p.sortOrder,(p.variants||[]).length];}), c:payload.categories, pay:payload.payments, sl:payload.sliders, cfg:payload.config}); }
    catch(e){ return String(now()); }
  }
  async function publishNow(reason, deletedProduct){
    var b = bridge();
    if(!b || applyingRemote) return false;
    try {
      persistLocal();
      if(deletedProduct && typeof b.deleteProduct === 'function') {
        try { await b.deleteProduct(deletedProduct); } catch(e) { console.warn('Firebase delete product failed', e); }
      }
      var payload = statePayload(reason || 'admin_publish');
      var h = hashState(payload);
      if(h === lastSiteHash && reason !== 'manual' && !deletedProduct) return true;
      lastSiteHash = h;
      if(typeof b.saveSiteState === 'function') await b.saveSiteState(payload);
      if(typeof b.saveProduct === 'function') {
        await Promise.all((allProducts || []).map(function(p){ return b.saveProduct(p).catch(function(e){ console.warn('Firebase product save skipped', e); }); }));
      }
      try { window.SG_ADMIN_FIREBASE_FINAL = Object.assign({}, window.SG_ADMIN_FIREBASE_FINAL || {}, {lastSync:new Date().toISOString(), lastError:null, products:(allProducts||[]).length}); } catch(e){}
      return true;
    } catch(e) {
      console.warn('Final Firebase publish failed:', e);
      try { window.SG_ADMIN_FIREBASE_FINAL = Object.assign({}, window.SG_ADMIN_FIREBASE_FINAL || {}, {lastError:String(e && e.message || e)}); } catch(x){}
      notify('Firebase update failed. Firestore rules/network check করুন।', 'error');
      return false;
    }
  }
  function schedulePublish(reason, delay, deletedProduct){
    if(applyingRemote) return;
    clearTimeout(publishTimer);
    publishTimer = setTimeout(function(){ publishNow(reason || 'admin_auto', deletedProduct); }, typeof delay === 'number' ? delay : 700);
  }

  function mergeProducts(primary, secondary){
    var result = [];
    function add(item, preferIncoming){
      if(!item) return;
      var normalized = ensureProductIdentity(Object.assign({}, item), result.length);
      var i = result.findIndex(function(x){ return sameProduct(x, normalized); });
      if(i < 0) result.push(normalized);
      else {
        var merged = preferIncoming ? Object.assign({}, result[i], normalized) : Object.assign({}, normalized, result[i]);
        if(Number.isFinite(Number(result[i].id))) merged.id = result[i].id;
        if(!S(merged.firebaseDocId) && S(result[i].firebaseDocId)) merged.firebaseDocId = result[i].firebaseDocId;
        result[i] = ensureProductIdentity(merged, i);
      }
    }
    (Array.isArray(primary) ? primary : []).forEach(function(x){ add(x, true); });
    (Array.isArray(secondary) ? secondary : []).forEach(function(x){ add(x, false); });
    return result;
  }
  function applySiteState(state){
    if(!state || typeof state !== 'object') return false;
    applyingRemote = true;
    try {
      var remoteProducts = Array.isArray(state.products) ? state.products : [];
      if(remoteProducts.length >= 1) allProducts = mergeProducts(remoteProducts, allProducts);
      if(Array.isArray(state.categories) && state.categories.length) appCategories = state.categories.map(String);
      if(state.categoryData && typeof state.categoryData === 'object') categoryData = Object.assign({}, categoryData || {}, state.categoryData);
      if(Array.isArray(state.payments)) paymentGateways = state.payments;
      if(Array.isArray(state.sliders)) appSliders = state.sliders;
      if(state.config && typeof state.config === 'object') appConfig = Object.assign({}, appConfig || {}, state.config, {plugins:Object.assign({}, (appConfig && appConfig.plugins) || {}, state.config.plugins || {})});
      if(state.idCounter) idCounter = Math.max(Number(idCounter || 1), Number(state.idCounter || 1));
      persistLocal();
    } finally { applyingRemote = false; }
    return true;
  }
  function applyProducts(products){
    if(!Array.isArray(products) || !products.length) return false;
    applyingRemote = true;
    try {
      // If site/state already has the correct ordered catalog, keep its order and enrich with collection doc ids.
      allProducts = mergeProducts(allProducts, products);
      persistLocal();
    } finally { applyingRemote = false; }
    return true;
  }
  function orderKey(o){ return S(o && (o.firebaseDocId || o.id || o.orderId || o.createdAtMs || o.trxId)); }
  function customerKey(c){ return S(c && (c.firebaseDocId || c.uid || c.email || c.id || c.phone)); }
  function mergeByKey(local, remote, keyFn){
    var map = {}, order = [];
    (Array.isArray(local) ? local : []).forEach(function(x){ var k = keyFn(x) || ('local_' + order.length); if(!map[k]) order.push(k); map[k]=Object.assign({}, x); });
    (Array.isArray(remote) ? remote : []).forEach(function(x){ var k = keyFn(x) || ('remote_' + order.length); if(!map[k]) order.push(k); map[k]=Object.assign({}, map[k] || {}, x, {isEditing:false}); });
    return order.map(function(k){ return map[k]; }).filter(Boolean);
  }
  function applyOrders(rows){ if(!Array.isArray(rows)) return; adminOrders = mergeByKey(adminOrders, rows, orderKey).sort(function(a,b){ return Number(b.createdAtMs || b.id || 0) - Number(a.createdAtMs || a.id || 0); }); safeSet('sg_orders', adminOrders || []); }
  function applyCustomers(rows){ if(!Array.isArray(rows)) return; appCustomers = mergeByKey(appCustomers, rows, customerKey); safeSet('sg_customers', appCustomers || []); }
  function renderAdminSoft(){ try { if(isAdminLoggedIn && currentView === 'admin' && typeof renderAdmin === 'function') renderAdmin(); } catch(e){} }
  async function refreshAllFirebase(reason){
    var b = bridge();
    if(!b) return false;
    try {
      var site = typeof b.loadSiteState === 'function' ? await b.loadSiteState().catch(function(){ return null; }) : null;
      var products = typeof b.loadProducts === 'function' ? await b.loadProducts(2000).catch(function(){ return []; }) : [];
      if(site) applySiteState(site);
      if(products && products.length) applyProducts(products);
      if(typeof b.loadAllUserData === 'function') {
        var ud = await b.loadAllUserData().catch(function(){ return {}; });
        applyOrders(ud.orders || []); applyCustomers(ud.customers || []);
        window.sgUserCarts = ud.carts || []; window.sgClientData = ud.clientData || [];
        safeSet('sg_carts', window.sgUserCarts); safeSet('sg_clientData', window.sgClientData);
      } else if(typeof b.loadInitialData === 'function') {
        var data = await b.loadInitialData().catch(function(){ return {}; });
        applyOrders(data.orders || []); applyCustomers(data.customers || []);
      }
      persistLocal();
      window.SG_ADMIN_FIREBASE_FINAL = {version:VERSION, ready:true, lastLoad:new Date().toISOString(), products:(allProducts||[]).length, orders:(adminOrders||[]).length, customers:(appCustomers||[]).length, lastError:null};
      if(reason !== 'silent') notify('Firebase data refreshed');
      renderAdminSoft();
      return true;
    } catch(e) {
      console.warn('Final Firebase refresh failed:', e);
      window.SG_ADMIN_FIREBASE_FINAL = Object.assign({}, window.SG_ADMIN_FIREBASE_FINAL || {}, {version:VERSION, ready:false, lastError:String(e && e.message || e)});
      if(reason !== 'silent') notify('Firebase data refresh failed. Firestore rules/network check করুন।', 'error');
      return false;
    }
  }
  function startLiveListeners(){
    var b = bridge();
    if(!b || listenersStarted) return;
    listenersStarted = true;
    try { if(typeof b.subscribeSiteState === 'function') b.subscribeSiteState(function(s){ if(s){ applySiteState(s); renderAdminSoft(); } }); } catch(e){ console.warn(e); }
    try { if(typeof b.subscribeProducts === 'function') b.subscribeProducts(function(rows){ if(rows && rows.length){ applyProducts(rows); renderAdminSoft(); } }, 2000); } catch(e){ console.warn(e); }
    try { if(typeof b.subscribeOrders === 'function') b.subscribeOrders(function(rows){ applyOrders(rows || []); renderAdminSoft(); }); } catch(e){ console.warn(e); }
    try { if(typeof b.subscribeCustomers === 'function') b.subscribeCustomers(function(rows){ applyCustomers(rows || []); renderAdminSoft(); }); } catch(e){ console.warn(e); }
  }

  // Product UI/actions: string/numeric ID-safe and Firebase backed.
  window.openProductForm = function(id){
    normalizeProductsOnly();
    if(id == null || S(id) === '') {
      editProductId = null;
      formVariants = [{duration:'1 Month',price:0},{duration:'3 Month',price:0},{duration:'6 Month',price:0},{duration:'1 Year',price:0}];
    } else {
      var p = findProduct(id);
      if(!p) { notify('Product data পাওয়া যায়নি। Firebase refresh করে আবার চেষ্টা করুন।', 'error'); return; }
      editProductId = productKey(p);
      formVariants = Array.isArray(p.variants) && p.variants.length ? cleanClone(p.variants) : [{duration:'1 Month',price:Number(p.price)||0}];
    }
    if(typeof switchAdminTab === 'function') switchAdminTab('product_form');
  };
  try { openProductForm = window.openProductForm; } catch(e){}

  window.fillProductForm = function(){
    var p = findProduct(editProductId);
    if(!p) return;
    try { if(typeof sgCompleteAdminProducts === 'function') sgCompleteAdminProducts('fill_product_form', false); p = findProduct(editProductId) || p; } catch(e){}
    var el = function(id){ return document.getElementById(id); };
    if(el('frm-name')) el('frm-name').value = S(p.name);
    if(el('frm-img')) el('frm-img').value = S(p.imgUrl);
    if(el('frm-orig')) el('frm-orig').value = p.originalPrice || '';
    if(el('frm-price')) el('frm-price').value = p.price || '';
    if(el('frm-cat')) el('frm-cat').value = S(p.cat);
    if(el('frm-desc')) el('frm-desc').value = S(p.description);
    if(el('frm-stock')) el('frm-stock').value = p.stockStatus || 'stock';
  };
  try { fillProductForm = window.fillProductForm; } catch(e){}

  window.saveProduct = function(){
    try { if(typeof syncVars === 'function') syncVars(); } catch(e){}
    var name = S((document.getElementById('frm-name') || {}).value);
    var sale = Number((document.getElementById('frm-price') || {}).value) || Number(formVariants && formVariants[0] && formVariants[0].price) || 0;
    if(!name) return notify('Product name is required.', 'error');
    if(sale < 0) return notify('Sale price cannot be negative.', 'error');
    if(!Array.isArray(formVariants) || !formVariants.length) return notify('At least one package is required.', 'error');
    var existing = editProductId ? findProduct(editProductId) : null;
    var obj = {
      name:name,
      imgUrl:S((document.getElementById('frm-img') || {}).value),
      cat:S((document.getElementById('frm-cat') || {}).value) || ((appCategories || [])[0] || 'Streaming Service'),
      stockStatus:S((document.getElementById('frm-stock') || {}).value) || 'stock',
      price:sale,
      originalPrice:Number((document.getElementById('frm-orig') || {}).value) || 0,
      description:S((document.getElementById('frm-desc') || {}).value),
      variants:cleanClone(formVariants),
      updatedAtMs:now()
    };
    if(existing) {
      Object.assign(existing, obj);
      if(!S(existing.firebaseDocId) && S(editProductId) && !Number.isFinite(Number(editProductId))) existing.firebaseDocId = S(editProductId);
      notify('Product updated successfully');
    } else {
      var maxId = 0; (allProducts || []).forEach(function(p){ maxId = Math.max(maxId, Number(p.id) || 0); });
      obj.id = maxId ? maxId + 1 : Date.now();
      obj.sortOrder = (allProducts || []).length ? Math.max.apply(null, (allProducts || []).map(function(p){ return finiteNumber(p.sortOrder,0); })) + 1 : 0;
      obj.order = obj.sortOrder;
      obj.createdAtMs = now();
      allProducts.push(obj);
      notify('Product added successfully');
    }
    persistLocal();
    schedulePublish('save_product', 150);
    if(typeof switchAdminTab === 'function') switchAdminTab('products');
  };
  try { saveProduct = window.saveProduct; } catch(e){}

  window.deleteProduct = function(id){
    var p = findProduct(id);
    if(!p) return notify('Product not found.', 'error');
    if(!confirm('Delete this product?')) return;
    var deleted = { firebaseDocId:p.firebaseDocId, id:p.id };
    var key = productKey(p), nameKey = productNameKey(p);
    allProducts = (allProducts || []).filter(function(x){ return !(S(productKey(x)) === key || (!!nameKey && productNameKey(x) === nameKey)); });
    persistLocal();
    publishNow('delete_product', deleted).then(function(){ notify('Product deleted'); renderAdminSoft(); });
  };
  try { deleteProduct = window.deleteProduct; } catch(e){}

  window.productsHTML = function(){
    normalizeProductsOnly();
    var list = (allProducts || []).slice();
    try {
      if(typeof currentProductFilterV5 !== 'undefined' && currentProductFilterV5 === 'stock') list = list.filter(function(p){ return p.stockStatus === 'stock'; });
      if(typeof currentProductFilterV5 !== 'undefined' && currentProductFilterV5 === 'soldout') list = list.filter(function(p){ return p.stockStatus === 'soldout'; });
    } catch(e){}
    var h = '<div class="bg-white p-5 rounded-2xl shadow-sm border"><div class="admin-add-wrap mb-5 border-b pb-4 flex items-center justify-between gap-3 flex-wrap"><button onclick="openProductForm()" class="admin-add-btn"><i class="fas fa-plus"></i> Add New Product</button><button onclick="refreshProductsFromFirebaseV006()" class="admin-add-btn sg-refresh-btn-v006"><i class="fas fa-rotate"></i> Refresh</button></div><div id="admin-product-list" class="grid grid-cols-1 md:grid-cols-2 gap-3">';
    list.forEach(function(p){
      var key = productKey(p);
      var img = S(p.imgUrl) || ('https://placehold.co/500x500/f3e8ff/9b2cfa?text=' + encodeURIComponent(S(p.name).slice(0,14)||'Product'));
      h += '<div class="bg-white p-3 rounded-xl shadow-sm border admin-row-flex" data-id="'+A(key)+'"><div class="flex items-center gap-3 flex-1 min-w-0"><div class="drag-handle p-2 text-gray-300 cursor-grab text-lg shrink-0" title="Drag to reorder"><i class="fas fa-grip-vertical"></i></div><img src="'+A(img)+'" onerror="this.onerror=null;this.src=\'https://placehold.co/500x500/f3e8ff/9b2cfa?text=Image\'" class="w-12 h-12 object-cover rounded-lg border bg-gray-50 shrink-0" alt="'+A(p.name)+'"><div class="min-w-0"><p class="text-sm font-bold text-gray-800 truncate">'+E(p.name)+'</p><p class="text-[11px] text-gray-500 mb-1"><span class="bg-purple-50 text-primary px-1.5 py-0.5 rounded mr-1 font-medium">'+E(p.cat)+'</span> Base: ৳'+(Number(p.price)||0)+'</p><span class="admin-product-stock-badge">'+(typeof stockBadge === 'function' ? stockBadge(p) : '')+'</span></div></div><div class="admin-actions-right"><button onclick="event.stopPropagation();openProductForm('+JS(key)+')" class="bg-blue-50 border text-blue-500 w-9 h-9 rounded-lg"><i class="fas fa-edit"></i></button><button onclick="event.stopPropagation();deleteProduct('+JS(key)+')" class="bg-red-50 border text-red-500 w-9 h-9 rounded-lg"><i class="fas fa-trash"></i></button></div></div>';
    });
    return h + '</div></div>';
  };
  try { productsHTML = window.productsHTML; } catch(e){}

  window.initSortable = function(){
    try {
      var el = document.getElementById('admin-product-list');
      if(el && window.Sortable && !el.dataset.sgFinalSortable) {
        el.dataset.sgFinalSortable = '1';
        new Sortable(el, {handle:'.drag-handle', animation:120, ghostClass:'sortable-ghost', onEnd:function(){
          var visibleKeys = [].slice.call(el.children).map(function(ch){ return S(ch.getAttribute('data-id')); }).filter(Boolean);
          if(!visibleKeys.length) return;
          var visibleMap = {};
          (allProducts || []).forEach(function(p){ var k = productKey(p); if(visibleKeys.indexOf(k) > -1) visibleMap[k] = p; });
          var visibleOrdered = visibleKeys.map(function(k){ return visibleMap[k]; }).filter(Boolean);
          var hidden = (allProducts || []).filter(function(p){ return visibleKeys.indexOf(productKey(p)) < 0; });
          allProducts = visibleOrdered.concat(hidden);
          allProducts.forEach(function(p,i){ p.sortOrder = i; p.order = i; });
          persistLocal(); schedulePublish('product_reorder', 200); notify('Product order updated');
        }});
      }
      var cat = document.getElementById('admin-category-list');
      if(cat && window.Sortable && !cat.dataset.sgFinalSortable) {
        cat.dataset.sgFinalSortable = '1';
        new Sortable(cat, {handle:'.drag-handle', animation:120, ghostClass:'sortable-ghost', onEnd:function(e){
          var m = appCategories.splice(e.oldIndex,1)[0]; appCategories.splice(e.newIndex,0,m);
          appCategories.forEach(function(c,i){ categoryData[c] = Object.assign({}, categoryData[c] || {}, {name:c, sortOrder:i, order:i}); });
          persistLocal(); schedulePublish('category_reorder', 200); if(typeof updateSidebarCategories === 'function') updateSidebarCategories(); renderAdminSoft();
        }});
      }
    } catch(e){ console.warn('Sortable final init failed:', e); }
  };
  try { initSortable = window.initSortable; } catch(e){}

  // SaveAll bridge for every non-product admin option: payments, plugins, theme, sliders, footer, website info, menu, admins.
  var oldSaveAll = (typeof saveAll === 'function') ? saveAll : null;
  if(oldSaveAll && !oldSaveAll.__sgFinalFirebaseLinked) {
    var wrappedSaveAll = function(){ var r = oldSaveAll.apply(this, arguments); persistLocal(); schedulePublish('saveAll_final', 650); return r; };
    wrappedSaveAll.__sgFinalFirebaseLinked = true;
    window.saveAll = wrappedSaveAll; try { saveAll = wrappedSaveAll; } catch(e){}
  }

  window.refreshProductsFromFirebaseV006 = function(){ return refreshAllFirebase('manual'); };
  window.refreshAllFirebaseData = function(){ return refreshAllFirebase('manual'); };
  window.syncAllAdminToFirebase = function(){ return publishNow('manual').then(function(ok){ if(ok) notify('Admin data synced to Firebase'); return ok; }); };
  window.sgAdminFinalFirebaseCheck = function(){ return Object.assign({version:VERSION, bridgeReady:!!bridge(), products:(allProducts||[]).length, orders:(adminOrders||[]).length, customers:(appCustomers||[]).length}, window.SG_ADMIN_FIREBASE_FINAL || {}); };

  function boot(){
    captureDefaultOrder();
    persistLocal();
    setTimeout(function(){ normalizeProductsOnly(); renderAdminSoft(); }, 150);
    if(bridge()) { refreshAllFirebase('silent').then(startLiveListeners); }
  }
  window.addEventListener('sg-firebase-ready', function(){ setTimeout(function(){ refreshAllFirebase('silent').then(function(){ startLiveListeners(); schedulePublish('boot_mirror', 2400); }); }, 300); });
  document.addEventListener('DOMContentLoaded', boot, true);
  if(document.readyState !== 'loading') boot();
  setTimeout(function(){ if(bridge()) refreshAllFirebase('silent').then(startLiveListeners); }, 1800);
  setTimeout(function(){ normalizeProductsOnly(); persistLocal(); }, 3200);
})();
