/*
  SubGalleryBD Firebase Admin Bridge v8
  Admin-facing Firebase access only: site/product/order/customer admin read-write methods.
  Only admin read/write methods are exposed here.
*/
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getAnalytics, isSupported as analyticsIsSupported } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-analytics.js";
import {
  getFirestore, initializeFirestore, collection, doc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, onSnapshot,
  query, orderBy, limit, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDog79mc0K8GGG2X8bzyUNWLT5WcIoL1eM",
  authDomain: "subgallery-bd01.firebaseapp.com",
  projectId: "subgallery-bd01",
  storageBucket: "subgallery-bd01.firebasestorage.app",
  messagingSenderId: "401590431864",
  appId: "1:401590431864:web:5d9392d760c65a4e113d8d",
  measurementId: "G-Q2C0NZFYFT"
};

const app = initializeApp(firebaseConfig);
let db;
try { db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true, useFetchStreams: false }); }
catch (e) { db = getFirestore(app); }
let analytics = null;
analyticsIsSupported().then((supported) => { if (supported) analytics = getAnalytics(app); }).catch(() => {});

const status = { sdkLoaded: true, bridgeVersion: "ADMIN-V9-A2Z-FIREBASE", projectId: firebaseConfig.projectId, firestoreReady: false, lastAction: "SDK loaded", lastError: null };
function expose() { window.SG_FIREBASE_STATUS = { ...status }; }
function firebaseErrorInfo(error) {
  const code = String(error?.code || error?.name || "unknown");
  const message = String(error?.message || error || "Unknown Firebase error");
  let reason = "Unknown Firebase error.";
  if (/permission-denied|Missing or insufficient permissions/i.test(code + " " + message)) reason = "Firestore Security Rules denied this admin panel.";
  else if (/not-found|database.*not.*found|cloud firestore api/i.test(message)) reason = "Cloud Firestore is not created/enabled for this Firebase project.";
  else if (/failed-precondition|requires an index/i.test(code + " " + message)) reason = "Firestore database/index/precondition is not ready.";
  else if (/unavailable|deadline-exceeded|network/i.test(code + " " + message)) reason = "Network/CDN/connection issue while talking to Firestore.";
  return { code, message, reason };
}
function remember(action, error) {
  status.lastAction = action;
  status.lastError = firebaseErrorInfo(error);
  status.firestoreReady = false;
  expose();
  window.dispatchEvent(new CustomEvent("sg-firebase-error", { detail: status.lastError }));
  return status.lastError;
}
function ok(action) { status.lastAction = action; status.lastError = null; status.firestoreReady = true; expose(); }
function clean(value) {
  if (value === undefined || typeof value === "function") return null;
  if (value === null) return null;
  if (value instanceof Date) return value.toISOString();
  // Keep Firestore sentinel values, e.g. serverTimestamp(), untouched.
  if (typeof value === "object") {
    const ctor = String(value?.constructor?.name || "");
    if (/FieldValue|TimestampFieldValue|ServerTimestamp/i.test(ctor) || ("_methodName" in value)) return value;
  }
  if (Array.isArray(value)) return value.map(clean).filter((item) => item !== undefined);
  if (typeof value === "object") {
    const output = {};
    Object.keys(value).forEach((key) => { const cleaned = clean(value[key]); if (cleaned !== undefined) output[key] = cleaned; });
    return output;
  }
  return value;
}
function sanitize(value, fallback = "item") { return String(value || fallback).trim().replace(/[.#$\[\]\/\s]+/g, "_") || fallback; }
function siteRef() { return doc(db, "site", "state"); }
function orderId(order) { return String(order?.id || order?.orderId || order?.firebaseDocId || Date.now()); }
function customerId(customer) {
  const email = String(customer?.email || "").trim().toLowerCase();
  if (email) return email.replace(/[.#$\[\]\/]/g, "_");
  return sanitize(customer?.firebaseDocId || customer?.id || customer?.phone || Date.now(), "customer");
}
function normalizeState(state) {
  state = state || {};
  return clean({
    products: Array.isArray(state.products) ? state.products : [],
    categories: Array.isArray(state.categories) ? state.categories : [],
    categoryData: state.categoryData && typeof state.categoryData === "object" ? state.categoryData : {},
    payments: Array.isArray(state.payments) ? state.payments : [],
    sliders: Array.isArray(state.sliders) ? state.sliders : [],
    config: state.config && typeof state.config === "object" ? state.config : {},
    idCounter: Number(state.idCounter || 0),
    schemaVersion: state.schemaVersion || "admin-v9-a2z-firebase",
    updatedAtMs: Date.now(),
    updatedAt: serverTimestamp(),
    source: "subgallery-admin-panel"
  });
}
async function saveSiteState(state) { try { const payload = normalizeState(state); await setDoc(siteRef(), payload, { merge: true }); ok("Site state saved"); return payload; } catch (e) { remember("Site state save failed", e); throw e; } }
async function saveSiteConfig(config) { try { await setDoc(siteRef(), clean({ config, updatedAtMs: Date.now(), updatedAt: serverTimestamp(), source: "subgallery-admin-panel" }), { merge: true }); ok("Site config saved"); return true; } catch (e) { remember("Site config save failed", e); throw e; } }
async function loadSiteState() { try { const snap = await getDoc(siteRef()); ok("Site state read"); return snap.exists() ? { id: snap.id, ...snap.data() } : null; } catch (e) { remember("Site state read failed", e); throw e; } }
function subscribeSiteState(callback) { return onSnapshot(siteRef(), (snap) => { ok("Site state live snapshot"); callback && callback(snap.exists() ? { id: snap.id, ...snap.data() } : null); }, (e) => { remember("Site state live listener failed", e); }); }
function productDocIds(productOrId) {
  const ids = new Set();
  if (productOrId && typeof productOrId === "object") {
    [productOrId.firebaseDocId, productOrId.docId, productOrId.id, productOrId.productId].forEach((v) => {
      if (v !== undefined && v !== null && String(v).trim()) ids.add(String(v).trim());
    });
  } else if (productOrId !== undefined && productOrId !== null && String(productOrId).trim()) {
    ids.add(String(productOrId).trim());
  }
  return [...ids];
}
function productDocId(product) {
  const ids = productDocIds(product);
  return ids[0] || String(Date.now());
}
function normalizeProductPayload(product, docId) {
  const order = Number.isFinite(Number(product?.sortOrder)) ? Number(product.sortOrder) : (Number.isFinite(Number(product?.order)) ? Number(product.order) : 999999);
  return clean({
    ...product,
    // Keep the real product id for the user panel; do not force it to equal the Firestore doc id.
    id: product?.id ?? docId,
    firebaseDocId: product?.firebaseDocId || docId,
    sortOrder: order,
    order: order,
    updatedAtMs: Date.now(),
    updatedAt: serverTimestamp(),
    source: "subgallery-admin-panel"
  });
}
async function saveProduct(product) {
  try {
    if (!product) return null;
    const id = productDocId(product);
    const payload = normalizeProductPayload(product, id);
    await setDoc(doc(db, "products", id), payload, { merge: true });
    ok("Product saved");
    return { ...product, firebaseDocId: id };
  } catch (e) { remember("Product save failed", e); throw e; }
}
async function deleteProduct(productOrId) {
  try {
    const ids = productDocIds(productOrId);
    await Promise.all(ids.map((id) => deleteDoc(doc(db, "products", id))));
    ok("Product deleted");
    return true;
  } catch (e) { remember("Product delete failed", e); throw e; }
}
async function loadProducts(maxItems = 1500) {
  try {
    let snap;
    try { snap = await getDocs(query(collection(db, "products"), orderBy("sortOrder", "asc"), limit(maxItems))); }
    catch (e) { snap = await getDocs(query(collection(db, "products"), limit(maxItems))); }
    ok("Products read");
    return snap.docs.map((item) => {
      const data = item.data() || {};
      return { ...data, id: data.id ?? item.id, firebaseDocId: item.id };
    }).sort((a, b) => Number(a.sortOrder ?? a.order ?? 999999) - Number(b.sortOrder ?? b.order ?? 999999));
  } catch (e) { remember("Products read failed", e); throw e; }
}
function subscribeProducts(callback, maxItems = 1500) {
  let q;
  try { q = query(collection(db, "products"), orderBy("sortOrder", "asc"), limit(maxItems)); }
  catch (e) { q = query(collection(db, "products"), limit(maxItems)); }
  return onSnapshot(q, (snap) => {
    ok("Products live snapshot");
    const items = snap.docs.map((item) => {
      const data = item.data() || {};
      return { ...data, id: data.id ?? item.id, firebaseDocId: item.id };
    }).sort((a, b) => Number(a.sortOrder ?? a.order ?? 999999) - Number(b.sortOrder ?? b.order ?? 999999));
    callback && callback(items);
  }, (e) => { remember("Products live listener failed", e); });
}
async function saveOrder(order) { try { const id = orderId(order); await setDoc(doc(db, "orders", id), clean({ ...order, id, createdAtMs: Number(order?.createdAtMs || order?.id) || Date.now(), updatedAt: serverTimestamp(), source: "subgallery-admin-panel" }), { merge: true }); ok("Order saved"); return { ...order, id }; } catch (e) { remember("Order save failed", e); throw e; } }
async function updateOrderStatus(id, statusValue) { try { await updateDoc(doc(db, "orders", String(id)), { status: statusValue, updatedAt: serverTimestamp(), source: "subgallery-admin-panel" }); ok("Order status updated"); return true; } catch (e) { remember("Order status update failed", e); throw e; } }
async function deleteOrder(orderOrId) { try { const candidates = new Set(); if (orderOrId && typeof orderOrId === "object") [orderOrId.id, orderOrId.firebaseDocId, orderOrId.orderId].forEach((v) => v && candidates.add(String(v))); else if (orderOrId) candidates.add(String(orderOrId)); await Promise.all([...candidates].map((id) => deleteDoc(doc(db, "orders", id)))); ok("Order deleted"); return true; } catch (e) { remember("Order delete failed", e); throw e; } }
async function saveCustomer(customer) { try { const id = customerId(customer); await setDoc(doc(db, "customers", id), clean({ ...customer, firebaseDocId: id, updatedAt: serverTimestamp(), source: "subgallery-admin-panel" }), { merge: true }); ok("Customer saved"); return { ...customer, firebaseDocId: id }; } catch (e) { remember("Customer save failed", e); throw e; } }
async function deleteCustomer(customerOrId) { try { const candidates = new Set(); if (customerOrId && typeof customerOrId === "object") [customerOrId.firebaseDocId, customerOrId.email, customerOrId.id, customerOrId.phone].forEach((v) => v && candidates.add(sanitize(v, "customer"))); else if (customerOrId) candidates.add(sanitize(customerOrId, "customer")); await Promise.all([...candidates].map((id) => deleteDoc(doc(db, "customers", id)))); ok("Customer deleted"); return true; } catch (e) { remember("Customer delete failed", e); throw e; } }
async function readCollectionSafe(name, orderField, maxItems = 500) { try { let snap; try { snap = await getDocs(query(collection(db, name), orderBy(orderField, "desc"), limit(maxItems))); } catch (e) { snap = await getDocs(query(collection(db, name), limit(maxItems))); } ok(`${name} read`); return snap.docs.map((item) => ({ firebaseDocId: item.id, id: item.id, ...item.data() })); } catch (e) { remember(`${name} read failed`, e); throw e; } }
async function loadInitialData() { const [orders, customers] = await Promise.all([readCollectionSafe("orders", "createdAtMs"), readCollectionSafe("customers", "updatedAt")]); return { orders, customers }; }
function subscribeOrders(callback) { return onSnapshot(query(collection(db, "orders"), orderBy("createdAtMs", "desc"), limit(500)), (snap) => { ok("Orders live snapshot"); callback && callback(snap.docs.map((item) => ({ firebaseDocId: item.id, id: item.id, ...item.data() }))); }, (e) => remember("Orders live listener failed", e)); }
function subscribeCustomers(callback) { return onSnapshot(query(collection(db, "customers"), limit(500)), (snap) => { ok("Customers live snapshot"); callback && callback(snap.docs.map((item) => ({ firebaseDocId: item.id, id: item.id, ...item.data() }))); }, (e) => remember("Customers live listener failed", e)); }

async function loadCollection(name, orderField = "updatedAtMs", direction = "desc", maxItems = 1000) {
  try {
    let snap;
    try { snap = await getDocs(query(collection(db, name), orderBy(orderField, direction), limit(maxItems))); }
    catch (firstError) { snap = await getDocs(query(collection(db, name), limit(maxItems))); }
    ok(`${name} collection read`);
    return snap.docs.map((item) => ({ firebaseDocId: item.id, id: item.id, ...item.data() }));
  } catch (e) { remember(`${name} collection read failed`, e); throw e; }
}
function subscribeCollection(name, callback, orderField = "updatedAtMs", direction = "desc", maxItems = 1000) {
  let q;
  try { q = query(collection(db, name), orderBy(orderField, direction), limit(maxItems)); }
  catch (e) { q = query(collection(db, name), limit(maxItems)); }
  return onSnapshot(q, (snap) => {
    ok(`${name} collection live snapshot`);
    const rows = snap.docs.map((item) => ({ firebaseDocId: item.id, id: item.id, ...item.data() }));
    callback && callback(rows);
  }, (e) => { remember(`${name} collection live listener failed`, e); });
}
async function saveCollectionItem(name, item, idField = "id") {
  try {
    const id = sanitize(item?.firebaseDocId || item?.[idField] || item?.email || item?.phone || Date.now(), `${name}_item`);
    await setDoc(doc(db, name, id), clean({ ...item, firebaseDocId: id, updatedAtMs: Date.now(), updatedAt: serverTimestamp(), source: "subgallery-admin-panel" }), { merge: true });
    ok(`${name} item saved`);
    return { ...item, firebaseDocId: id, id: item?.id || id };
  } catch (e) { remember(`${name} item save failed`, e); throw e; }
}
async function deleteCollectionItem(name, itemOrId) {
  try {
    const raw = (itemOrId && typeof itemOrId === "object") ? (itemOrId.firebaseDocId || itemOrId.id || itemOrId.email || itemOrId.phone) : itemOrId;
    const id = sanitize(raw, `${name}_item`);
    await deleteDoc(doc(db, name, id));
    ok(`${name} item deleted`);
    return true;
  } catch (e) { remember(`${name} item delete failed`, e); throw e; }
}
async function loadCarts(maxItems = 500) { return loadCollection("carts", "updatedAtMs", "desc", maxItems); }
function subscribeCarts(callback, maxItems = 500) { return subscribeCollection("carts", callback, "updatedAtMs", "desc", maxItems); }
async function loadClientData(maxItems = 500) { return loadCollection("clientData", "updatedAtMs", "desc", maxItems); }
function subscribeClientData(callback, maxItems = 500) { return subscribeCollection("clientData", callback, "updatedAtMs", "desc", maxItems); }
async function loadAllUserData() {
  const [orders, customers, carts, clientData] = await Promise.all([
    readCollectionSafe("orders", "createdAtMs", 800).catch(() => []),
    readCollectionSafe("customers", "updatedAt", 800).catch(() => []),
    loadCarts(800).catch(() => []),
    loadClientData(800).catch(() => [])
  ]);
  return { orders, customers, carts, clientData };
}
async function publishFullState(state) {
  const payload = await saveSiteState(state);
  if (Array.isArray(state?.products) && typeof saveProduct === "function") {
    await Promise.all(state.products.slice(0, 1500).map((p) => saveProduct(p).catch((e) => remember("Product mirror skipped", e))));
  }
  return payload;
}

async function runFullDiagnostic() {
  const result = {
    writeOk: false, readOk: false, siteStateReadOk: false, productsReadOk: false, ordersReadOk: false,
    customersReadOk: false, cartsReadOk: false, clientDataReadOk: false, collectionsReadOk: false, lastError: null
  };
  try {
    await setDoc(doc(db, "diagnostics", "adminV9A2ZManualCheck"), { ok: true, checkedAtMs: Date.now(), checkedAt: serverTimestamp(), source: "subgallery-admin-panel" }, { merge: true });
    result.writeOk = true; ok("Diagnostic write passed");
  } catch (e) { result.lastError = remember("Diagnostic write failed", e); return result; }
  try { await getDoc(doc(db, "diagnostics", "adminV9A2ZManualCheck")); result.readOk = true; ok("Diagnostic read passed"); } catch (e) { result.lastError = remember("Diagnostic read failed", e); return result; }
  try { await getDoc(siteRef()); result.siteStateReadOk = true; } catch (e) { result.lastError = remember("Diagnostic site read failed", e); return result; }
  try { await getDocs(query(collection(db, "products"), limit(1))); result.productsReadOk = true; } catch (e) { result.lastError = remember("Diagnostic products read failed", e); return result; }
  try { await getDocs(query(collection(db, "orders"), limit(1))); result.ordersReadOk = true; } catch (e) { result.lastError = remember("Diagnostic orders read failed", e); return result; }
  try { await getDocs(query(collection(db, "customers"), limit(1))); result.customersReadOk = true; } catch (e) { result.lastError = remember("Diagnostic customers read failed", e); return result; }
  try { await getDocs(query(collection(db, "carts"), limit(1))); result.cartsReadOk = true; } catch (e) { result.lastError = remember("Diagnostic carts read failed", e); }
  try { await getDocs(query(collection(db, "clientData"), limit(1))); result.clientDataReadOk = true; } catch (e) { result.lastError = result.lastError || remember("Diagnostic clientData read failed", e); }
  result.collectionsReadOk = !!(result.productsReadOk && result.ordersReadOk && result.customersReadOk);
  return result;
}

window.SG_FIREBASE = { app, db, get analytics() { return analytics; }, config: firebaseConfig, status, firebaseErrorInfo, runFullDiagnostic, saveSiteState, publishFullState, saveSiteConfig, loadSiteState, subscribeSiteState, saveProduct, deleteProduct, loadProducts, subscribeProducts, saveOrder, updateOrderStatus, deleteOrder, saveCustomer, deleteCustomer, loadInitialData, subscribeOrders, subscribeCustomers, loadCollection, subscribeCollection, saveCollectionItem, deleteCollectionItem, loadCarts, subscribeCarts, loadClientData, subscribeClientData, loadAllUserData };
expose();
window.dispatchEvent(new CustomEvent("sg-firebase-ready", { detail: window.SG_FIREBASE }));
