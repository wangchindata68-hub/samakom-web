/* ตัวช่วยให้เปิดแอปได้แม้ไม่มีอินเทอร์เน็ต: เก็บไฟล์หน้าเว็บไว้ในเครื่อง
   ข้อมูลจากฐานข้อมูล (Supabase) ไม่ผ่านไฟล์นี้ แอปเก็บสำเนาเองใน IndexedDB */
const CACHE='samakom-shell-v2';
const SHELL=['./','./index.html','./manifest.webmanifest','./logo.png','./icon-192.png','./icon-512.png','./favicon-32.png','./apple-touch-icon.png','./fonts/THSarabunNew-Regular.ttf','./fonts/THSarabunNew-Bold.ttf',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.hostname.endsWith('supabase.co'))return;               // ข้อมูลจริง ไม่เก็บแคช
  if(req.mode==='navigate'||(url.origin===location.origin&&url.pathname.endsWith('/index.html'))){
    // หน้าเว็บ: เอาจากเน็ตก่อน (ได้เวอร์ชันล่าสุด) ถ้าไม่มีเน็ตใช้ฉบับในเครื่อง
    e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));}return r;})
      .catch(()=>caches.match('./index.html',{ignoreSearch:true})));return;}
  const cacheable=url.origin===location.origin||/(^|\.)jsdelivr\.net$|fonts\.(googleapis|gstatic)\.com$|cdn\.sheetjs\.com$/.test(url.hostname);
  if(!cacheable)return;
  // ไฟล์ประกอบ: ใช้ฉบับในเครื่องทันที แล้วอัปเดตเบื้องหลัง
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return r;}).catch(()=>hit);
    return hit||net;}));
});
