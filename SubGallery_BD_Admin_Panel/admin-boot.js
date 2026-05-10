/*
  SubGallery BD Admin-only boot
  Purpose: keep the original old admin panel design/flow, but run it as a separate admin panel.
  The customer website shell, bottom navigation, cart/checkout/profile routes are not rendered from this panel.
*/
(function(){
  'use strict';
  window.SG_ADMIN_ONLY_PANEL = true;

  function s(v){ return String(v == null ? '' : v).trim(); }
  function e(v){
    return s(v).replace(/[&<>'"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[m];});
  }
  function a(v){ return e(v).replace(/`/g,'&#96;'); }

  function callIf(name){
    try{ if(typeof window[name] === 'function') return window[name](); }catch(err){}
    try{ if(typeof eval(name) === 'function') return eval(name)(); }catch(err){}
  }

  function ensureAdminConfig(){
    try{ if(typeof ensureAdminsFinal === 'function') ensureAdminsFinal(); }catch(err){}
    try{ if(typeof ensureV17Config === 'function') ensureV17Config(); }catch(err){}
    try{ if(typeof ensureV161Config === 'function') ensureV161Config(); }catch(err){}
    try{ if(typeof ensureV10Config === 'function') ensureV10Config(); }catch(err){}
    try{
      appConfig = appConfig || {};
      appConfig.admins = Array.isArray(appConfig.admins) && appConfig.admins.length
        ? appConfig.admins
        : [{id:1,email:appConfig.adminEmail || 'subgallerybd@gmail.com',password:appConfig.adminPassword || 'Meraz@#12',active:true,isEditing:false}];
      appConfig.adminEmail = appConfig.admins[0].email;
      appConfig.adminPassword = appConfig.admins[0].password;
    }catch(err){}
  }

  function setAdminLayout(){
    try{ if(typeof setupLayout === 'function') setupLayout('admin'); }catch(err){}
    try{
      var root = document.getElementById('app-content');
      if(root){
        root.style.overflowY = 'auto';
        root.style.overflowX = 'hidden';
        root.style.scrollBehavior = 'auto';
      }
    }catch(err){}
  }

  function originalLogo(){
    try{ if(typeof FOOTER_ADMIN_LOGO_V161 !== 'undefined' && FOOTER_ADMIN_LOGO_V161) return FOOTER_ADMIN_LOGO_V161; }catch(err){}
    try{ if(typeof FOOTER_ADMIN_LOGO_V15 !== 'undefined' && FOOTER_ADMIN_LOGO_V15) return FOOTER_ADMIN_LOGO_V15; }catch(err){}
    return 'https://i.postimg.cc/ZqsVzjBp/Picsart-26-05-08-01-35-20-373.png';
  }

  function renderAdminOnlyLogin(){
    ensureAdminConfig();
    setAdminLayout();
    try{ currentView = 'auth'; authMode = 'login'; }catch(err){}
    var root = document.getElementById('app-content');
    if(!root) return;
    root.innerHTML = ''+
      '<div class="admin-panel bg-gray-100 min-h-full">'+
        '<div class="bg-gray-900 text-white p-3 md:px-6 flex justify-between items-center shadow-md sticky top-0 z-50">'+
          '<div class="flex items-center"><img src="'+a(originalLogo())+'" class="admin-logo-head" alt="SubGallery BD"></div>'+
          '<div class="flex items-center gap-2"><button class="text-xs bg-red-600 px-3 py-2 rounded font-bold" onclick="renderAuth()">Admin</button></div>'+
        '</div>'+
        '<div class="p-4 md:p-6 pb-24 max-w-md mx-auto">'+
          '<div class="admin-card mt-6">'+
            '<div class="admin-title"><i class="fas fa-lock text-primary"></i> Admin Login</div>'+
            '<div class="grid gap-3">'+
              '<label class="text-[11px] font-black text-gray-500 uppercase">Email</label>'+
              '<input id="log-identifier" class="w-full border p-3 rounded-xl font-semibold" placeholder="Admin email" autocomplete="username">'+
              '<label class="text-[11px] font-black text-gray-500 uppercase mt-2">Password</label>'+
              '<input id="log-pass" type="password" class="w-full border p-3 rounded-xl font-semibold" placeholder="Admin password" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')processLogin()">'+
              '<button onclick="processLogin()" class="admin-add-btn w-full bg-primary text-white rounded-xl px-5 py-3 font-black mt-3 shadow-lg"><i class="fas fa-right-to-bracket"></i> Login</button>'+
            '</div>'+
          '</div>'+
        '</div>'+
      '</div>';
    try{ root.scrollTo(0,0); }catch(err){}
  }

  function adminOnlyLogout(){
    try{ isAdminLoggedIn = false; }catch(err){}
    try{ currentUser = null; isLoggedIn = false; }catch(err){}
    try{ localStorage.removeItem('sg_admin_until'); localStorage.removeItem('sg_user'); }catch(err){}
    try{ if(typeof toast === 'function') toast('Admin logged out'); }catch(err){}
    renderAdminOnlyLogin();
  }

  function adminOnlyBack(){
    try{ adminTab = 'dashboard'; }catch(err){}
    try{ if(isAdminLoggedIn && typeof renderAdmin === 'function'){ setAdminLayout(); renderAdmin(); return; } }catch(err){}
    renderAdminOnlyLogin();
  }

  function adminOnlyLogin(){
    ensureAdminConfig();
    var id = s((document.getElementById('log-identifier') || {}).value).toLowerCase();
    var pw = s((document.getElementById('log-pass') || {}).value);
    if(!id || !pw){ try{ err('Please enter admin email and password.'); }catch(x){ alert('Please enter admin email and password.'); } return; }
    var admins = [];
    try{ admins = Array.isArray(appConfig.admins) ? appConfig.admins : []; }catch(x){}
    var ok = admins.some(function(ad){ return ad && ad.active !== false && s(ad.email).toLowerCase() === id && s(ad.password) === pw; });
    try{ ok = ok || (s(appConfig.adminEmail).toLowerCase() === id && s(appConfig.adminPassword) === pw); }catch(x){}
    if(!ok){ try{ err('Incorrect admin email or password.'); }catch(x){ alert('Incorrect admin email or password.'); } return; }
    try{ isAdminLoggedIn = true; isLoggedIn = false; currentUser = null; }catch(x){}
    try{ localStorage.removeItem('sg_user'); localStorage.setItem('sg_admin_until', String(Date.now() + 30*24*60*60*1000)); }catch(x){}
    try{ if(typeof toast === 'function') toast('Login successful'); }catch(x){}
    adminOnlyNavigate('admin');
  }

  function adminOnlyNavigate(view){
    ensureAdminConfig();
    setAdminLayout();
    try{
      var until = Number(localStorage.getItem('sg_admin_until') || 0);
      if(until && Date.now() < until) isAdminLoggedIn = true;
    }catch(err){}
    if(view === 'auth' || view === 'login') return renderAdminOnlyLogin();
    if(view !== 'admin') view = 'admin';
    try{
      if(!isAdminLoggedIn) return renderAdminOnlyLogin();
      currentView = 'admin';
      if(typeof renderAdmin === 'function') renderAdmin();
    }catch(err){
      console.error(err);
      renderAdminOnlyLogin();
    }
  }

  // Replace mixed website routes with admin-only behavior.
  try{ renderAuth = renderAdminOnlyLogin; }catch(err){ window.renderAuth = renderAdminOnlyLogin; }
  try{ adminLogout = adminOnlyLogout; }catch(err){ window.adminLogout = adminOnlyLogout; }
  try{ adminBack = adminOnlyBack; }catch(err){ window.adminBack = adminOnlyBack; }
  try{ processLogin = adminOnlyLogin; }catch(err){ window.processLogin = adminOnlyLogin; }
  try{ navigate = adminOnlyNavigate; }catch(err){ window.navigate = adminOnlyNavigate; }

  function bootAdminOnly(){
    ensureAdminConfig();
    try{
      var until = Number(localStorage.getItem('sg_admin_until') || 0);
      if(until && Date.now() < until) isAdminLoggedIn = true;
    }catch(err){}
    adminOnlyNavigate('admin');
  }

  document.addEventListener('DOMContentLoaded', function(){ setTimeout(bootAdminOnly, 0); });
  setTimeout(function(){ if(document.readyState !== 'loading') bootAdminOnly(); }, 80);
})();
