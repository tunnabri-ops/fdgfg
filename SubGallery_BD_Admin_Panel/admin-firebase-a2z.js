/*
  SubGallery BD Admin Firebase A-Z Sync
  Keeps the separated admin panel connected with all data written by the user panel.
*/
(function(){
  'use strict';
  var VERSION = 'admin-firebase-a2z-v1';
  var applyingRemote = false;
  var syncTimer = null;
  var lastStateHash = '';
  var unsubscribers = [];
  var booted = false;
  var state = window.SG_ADMIN_FIREBASE_A2Z = {
    version: VERSION,
    ready: false,
    lastLoad: null,
    lastSync: null,
    lastError: null,
    counts: { products: 0, orders: 0, customers: 0, carts: 0, clientData: 0 }
  };

  function S(v){ return String(v == null ? '' : v).trim(); }
  function L(v){ return S(v).toLowerCase(); }
  function log(){ try{ console.log.apply(console, ['[SubGallery Admin Firebase A-Z]'].concat([].slice.call(arguments))); }catch(e){} }
  function warn(){ try{ console.warn.apply(console, ['[SubGallery Admin Firebase A-Z]'].concat([].slice.call(arguments))); }catch(e){} }
  function toastOk(msg){ try{ if(typeof toast === 'function') toast(msg || 'Firebase updated'); }catch(e){} }
  function toastBad(msg){ try{ if(typeof err === 'function') err(msg || 'Firebase sync failed'); else if(typeof toast === 'function') toast(msg || 'Firebase sync failed','error'); }catch(e){} }
  function bridge(){ return window.SG_FIREBASE || null; }
  function now(){ return Date.now(); }
  function clone(v){ try{ return JSON.parse(JSON.stringify(v == null ? null : v)); }catch(e){ return v; } }
  function safeSet(key,val){ try{ localStorage.setItem(key, JSON.stringify(val)); }catch(e){} }
  function cleanRuntime(value){
    if(value == null) return value;
    if(Array.isArray(value)) return value.map(cleanRuntime);
    if(typeof value === 'object'){
      var out = {};
      Object.keys(value).forEach(function(k){
        if(k === 'isEditing') return;
        if(typeof value[k] === 'function') return;
        out[k] = cleanRuntime(value[k]);
      });
      return out;
    }
    return value;
  }
  function productKey(p){
    p = p || {};
    return L(p.firebaseDocId || p.id || p.slug || p.name || p.title || p.productName || '');
  }
  function orderKey(o){
    o = o || {};
    return L(o.firebaseDocId || o.id || o.orderId || o.createdAtMs || o.trxId || '');
  }
  function customerKey(c){
    c = c || {};
    return L(c.firebaseDocId || c.uid || c.email || c.id || c.phone || '');
  }
  function itemKey(x){ return L((x||{}).firebaseDocId || (x||{}).id || (x||{}).ownerId || (x||{}).clientId || ''); }
  function mergeList(local, incoming, keyFn){
    var map = {}, order = [];
    (Array.isArray(local) ? local : []).forEach(function(item){
      if(!item) return;
      var k = keyFn(item) || ('local_' + order.length + '_' + Math.random());
      if(!map[k]) order.push(k);
      map[k] = Object.assign({}, item);
    });
    (Array.isArray(incoming) ? incoming : []).forEach(function(item){
      if(!item) return;
      var k = keyFn(item) || ('remote_' + order.length + '_' + Math.random());
      if(!map[k]) order.push(k);
      map[k] = Object.assign({}, map[k] || {}, item, { isEditing: false });
    });
    return order.map(function(k){ return map[k]; }).filter(Boolean);
  }
  function sortProducts(){
    try{
      allProducts = (Array.isArray(allProducts) ? allProducts : []).sort(function(a,b){
        return (Number(a.sortOrder ?? a.order ?? 999999) - Number(b.sortOrder ?? b.order ?? 999999)) || S(a.name).localeCompare(S(b.name));
      });
    }catch(e){}
  }
  function localPersist(){
    try{ if(typeof normalize === 'function') normalize(); }catch(e){}
    try{ if(typeof sgCompleteAdminProducts === 'function') sgCompleteAdminProducts('a2z_local_persist', false); }catch(e){}
    sortProducts();
    try{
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
    }catch(e){}
  }
  function statePayload(reason){
    try{ if(typeof ensureV10Config === 'function') ensureV10Config(); }catch(e){}
    try{ if(typeof ensureV17Config === 'function') ensureV17Config(); }catch(e){}
    try{ if(typeof sgCompleteAdminProducts === 'function') sgCompleteAdminProducts('a2z_payload', false); }catch(e){}
    return cleanRuntime({
      products: allProducts || [],
      categories: appCategories || [],
      categoryData: categoryData || {},
      payments: paymentGateways || [],
      sliders: appSliders || [],
      config: appConfig || {},
      idCounter: (typeof idCounter !== 'undefined' ? idCounter : Date.now()),
      schemaVersion: 'admin-v9-a2z-firebase',
      updatedFrom: reason || VERSION,
      updatedAtMs: now()
    });
  }
  function hashPayload(payload){
    try{
      return JSON.stringify({
        products: (payload.products||[]).map(function(p){return [p.firebaseDocId,p.id,p.name,p.cat,p.price,p.imgUrl,p.stockStatus,(p.variants||[]).length,p.sortOrder,p.order];}),
        categories: payload.categories,
        payments: payload.payments,
        sliders: payload.sliders,
        config: payload.config,
        idCounter: payload.idCounter
      });
    }catch(e){ return String(now()); }
  }
  function applySiteState(remote){
    if(!remote || typeof remote !== 'object') return false;
    applyingRemote = true;
    var changed = false;
    try{
      if(Array.isArray(remote.products) && remote.products.length){ allProducts = mergeList(allProducts, remote.products, productKey); changed = true; }
      if(Array.isArray(remote.categories) && remote.categories.length){ appCategories = remote.categories.map(String); changed = true; }
      if(remote.categoryData && typeof remote.categoryData === 'object'){ categoryData = Object.assign({}, categoryData || {}, remote.categoryData); changed = true; }
      if(Array.isArray(remote.payments)){ paymentGateways = remote.payments; changed = true; }
      if(Array.isArray(remote.sliders)){ appSliders = remote.sliders; changed = true; }
      if(remote.config && typeof remote.config === 'object'){
        appConfig = Object.assign({}, appConfig || {}, remote.config, { plugins: Object.assign({}, (appConfig && appConfig.plugins) || {}, remote.config.plugins || {}) });
        changed = true;
      }
      if(remote.idCounter) idCounter = Math.max(Number(idCounter || 1), Number(remote.idCounter || 1));
      localPersist();
      state.counts.products = (allProducts || []).length;
    }catch(e){ warn('applySiteState failed', e); state.lastError = String(e && e.message || e); }
    applyingRemote = false;
    return changed;
  }
  function applyProducts(remoteProducts){
    if(!Array.isArray(remoteProducts)) return false;
    applyingRemote = true;
    try{
      allProducts = mergeList(allProducts, remoteProducts, productKey);
      localPersist();
      state.counts.products = (allProducts || []).length;
    }catch(e){ warn('applyProducts failed', e); state.lastError = String(e && e.message || e); }
    applyingRemote = false;
    return true;
  }
  function applyOrders(remoteOrders){
    if(!Array.isArray(remoteOrders)) return false;
    applyingRemote = true;
    try{
      adminOrders = mergeList(adminOrders, remoteOrders, orderKey).sort(function(a,b){ return Number(b.createdAtMs || b.id || 0) - Number(a.createdAtMs || a.id || 0); });
      localPersist(); state.counts.orders = (adminOrders || []).length;
    }catch(e){ warn('applyOrders failed', e); state.lastError = String(e && e.message || e); }
    applyingRemote = false;
    return true;
  }
  function applyCustomers(remoteCustomers){
    if(!Array.isArray(remoteCustomers)) return false;
    applyingRemote = true;
    try{
      appCustomers = mergeList(appCustomers, remoteCustomers, customerKey);
      localPersist(); state.counts.customers = (appCustomers || []).length;
    }catch(e){ warn('applyCustomers failed', e); state.lastError = String(e && e.message || e); }
    applyingRemote = false;
    return true;
  }
  function applyCarts(remoteCarts){
    window.sgUserCarts = Array.isArray(remoteCarts) ? remoteCarts : [];
    state.counts.carts = window.sgUserCarts.length;
    safeSet('sg_carts', window.sgUserCarts);
    return true;
  }
  function applyClientData(remoteClientData){
    window.sgClientData = Array.isArray(remoteClientData) ? remoteClientData : [];
    state.counts.clientData = window.sgClientData.length;
    safeSet('sg_clientData', window.sgClientData);
    return true;
  }
  function renderIfAdmin(){
    try{
      if(window.SG_ADMIN_ONLY_PANEL && typeof isAdminLoggedIn !== 'undefined' && isAdminLoggedIn && typeof renderAdmin === 'function') renderAdmin();
    }catch(e){}
  }
  async function refreshAll(reason){
    var b = bridge();
    if(!b) return false;
    try{
      var sitePromise = typeof b.loadSiteState === 'function' ? b.loadSiteState().catch(function(){ return null; }) : Promise.resolve(null);
      var productPromise = typeof b.loadProducts === 'function' ? b.loadProducts(1600).catch(function(){ return []; }) : Promise.resolve([]);
      var userDataPromise = typeof b.loadAllUserData === 'function' ? b.loadAllUserData().catch(function(){ return {}; }) : Promise.resolve({});
      var site = await sitePromise;
      if(site) applySiteState(site);
      var products = await productPromise;
      if(products && products.length) applyProducts(products);
      var userData = await userDataPromise;
      applyOrders(userData.orders || []);
      applyCustomers(userData.customers || []);
      applyCarts(userData.carts || []);
      applyClientData(userData.clientData || []);
      state.ready = true;
      state.lastLoad = new Date().toISOString();
      localPersist();
      if(reason !== 'silent') renderIfAdmin();
      return true;
    }catch(e){
      warn('refreshAll failed', e);
      state.lastError = String(e && e.message || e);
      return false;
    }
  }
  async function syncAll(reason, silent){
    var b = bridge();
    if(!b || applyingRemote) return false;
    try{
      localPersist();
      var payload = statePayload(reason || 'admin_manual_sync');
      var h = hashPayload(payload);
      if(h === lastStateHash && reason !== 'manual') return true;
      lastStateHash = h;
      if(typeof b.publishFullState === 'function') await b.publishFullState(payload);
      else if(typeof b.saveSiteState === 'function') await b.saveSiteState(payload);
      if(typeof b.saveProduct === 'function'){
        await Promise.all((allProducts || []).slice(0, 1600).map(function(p){ return b.saveProduct(cleanRuntime(p)).catch(function(e){ warn('product mirror skipped', e); }); }));
      }
      state.lastSync = new Date().toISOString();
      state.counts.products = (allProducts || []).length;
      state.counts.orders = (adminOrders || []).length;
      state.counts.customers = (appCustomers || []).length;
      if(!silent) toastOk('Firebase updated successfully');
      return true;
    }catch(e){
      warn('syncAll failed', e);
      state.lastError = String(e && e.message || e);
      if(!silent) toastBad('Firebase update failed. Check rules/network.');
      return false;
    }
  }
  function scheduleSync(reason, delay){
    if(applyingRemote) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function(){ syncAll(reason || 'admin_auto_sync', true); }, typeof delay === 'number' ? delay : 800);
  }
  function installSaveAllHook(){
    if(window.__sgFirebaseA2ZSaveAllHook) return;
    if(typeof saveAll !== 'function') return;
    window.__sgFirebaseA2ZSaveAllHook = true;
    var previous = saveAll;
    saveAll = function(){
      var result = previous.apply(this, arguments);
      scheduleSync('saveAll_a2z', 750);
      return result;
    };
  }
  function hookAction(name){
    try{
      var fn = window[name] || (typeof eval(name) === 'function' ? eval(name) : null);
      if(typeof fn !== 'function' || fn.__sgA2ZHooked) return;
      var wrapped = function(){
        var r = fn.apply(this, arguments);
        try{
          if(r && typeof r.then === 'function') r.then(function(){ scheduleSync(name + '_a2z', 350); }).catch(function(){});
          else scheduleSync(name + '_a2z', 350);
        }catch(e){}
        return r;
      };
      wrapped.__sgA2ZHooked = true;
      window[name] = wrapped;
      try{ eval(name + ' = window[name]'); }catch(e){}
    }catch(e){}
  }
  function installActionHooks(){
    [
      'saveProduct','deleteProduct','addCategory','editCategory','deleteCategory','savePayment','togglePayment','deletePayment','addPayment',
      'savePlugin','togglePlugin','deletePlugin','addPlugin','setTheme','addSlider','deleteSlider','saveFooterContact','deleteFooterContact',
      'saveFooterPolicy','toggleFooterPolicy','deleteFooterPolicy','addFooterPolicy','saveSiteInfoV15','saveSiteInfo','saveMenuItemV10',
      'deleteMenuItemV10','saveAdminV10','toggleAdminV10','deleteAdminV10','saveCustomer','deleteCustomer','changeOrderStatus','deleteOrder','editOrder'
    ].forEach(hookAction);
  }
  function installLiveListeners(){
    var b = bridge();
    if(!b || window.__sgFirebaseA2ZListeners) return;
    window.__sgFirebaseA2ZListeners = true;
    try{ if(typeof b.subscribeSiteState === 'function') unsubscribers.push(b.subscribeSiteState(function(x){ if(x){ applySiteState(x); renderIfAdmin(); } })); }catch(e){ warn(e); }
    try{ if(typeof b.subscribeProducts === 'function') unsubscribers.push(b.subscribeProducts(function(x){ applyProducts(x || []); renderIfAdmin(); }, 1600)); }catch(e){ warn(e); }
    try{ if(typeof b.subscribeOrders === 'function') unsubscribers.push(b.subscribeOrders(function(x){ applyOrders(x || []); renderIfAdmin(); })); }catch(e){ warn(e); }
    try{ if(typeof b.subscribeCustomers === 'function') unsubscribers.push(b.subscribeCustomers(function(x){ applyCustomers(x || []); renderIfAdmin(); })); }catch(e){ warn(e); }
    try{ if(typeof b.subscribeCarts === 'function') unsubscribers.push(b.subscribeCarts(function(x){ applyCarts(x || []); })); }catch(e){ warn(e); }
    try{ if(typeof b.subscribeClientData === 'function') unsubscribers.push(b.subscribeClientData(function(x){ applyClientData(x || []); })); }catch(e){ warn(e); }
  }

  window.refreshAllFirebaseData = async function(){
    var ok = await refreshAll('manual');
    if(ok) toastOk('Firebase data refreshed'); else toastBad('Firebase data refresh failed');
    return ok;
  };
  window.syncAllAdminToFirebase = async function(){ return syncAll('manual', false); };
  window.sgFirebaseA2ZCheck = async function(){
    var b = bridge();
    var diag = null;
    try{ if(b && typeof b.runFullDiagnostic === 'function') diag = await b.runFullDiagnostic(); }catch(e){ diag = { error: String(e && e.message || e) }; }
    return Object.assign({}, state, { bridgeReady: !!b, bridgeStatus: window.SG_FIREBASE_STATUS || null, diagnostic: diag });
  };

  function start(){
    if(booted) return;
    booted = true;
    installSaveAllHook();
    installActionHooks();
    refreshAll('silent').then(function(){ installLiveListeners(); scheduleSync('a2z_boot_mirror', 2200); });
    setTimeout(installActionHooks, 1200);
    setTimeout(function(){ refreshAll('silent'); }, 2500);
  }
  window.addEventListener('sg-firebase-ready', function(){ setTimeout(start, 300); });
  document.addEventListener('DOMContentLoaded', function(){ installSaveAllHook(); installActionHooks(); if(bridge()) setTimeout(start, 500); }, true);
  setTimeout(function(){ if(bridge()) start(); }, 1600);
})();
