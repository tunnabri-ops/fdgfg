/*
  SubGalleryBD Firebase User Bridge
  Customer-facing Firebase access only: products/site config read, orders/customers/cart write, customer auth helpers.
  No admin CRUD methods are exposed in this bundle.
*/
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getAnalytics, isSupported as analyticsIsSupported } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-analytics.js";
import {
  getFirestore, initializeFirestore, collection, doc, setDoc, getDoc, getDocs, onSnapshot,
  query, orderBy, limit, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, sendPasswordResetEmail,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile,
  updateEmail, updatePassword, reauthenticateWithCredential, EmailAuthProvider
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
const firebaseConfig = {
  apiKey: "AIzaSyDog79mc0K8GGG2X8bzyUNWLT5WcIoL1eM",
  authDomain: "subgallery-bd01.firebaseapp.com",
  projectId: "subgallery-bd01",
  storageBucket: "subgallery-bd01.firebasestorage.app",
  messagingSenderId: "401590431864",
  appId: "1:401590431864:web:5d9392d760c65a4e113d8d",
  measurementId: "G-Q2C0NZFYFT"
};
const app=initializeApp(firebaseConfig);
let db;try{db=initializeFirestore(app,{experimentalAutoDetectLongPolling:true,useFetchStreams:false});}catch(e){db=getFirestore(app);}
const auth=getAuth(app);const googleProvider=new GoogleAuthProvider();googleProvider.setCustomParameters({prompt:"select_account"});
let analytics=null;analyticsIsSupported().then(s=>{if(s)analytics=getAnalytics(app);}).catch(()=>{});
const status={sdkLoaded:true,bridgeVersion:"USER-SEPARATED",projectId:firebaseConfig.projectId,firestoreReady:false,lastAction:"SDK loaded",lastError:null};
function expose(){window.SG_FIREBASE_STATUS={...status};}
function remember(action,error){status.lastAction=action;status.lastError={code:String(error?.code||error?.name||"unknown"),message:String(error?.message||error||"Unknown Firebase error")};status.firestoreReady=false;expose();try{window.dispatchEvent(new CustomEvent("sg-firebase-error",{detail:status.lastError}));}catch(e){}return status.lastError;}
function ok(action){status.lastAction=action;status.lastError=null;status.firestoreReady=true;expose();}
function clean(v){if(v===undefined||typeof v==="function")return null;if(v===null)return null;if(v instanceof Date)return v.toISOString();if(Array.isArray(v))return v.map(clean).filter(x=>x!==undefined);if(typeof v==="object"){const o={};Object.keys(v).forEach(k=>{const c=clean(v[k]);if(c!==undefined)o[k]=c;});return o;}return v;}
function sanitize(value,fallback="item"){return String(value||fallback).trim().toLowerCase().replace(/[.#$\[\]\/\s]+/g,"_")||fallback;}
function customerDocId(c){
  const uid=String(c?.uid||"").trim();
  if(uid)return sanitize(uid,"customer");
  const id=String(c?.id||"").trim();
  if(id&&/^email_|^google_/.test(id))return sanitize(id.replace(/^email_|^google_/,""),"customer");
  const email=String(c?.email||"").trim().toLowerCase();
  return email?email.replace(/[.#$\[\]\/]/g,"_"):String(c?.id||Date.now());
}
function siteRef(){return doc(db,"site","state");}
function stripSensitive(value){
  if(!value||typeof value!=="object")return value;
  if(Array.isArray(value))return value.map(stripSensitive);
  const out={...value};
  ["password","pass","adminPassword","adminEmail","admins","secret","token","apiSecret"].forEach(k=>{delete out[k];});
  if(out.config&&typeof out.config==="object")out.config=stripSensitive(out.config);
  return out;
}
function publicState(state){
  if(!state||typeof state!=="object")return state;
  const copy=stripSensitive({...state});
  delete copy.customers;
  delete copy.orders;
  delete copy.adminOrders;
  return copy;
}
function clientId(){try{let id=localStorage.getItem("userpanel_sg_client_id_v25");if(!id){id="client_"+Date.now()+"_"+Math.random().toString(36).slice(2,10);localStorage.setItem("userpanel_sg_client_id_v25",id);}return sanitize(id,"client");}catch(e){return "client_"+Date.now();}}
async function loadSiteState(){try{const s=await getDoc(siteRef());ok("Site state read");return s.exists()?publicState({id:s.id,...s.data()}):null;}catch(e){remember("Site state read failed",e);throw e;}}
function subscribeSiteState(callback){return onSnapshot(siteRef(),snap=>{ok("Site state live snapshot");if(typeof callback==="function")callback(snap.exists()?{id:snap.id,...snap.data()}:null);},err=>{remember("Site state listener failed",err);loadSiteState().then(x=>callback&&callback(x)).catch(()=>{});});}
async function loadProducts(maxItems=1200){try{let snap;try{snap=await getDocs(query(collection(db,"products"),orderBy("sortOrder","asc"),limit(maxItems)));}catch(e){snap=await getDocs(query(collection(db,"products"),limit(maxItems)));}ok("Products read");return snap.docs.map(d=>({firebaseDocId:d.id,id:d.id,...d.data()})).sort((a,b)=>Number(a.sortOrder??a.order??999999)-Number(b.sortOrder??b.order??999999));}catch(e){remember("Products read failed",e);throw e;}}
function subscribeProducts(callback,maxItems=1200){let q;try{q=query(collection(db,"products"),orderBy("sortOrder","asc"),limit(maxItems));}catch(e){q=query(collection(db,"products"),limit(maxItems));}return onSnapshot(q,snap=>{ok("Products live snapshot");const items=snap.docs.map(d=>({firebaseDocId:d.id,id:d.id,...d.data()})).sort((a,b)=>Number(a.sortOrder??a.order??999999)-Number(b.sortOrder??b.order??999999));callback&&callback(items);},err=>{remember("Products listener failed",err);loadProducts(maxItems).then(items=>callback&&callback(items)).catch(()=>{});});}
async function saveOrder(order){
  if(!order)return null;
  const id=String(order.id||order.orderId||Date.now());
  const ownerUid=auth.currentUser?.uid||order.ownerUid||order.uid||"";
  const payload=clean(stripSensitive({...order,id:order.id||id,ownerUid,createdAtMs:Number(order.createdAtMs||order.id)||Date.now(),updatedAt:serverTimestamp(),source:"subgallery-user-panel"}));
  try{await setDoc(doc(db,"orders",id),payload,{merge:true});ok("Order saved");return stripSensitive({...order,id:order.id||id});}catch(e){remember("Order save failed",e);throw e;}
}
async function saveCustomer(customer){
  if(!customer)return null;
  const id=customerDocId(customer);
  const safeCustomer=stripSensitive({...customer,uid:customer.uid||auth.currentUser?.uid||"",firebaseDocId:id,updatedAt:serverTimestamp(),source:"subgallery-user-panel"});
  const payload=clean(safeCustomer);
  try{await setDoc(doc(db,"customers",id),payload,{merge:true});ok("Customer saved");return {...safeCustomer,firebaseDocId:id};}catch(e){remember("Customer save failed",e);throw e;}
}
async function saveCart(ownerId,items){const id=sanitize(auth.currentUser?.uid||ownerId||clientId(),"anonymous_cart");const payload=clean(stripSensitive({ownerId:id,items:Array.isArray(items)?items:[],updatedAtMs:Date.now(),updatedAt:serverTimestamp(),source:"subgallery-user-panel"}));try{await setDoc(doc(db,"carts",id),payload,{merge:true});ok("Cart saved");return payload;}catch(e){remember("Cart save failed",e);throw e;}}
async function saveClientState(state){
  const id=sanitize(auth.currentUser?.uid||clientId(),"client");
  const payload=clean(stripSensitive({...state,clientId:id,updatedAtMs:Date.now(),updatedAt:serverTimestamp(),source:"subgallery-user-panel"}));
  try{await setDoc(doc(db,"clientData",id),payload,{merge:true});ok("Client state saved");return payload;}catch(e){remember("Client state save failed",e);throw e;}
}
async function uploadFile(file,folder="uploads"){
  if(!file)throw new Error("No file selected.");
  if(!/^image\//.test(String(file.type||"")))throw new Error("Please select a valid image file.");
  const key=String(window.SG_IMGBB_KEY||"").trim();
  if(!key)throw new Error("ImgBB API key is missing. Set window.SG_IMGBB_KEY in index.html.");
  const fd=new FormData();
  fd.append("key",key);
  fd.append("image",file);
  fd.append("name",`${sanitize(folder,"uploads")}_${Date.now()}`);
  try{
    const res=await fetch("https://api.imgbb.com/1/upload",{method:"POST",body:fd});
    const data=await res.json().catch(()=>null);
    if(!res.ok||!data||!data.success)throw new Error(data?.error?.message||"ImgBB image upload failed.");
    const url=data?.data?.url||data?.data?.display_url||data?.data?.image?.url;
    if(!url)throw new Error("ImgBB did not return an image URL.");
    ok("ImgBB file uploaded");
    return url;
  }catch(e){remember("ImgBB upload failed",e);throw e;}
}
async function updateUserProfile(profile={}){
  const user=auth.currentUser;
  if(!user)throw new Error("Please login before updating profile.");
  const payload={};
  if(profile.name)payload.displayName=String(profile.name).trim();
  if(profile.photoURL)payload.photoURL=String(profile.photoURL).trim();
  if(Object.keys(payload).length){try{await updateProfile(user,payload);ok("Auth profile updated");}catch(e){remember("Auth profile update failed",e);throw e;}}
  return true;
}
async function reauthWithPassword(password){
  const user=auth.currentUser;
  if(!user||!user.email||!password)return false;
  try{await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,password));ok("User reauthenticated");return true;}catch(e){remember("User reauth failed",e);throw e;}
}
async function updateUserEmail(newEmail,currentPassword=""){
  const user=auth.currentUser;
  const email=String(newEmail||"").trim().toLowerCase();
  if(!user)throw new Error("Please login before changing email.");
  if(!email||email===String(user.email||"").toLowerCase())return true;
  if(currentPassword)await reauthWithPassword(currentPassword);
  try{await updateEmail(user,email);ok("Auth email updated");return true;}catch(e){remember("Auth email update failed",e);throw e;}
}
async function updateUserPassword(currentPassword,newPassword){
  const user=auth.currentUser;
  if(!user)throw new Error("Please login before changing password.");
  if(!newPassword||String(newPassword).length<6)throw new Error("New password must be at least 6 characters.");
  if(currentPassword)await reauthWithPassword(currentPassword);
  try{await updatePassword(user,String(newPassword));ok("Auth password updated");return true;}catch(e){remember("Auth password update failed",e);throw e;}
}
async function signInWithGoogle(){try{const result=await signInWithPopup(auth,googleProvider);const u=result?.user;if(!u)throw new Error("Google sign-in did not return a user.");ok("Google login passed");return clean({id:"google_"+u.uid,uid:u.uid,name:u.displayName||(u.email?u.email.split("@")[0]:"Google User"),email:u.email||"",phone:u.phoneNumber||"",provider:"google",profilePhotoUrl:u.photoURL||"",photoURL:u.photoURL||"",photo:u.photoURL||"",isEditing:false,updatedAtMs:Date.now()});}catch(e){remember("Google login failed",e);throw e;}}
async function createEmailAccount(email,password,profile={}){try{const cred=await createUserWithEmailAndPassword(auth,email,password);if(profile?.name){try{await updateProfile(cred.user,{displayName:profile.name});}catch(e){}}ok("Email account created");return cred.user;}catch(e){remember("Email account create failed",e);throw e;}}
async function loginEmailAccount(email,password){try{const cred=await signInWithEmailAndPassword(auth,email,password);ok("Email login passed");return cred.user;}catch(e){remember("Email login failed",e);throw e;}}
async function sendPasswordReset(email){try{await sendPasswordResetEmail(auth,email);ok("Password reset sent");return true;}catch(e){remember("Password reset failed",e);throw e;}}
async function logoutGoogle(){try{await signOut(auth);ok("Google sign-out passed");}catch(e){remember("Google sign-out failed",e);throw e;}}
window.SG_FIREBASE={app,db,auth,get analytics(){return analytics;},config:firebaseConfig,status,loadSiteState,subscribeSiteState,loadProducts,subscribeProducts,saveOrder,saveCustomer,saveCart,saveClientState,uploadFile,updateUserProfile,updateUserEmail,updateUserPassword,reauthWithPassword,signInWithGoogle,createEmailAccount,loginEmailAccount,sendPasswordReset,logoutGoogle,stripSensitive};
expose();window.dispatchEvent(new CustomEvent("sg-firebase-ready",{detail:window.SG_FIREBASE}));
