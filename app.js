// ============================================
// KONFIGURASI
// ============================================
// GANTI dengan URL /exec hasil deploy Kode.gs sebagai Web App.
const GAS_URL = 'https://script.google.com/macros/s/AKfycbzMrFmI42amIs7kpqb5qxf3mgERlHS68IqR7iOUK_eacJtH29SV2A-jLqMpWXcqm6MiVg/exec';

/* Aksi yang aman diulang otomatis bila koneksi terputus di tengah jalan (hasilnya sama walau terkirim dua kali). */
var AKSI_AMAN_ULANG = { simpanWilayah:1, telegramCek:1, loginDenganToken:1, telegramKodeGerbang:1, ambilDataJabatan:1, telegramStatus:1, sempurnakanDenganAI:1 };
async function panggilAPI(action, data) {
  var percobaan = AKSI_AMAN_ULANG[action] ? 3 : 1, galat = null, salahGet = false;
  for(var i = 0; i < 3; i++){
    try {
      const res = await fetch(GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // WAJIB text/plain — hindari CORS preflight yang diblok GAS
        body: JSON.stringify({ action, ...data })
      });
      const hasil = await res.json();
      // "Gunakan POST..." = permintaan sampai ke server sebagai GET (jaringan/proxy/VPN), data BELUM diproses -> aman diulang untuk aksi apa pun
      if(hasil && typeof hasil.message === 'string' && hasil.message.indexOf('Gunakan POST') === 0){
        salahGet = true;
        if(i < 2){ await new Promise(function(r){ setTimeout(r, 900 * (i + 1)); }); continue; }
        return { status: 'error', success: false, message: 'Koneksi Anda mengubah permintaan sehingga tidak sampai ke server. Coba: matikan VPN/pemblokir iklan/mode hemat data, ganti ke data seluler atau Wi-Fi lain, atau buka lewat Chrome. Lalu tekan lagi.' };
      }
      return hasil;
    } catch (err) {
      galat = err;
      if(i < percobaan - 1) await new Promise(function(r){ setTimeout(r, 1200 * (i + 1)); }); else break;
    }
  }
  var offline = (typeof navigator !== 'undefined' && navigator.onLine === false);
  return { status: 'error', success: false, message: offline ? 'Tidak ada koneksi internet. Periksa sinyal lalu coba lagi.' : 'Koneksi ke server terputus (sudah dicoba ulang otomatis). Periksa sinyal, lalu tekan lagi.' };
}

/* Pemanasan server: bangunkan Apps Script begitu halaman dibuka / kolom NIP disentuh, supaya login tidak kena "cold start". */
var __sudahPanas = 0;
function panaskanServer_(){
  if(Date.now() - __sudahPanas < 240000) return; __sudahPanas = Date.now();
  try{ fetch(GAS_URL + '?action=ping', { mode: 'no-cors', cache: 'no-store' }).catch(function(){}); }catch(e){}
}
panaskanServer_();
document.addEventListener('focusin', function(e){ if(e.target && (e.target.id === 'loginNip' || e.target.id === 'loginToken')) panaskanServer_(); });

/* ========== LOADER html2canvas + jsPDF (multi-CDN + fallback offline) ========== */
function __loadScriptOnce(url, timeoutMs){
return new Promise(function(resolve, reject){
var s = document.createElement('script');
s.src = url;
var done = false;
var timer = setTimeout(function(){
if(!done){ done = true; reject(new Error('Waktu tunggu habis: ' + url)); }
}, timeoutMs || 7000);
s.onload = function(){ if(!done){ done = true; clearTimeout(timer); resolve(); } };
s.onerror = function(){ if(!done){ done = true; clearTimeout(timer); reject(new Error('Gagal memuat: ' + url)); } };
document.head.appendChild(s);
});
}
window.__H2C_SOURCES = [
'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js'
];
window.__JSPDF_SOURCES = [
'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js'
];
window.__pdfEngineLoadPromise = null;
function ensurePdfEngine(){
if(window.html2canvas && window.jspdf && window.jspdf.jsPDF){ return Promise.resolve(true); }
if(window.__pdfEngineLoadPromise) return window.__pdfEngineLoadPromise;
window.__pdfEngineLoadPromise = (async function(){
for(var i = 0; i < window.__H2C_SOURCES.length; i++){
if(window.html2canvas) break;
try{ await __loadScriptOnce(window.__H2C_SOURCES[i], 7000); }catch(e){}
}
for(var j = 0; j < window.__JSPDF_SOURCES.length; j++){
if(window.jspdf && window.jspdf.jsPDF) break;
try{ await __loadScriptOnce(window.__JSPDF_SOURCES[j], 7000); }catch(e){}
}
return !!(window.html2canvas && window.jspdf && window.jspdf.jsPDF);
})();
return window.__pdfEngineLoadPromise;
}
ensurePdfEngine();
/* ========== LOADER pdf.js (multi-CDN) ========== */
window.__PDFJS_SOURCES = [
{ lib: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', worker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js' },
{ lib: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', worker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js' },
{ lib: 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js', worker: 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js' }
];
window.__pdfjsLoadPromise = null;
function ensurePdfJs(){
if(window.pdfjsLib){ return Promise.resolve(true); }
if(window.__pdfjsLoadPromise) return window.__pdfjsLoadPromise;
window.__pdfjsLoadPromise = (async function(){
for(var i = 0; i < window.__PDFJS_SOURCES.length; i++){
if(window.pdfjsLib) break;
try{
await __loadScriptOnce(window.__PDFJS_SOURCES[i].lib, 8000);
if(window.pdfjsLib){
window.pdfjsLib.GlobalWorkerOptions.workerSrc = window.__PDFJS_SOURCES[i].worker;
}
}catch(e){}
}
return !!window.pdfjsLib;
})();
return window.__pdfjsLoadPromise;
}
ensurePdfJs();
/* ========== LOADER heic2any (multi-CDN) ========== */
window.__HEIC2ANY_SOURCES = [
'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js',
'https://unpkg.com/heic2any@0.0.4/dist/heic2any.min.js',
'https://cdnjs.cloudflare.com/ajax/libs/heic2any/0.0.4/heic2any.min.js'
];
window.__heic2anyLoadPromise = null;
function ensureHeicConverter(){
if(window.heic2any){ return Promise.resolve(true); }
if(window.__heic2anyLoadPromise) return window.__heic2anyLoadPromise;
window.__heic2anyLoadPromise = (async function(){
for(var i = 0; i < window.__HEIC2ANY_SOURCES.length; i++){
if(window.heic2any) break;
try{ await __loadScriptOnce(window.__HEIC2ANY_SOURCES[i], 8000); }catch(e){}
}
return !!window.heic2any;
})();
return window.__heic2anyLoadPromise;
}
ensureHeicConverter();
function isHeicFile(file){
const type = (file.type || '').toLowerCase();
const name = (file.name || '').toLowerCase();
return type === 'image/heic' || type === 'image/heif' || type === 'image/heic-sequence' || type === 'image/heif-sequence'
|| name.endsWith('.heic') || name.endsWith('.heif');
}
/* Baca 32 byte pertama file untuk mengenali isi sebenarnya (nama/MIME bisa bohong,
   mis. foto HEIC yang diberi nama .jpeg oleh iPhone/Mac saat dibagikan). */
async function sniffFormatFile(file){
try{
let buf;
const potong = file.slice(0, 32);
if(potong.arrayBuffer){ buf = await potong.arrayBuffer(); }
else{
buf = await new Promise((res, rej)=>{ const r = new FileReader(); r.onload = ()=> res(r.result); r.onerror = rej; r.readAsArrayBuffer(potong); });
}
const b = new Uint8Array(buf);
const asc = (a, z)=> String.fromCharCode.apply(null, Array.prototype.slice.call(b, a, z));
if(b.length >= 12 && asc(4, 8) === 'ftyp'){
const brand = asc(8, 12).toLowerCase();
if(['heic','heix','hevc','hevx','heim','heis','hevm','hevs','mif1','msf1','heif'].indexOf(brand) >= 0) return 'heic';
if(brand === 'avif' || brand === 'avis') return 'avif';
}
if(b[0] === 0xFF && b[1] === 0xD8) return 'jpeg';
if(b[0] === 0x89 && asc(1, 4) === 'PNG') return 'png';
if(asc(0, 4) === 'RIFF' && asc(8, 12) === 'WEBP') return 'webp';
if(asc(0, 3) === 'GIF') return 'gif';
if(b[0] === 0x42 && b[1] === 0x4D) return 'bmp';
if(asc(0, 4) === '%PDF') return 'pdf';
}catch(e){}
return '';
}
async function convertHeicToJpegFile(file){
const ready = await ensureHeicConverter();
if(!ready || !window.heic2any){
throw new Error('Komponen pengonversi HEIC (heic2any) tidak dapat dimuat — kemungkinan tidak ada koneksi internet atau domain CDN diblokir jaringan.');
}
const result = await window.heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 });
const blob = Array.isArray(result) ? result[0] : result;
const newName = (file.name || 'foto').replace(/\.(heic|heif|jpe?g|png)$/i, '') + '.jpg';
return new File([blob], newName, { type: 'image/jpeg' });
}
/* ========== TEMA TAMPILAN ==========
   Pilihan disimpan di perangkat (localStorage). Pemilih hanya ada di layar Pilih Jabatan.
   Kertas laporan/PDF tidak terpengaruh (dikunci di CSS). */
const TEMA_NAMA = { 'default':'Default', teluk:'Teluk Ambon', maroon:'Maroon Emas', kopi:'Kopi', malam:'Malam', kaca:'Kaca' };
function temaTerapkan(nama, simpan){
  if(!TEMA_NAMA[nama]) nama = 'default';
  var root = document.documentElement;
  if(nama === 'default') root.removeAttribute('data-tema'); else root.setAttribute('data-tema', nama);
  if(simpan){ try{ if(nama === 'default') localStorage.removeItem('suanggi_tema'); else localStorage.setItem('suanggi_tema', nama); }catch(e){} }
  var dots = document.querySelectorAll('#temaPicker .tema-dot');
  for(var i = 0; i < dots.length; i++){ dots[i].setAttribute('aria-checked', dots[i].getAttribute('data-tema') === nama ? 'true' : 'false'); }
  var label = document.getElementById('temaNama');
  if(label) label.textContent = TEMA_NAMA[nama];
}
(function temaInit(){
  var tersimpan = 'default';
  try{ tersimpan = localStorage.getItem('suanggi_tema') || 'default'; }catch(e){}
  temaTerapkan(tersimpan, false);
  var dots = document.querySelectorAll('#temaPicker .tema-dot');
  for(var i = 0; i < dots.length; i++){
    dots[i].addEventListener('click', function(){ temaTerapkan(this.getAttribute('data-tema'), true); });
  }
})();
/* ========== STATE ========== */
let state = {
jabatan: "",
rhkNo: null,
aksiIdx: null,
bulan:["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][new Date().getMonth()], tahun:String(new Date().getFullYear()), nama:"", nip:"", lokasi:"Ambon", tanggal:"",
umum:"", maksud:"", ruang:"", pendahuluanTouched:false,
dasar:["Undang-Undang Nomor 13 Tahun 2011 tentang Penanganan Fakir Miskin.","Peraturan Menteri Sosial Nomor 8 Tahun 2026 tentang Program Keluarga Harapan.","Peraturan Menteri Sosial Nomor 8 Tahun 2022 tentang Tata Naskah Dinas di Lingkungan Kementerian Sosial."],
bUraian:"", hasil:"", kesimpulan:"", saran:"", penutup:"", kegiatanTouched:false,
ttd:null, ttdMode:'gambar', qr:{width:150,height:150,offsetX:0,offsetY:0,hp:false,folderId:''}, dok:[], lamp:[],
p2k2:{noUrut:'',noKode:'',desa:'',kec:'',jenisKab:'Kota',kab:'',prov:'',tglKegiatan:'',jamMulai:'',jamSelesai:'',tempat:'',pemateriSaya:true,pemateriLain:[],materi:'',modul:'',hadir:'',sakit:'',alpa:'',rangkuman:''}
};
// Salinan bersih nilai awal 'state' — dipakai untuk reset total saat logout
// TANPA location.reload() (lihat penjelasan bug di handleLogout()).
const STATE_AWAL = JSON.parse(JSON.stringify(state));
function fmtIDR2(n){ return n; }
/* ========== LOGIN & KREDIT AI ========== */
let currentUser = null;
/* ========== SafeStorage: wrapper localStorage yang aman terhadap Tracking Prevention ========== */
const SafeStorage = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, val) { try { localStorage.setItem(key, val); } catch (e) { /* storage diblokir, abaikan */ } },
  remove(key) { try { localStorage.removeItem(key); } catch (e) { /* storage diblokir, abaikan */ } }
};

/* ========== LOGIN & KREDIT AI (berbasis NIP + Token, lihat Kode.js) ========== */
/*
 * PERBAIKAN KEAMANAN: versi sebelumnya menyimpan TOKEN mentah di localStorage
 * supaya bisa auto-login. localStorage bisa dibaca lewat DevTools oleh siapa
 * pun yang punya akses ke perangkat/browser korban, atau lewat XSS kalau ada
 * celah injeksi di tempat lain — token yang bocor dari sana bisa dipakai
 * langsung tanpa perlu tahu password/OTP apa pun.
 * Sekarang HANYA NIP (+ waktu) yang disimpan, sekadar untuk MEMPERCEPAT
 * pengisian form (NIP tidak perlu diketik ulang) — Token WAJIB selalu
 * diketik ulang setiap kali membuka aplikasi, sepanjang masa akses berlaku.
 */
/* Pemanasan server: kirim ping ringan saat halaman dibuka, supaya Apps Script sudah "bangun"
   ketika pengguna selesai mengetik NIP dan Token. Gagal pun tidak masalah. */
function pemanasanServer(){
  try{
    if(!GAS_URL || GAS_URL.indexOf('PASTE_') === 0) return;
    fetch(GAS_URL + '?action=ping', { method:'GET', mode:'no-cors', cache:'no-store' }).catch(function(){});
  }catch(e){}
}
/* =================== GERBANG LOGIN RINGKAS (menyesuaikan perangkat) ===================
   Browser mengingat PENANDA status (bukan token): NIP, Telegram terhubung atau tidak, jenis akun, dan tanggal habis.
   Perangkat baru: tombol Daftar tampil di luar. Perangkat yang dikenal: hanya form Masuk + tombol Bantuan; tombol
   Traktir Ngopi muncul di luar hanya bila masa aktif sudah habis atau tinggal <= 3 hari. Semua tombol tetap ada di Bantuan. */
const PERANGKAT_KEY = 'suanggi_perangkat';
const PERANGKAT_BERLAKU_MS = 60 * 864e5, PERANGKAT_HAMPIR_HABIS_MS = 3 * 864e5;
function simpanPenandaPerangkat_(p){
  try{ SafeStorage.set(PERANGKAT_KEY, JSON.stringify(Object.assign({ ts: Date.now() }, p))); }catch(e){}
}
function bacaPenandaPerangkat_(){
  try{
    var p = JSON.parse(SafeStorage.get(PERANGKAT_KEY) || 'null');
    if(!p || !p.nip || !p.ts || (Date.now() - p.ts) > PERANGKAT_BERLAKU_MS) return null;
    return p;
  }catch(e){ return null; }
}
function terapkanGerbangPintar_(){
  var p = bacaPenandaPerangkat_();
  var el = function(id){ return document.getElementById(id); };
  var daftarLuar = !p;                                         // perangkat baru
  var perluTraktir = false;
  if(p && !p.gratis){
    var sisa = p.exp ? (new Date(p.exp).getTime() - Date.now()) : -1;
    perluTraktir = !!p.habis || sisa <= PERANGKAT_HAMPIR_HABIS_MS;
  }
  if(el('gDaftarLuar')) el('gDaftarLuar').style.display = daftarLuar ? '' : 'none';
  if(el('gDaftarDalam')) el('gDaftarDalam').style.display = daftarLuar ? 'none' : '';
  if(el('gTraktirLuar')) el('gTraktirLuar').style.display = perluTraktir ? '' : 'none';
  if(el('gTraktirDalam')) el('gTraktirDalam').style.display = perluTraktir ? 'none' : '';
  if(el('gTelegramDalam')) el('gTelegramDalam').style.display = '';
  tutupBantuanGerbang_();
}
function tutupBantuanGerbang_(){
  var b = document.getElementById('gerbangBantuan'), t = document.getElementById('btnBantuanGerbang'), a = document.getElementById('bantuanPanah');
  if(b) b.style.display = 'none'; if(t) t.setAttribute('aria-expanded', 'false'); if(a) a.textContent = '▾';
}
function toggleBantuanGerbang(){
  var b = document.getElementById('gerbangBantuan'), t = document.getElementById('btnBantuanGerbang'), a = document.getElementById('bantuanPanah');
  if(!b) return;
  var buka = b.style.display === 'none';
  b.style.display = buka ? 'block' : 'none';
  if(t) t.setAttribute('aria-expanded', buka ? 'true' : 'false');
  if(a) a.textContent = buka ? '▴' : '▾';
}

function cekStatusLogin(){
  pemanasanServer();
  var saved = null;
  try{ saved = JSON.parse(SafeStorage.get('suanggi_login') || 'null'); }catch(e){ saved = null; }

  tampilkanFormLogin();
  if(saved && saved.nip){
    var inputNip = document.getElementById('loginNip');
    if(inputNip) inputNip.value = saved.nip;
    var inputToken = document.getElementById('loginToken');
    if(inputToken) inputToken.focus();
  }
  // Halaman termuat ulang di tengah pemakaian (bukan logout/idle)? Masuk lagi otomatis dari sesi tab.
  try{
    var st = JSON.parse(sessionStorage.getItem(KUNCI_SESI_TAB) || 'null');
    if(st && st.nip && st.token && Date.now() - (st.ts || 0) < BATAS_IDLE_MS){
      document.getElementById('loginNip').value = st.nip;
      document.getElementById('loginToken').value = st.token;
      prosesLoginToken();
    } else if(st){ hapusSesiTab_(); }
  }catch(e){}
}

function tampilkanFormLogin(){
  hentikanPollTelegram_();
  document.getElementById('loginLoading').style.display = 'none';
  var tgG = document.getElementById('tgGerbangForm'); if(tgG) tgG.style.display = 'none';
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('registerSuccessBox').style.display = 'none';
  document.getElementById('perpanjanganForm').style.display = 'none';
  document.getElementById('loginForm').style.display = 'block';
  document.getElementById('loginError').style.display = 'none';
  terapkanGerbangPintar_();
}

function tampilkanFormDaftar(){
  document.getElementById('loginLoading').style.display = 'none';
  var tgG = document.getElementById('tgGerbangForm'); if(tgG) tgG.style.display = 'none';
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerSuccessBox').style.display = 'none';
  document.getElementById('perpanjanganForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'block';
  document.getElementById('loginError').style.display = 'none';
}

/* Muncul otomatis saat token kedaluwarsa (dari login gagal atau saat sesi aktif berakhir) */
function tampilkanFormPerpanjangan(nip, nama, pesan, bayarAktif){
  var pk = document.getElementById('perpPaketBox'); if(pk) pk.style.display = bayarAktif ? '' : 'none';
  var pg = document.getElementById('perpGratisBox'); if(pg) pg.style.display = bayarAktif ? 'none' : '';
  document.getElementById('loginLoading').style.display = 'none';
  var tgG = document.getElementById('tgGerbangForm'); if(tgG) tgG.style.display = 'none';
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('registerSuccessBox').style.display = 'none';
  document.getElementById('perpanjanganForm').style.display = 'block';
  document.getElementById('perpanjanganNip').value = nip;
  document.getElementById('perpanjanganTitle').textContent = pesan || ('Masa aktif akun ' + (nama||'') + ' sudah berakhir.');
  document.getElementById('loginError').style.display = 'none';
}

function prosesAjukanPerpanjangan(){
  var nip = document.getElementById('perpanjanganNip').value;
  var hari = document.getElementById('perpanjanganHari').value;
  var errBox = document.getElementById('loginError');
  errBox.style.display = 'none';

  if(!hari || Number(hari) <= 0){
    errBox.textContent = 'Jumlah hari yang diminta wajib diisi (angka lebih dari 0).';
    errBox.style.display = 'block';
    return;
  }
  if(Number(hari) > 7){
    errBox.textContent = 'Maksimal pengajuan akses adalah 7 hari.';
    errBox.style.display = 'block';
    return;
  }

  panggilAPI('ajukanPerpanjangan', { nip: nip, jumlahHariDiminta: hari }).then(function(res){
      if(res.status === 'success'){
        var bayarMasihAda = document.getElementById('perpPaketBox').style.display !== 'none';
        tampilkanFormPerpanjangan(nip, '', res.message, bayarMasihAda);
        document.getElementById('perpanjanganHari').value = '';
        document.getElementById('perpanjanganTitle').style.color = '#6ffbbe';
        siapkanTautanTelegram_('tgPerp', res);
      } else {
        errBox.textContent = res.message;
        errBox.style.display = 'block';
      }
    }).catch(function(err){
      errBox.textContent = 'Gagal terhubung ke server: ' + err.message;
      errBox.style.display = 'block';
    });
}

var sedangLogin = false;
/* Loading bola memantul di gerbang login. tanpaForm=true: jangan tampilkan lagi form login (dipakai saat pindah ke form perpanjangan) */
function tampilBolaLogin(aktif, tanpaForm){
  var bola = document.getElementById('loginBounce');
  var form = document.getElementById('loginForm');
  var btn = document.getElementById('btnLoginMasuk');
  if(btn) btn.disabled = !!aktif;
  if(aktif){
    form.style.display = 'none';
    bola.style.display = 'block';
    document.getElementById('loginError').style.display = 'none';
  } else {
    bola.style.display = 'none';
    if(!tanpaForm) form.style.display = 'block';
  }
}

function prosesLoginToken(){
  var nip = (document.getElementById('loginNip').value || '').trim();
  var token = (document.getElementById('loginToken').value || '').trim();
  var errBox = document.getElementById('loginError');
  errBox.style.display = 'none';

  if(!nip || !token){
    errBox.textContent = 'NIP dan Token wajib diisi.';
    errBox.style.display = 'block';
    return;
  }

  if(sedangLogin) return; // cegah klik ganda
  sedangLogin = true;
  tampilBolaLogin(true);

  panggilAPI('loginDenganToken', { nip: nip, token: token }).then(function(res){
      if(res.status === 'success'){
        currentUser = res.data;
        currentUser.token = token;
        if(res.jabatanData){ window.__jabatanDariLogin = { data: res.jabatanData, meta: res.jabatanMeta || {} }; }
        simpanPenandaPerangkat_({ nip: nip, tg: !!currentUser.telegramTerhubung, gratis: !!(currentUser.gratis || currentUser.selaluAktif), exp: currentUser.tanggalExpired || '', habis: false });
        simpanSesiTab_();
        SafeStorage.set('suanggi_login', JSON.stringify({ nip: nip, ts: Date.now() })); // token SENGAJA tidak disimpan (lihat catatan keamanan di cekStatusLogin)
        // Bola tetap memantul; gerbang login baru ditutup setelah daftar jabatan selesai dimuat.
        masukKeAplikasi(true);
      } else if(res.status === 'expired'){
        hapusSesiTab_();
        simpanPenandaPerangkat_({ nip: nip, tg: !!(res.data && res.data.telegramTerhubung), gratis: false, exp: '', habis: true });
        sedangLogin = false; tampilBolaLogin(false, true);
        tampilkanFormPerpanjangan(res.data.nip, res.data.nama, res.message, res.data.bayarAktif);
      } else {
        hapusSesiTab_();
        sedangLogin = false; tampilBolaLogin(false);
        errBox.textContent = res.message;
        errBox.style.display = 'block';
      }
    }).catch(function(err){
      sedangLogin = false; tampilBolaLogin(false);
      errBox.textContent = 'Gagal terhubung ke server: ' + err.message;
      errBox.style.display = 'block';
    });
}

function prosesRegistrasi(){
  var nama = (document.getElementById('regNama').value || '').trim();
  var nip = (document.getElementById('regNip').value || '').trim();
  var hp = (document.getElementById('regHp').value || '').trim();
  var email = (document.getElementById('regEmail').value || '').trim();
  var setuju = document.getElementById('regSetuju').checked;
  var errBox = document.getElementById('loginError');
  errBox.style.display = 'none';

  if(email && !/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(email)){
    errBox.textContent = 'Format email tidak valid (boleh dikosongkan).';
    errBox.style.display = 'block';
    try{ errBox.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){}
    return;
  }
  if(!setuju){
    errBox.textContent = 'Centang persetujuan menerima notifikasi — token dan info akun dikirim lewat Telegram/email.';
    errBox.style.display = 'block';
    try{ errBox.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){}
    return;
  }
  if(!nip || !hp || !nama){
    errBox.textContent = 'Nama, NIP, dan No. WhatsApp/Telegram wajib diisi.';
    errBox.style.display = 'block';
    try{ errBox.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){}
    return;
  }
  nip = nip.replace(/\s+/g, '');
  if(!/^\d{18}$/.test(nip)){
    errBox.textContent = 'NIP harus tepat 18 angka (tanpa spasi atau tanda baca). Sekarang terisi ' + nip.length + ' karakter.';
    errBox.style.display = 'block';
    try{ errBox.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){}
    return;
  }

  var regProv = (document.getElementById('regProv').value || '').trim();
  var regKab = (document.getElementById('regKab').value || '').trim();
  if(!regProv){
    errBox.textContent = 'Pilih Provinsi wilayah kerja Anda.';
    errBox.style.display = 'block';
    try{ errBox.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){}
    return;
  }
  if(regKab.length < 3){
    errBox.textContent = 'Isi Kabupaten/Kota wilayah kerja Anda (minimal 3 huruf).';
    errBox.style.display = 'block';
    try{ errBox.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){}
    return;
  }
  if(window.__sedangDaftar) return;
  window.__sedangDaftar = true;
  var btnD = document.getElementById('btnDaftar'), teksD = btnD ? btnD.innerHTML : 'Daftar';
  if(btnD){ btnD.disabled = true; btnD.style.opacity = '.85'; btnD.innerHTML = '<span style="display:inline-block;width:16px;height:16px;border:3px solid rgba(32,24,10,.25);border-top-color:#20180a;border-radius:50%;animation:spin .7s linear infinite;margin-right:8px;vertical-align:-3px"></span>Mendaftar…'; }
  errBox.style.display = 'none';
  var selesaiD = function(){ window.__sedangDaftar = false; if(btnD){ btnD.disabled = false; btnD.style.opacity = ''; btnD.innerHTML = teksD; } };
  panggilAPI('daftarUser', { nama: nama, nip: nip, noWa: hp, jumlahHariDiminta: 1, email: email, setuju: true, provinsi: regProv, kabkota: regKab }).then(function(res){
      if(res.status === 'success'){
        document.getElementById('registerForm').style.display = 'none';
        document.getElementById('registerSuccessBox').style.display = 'block';
        siapkanTautanTelegram_('tgDaftar', res);
      } else {
        errBox.textContent = res.message;
        errBox.style.display = 'block';
        try{ errBox.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){}
      }
      selesaiD();
    }).catch(function(err){
      errBox.textContent = 'Gagal terhubung ke server: ' + err.message;
      errBox.style.display = 'block';
      try{ errBox.scrollIntoView({ behavior:'smooth', block:'center' }); }catch(e){}
      selesaiD();
    });
}

/* =================== WILAYAH KERJA (Provinsi + Kab/Kota) =================== */
const DAFTAR_PROVINSI = ['Aceh','Sumatera Utara','Sumatera Barat','Riau','Kepulauan Riau','Jambi','Sumatera Selatan','Kepulauan Bangka Belitung','Bengkulu','Lampung','DKI Jakarta','Banten','Jawa Barat','Jawa Tengah','DI Yogyakarta','Jawa Timur','Bali','Nusa Tenggara Barat','Nusa Tenggara Timur','Kalimantan Barat','Kalimantan Tengah','Kalimantan Selatan','Kalimantan Timur','Kalimantan Utara','Sulawesi Utara','Gorontalo','Sulawesi Tengah','Sulawesi Barat','Sulawesi Selatan','Sulawesi Tenggara','Maluku','Maluku Utara','Papua','Papua Barat','Papua Barat Daya','Papua Selatan','Papua Tengah','Papua Pegunungan'];
function isiPilihanProvinsi_(){
  ['regProv','wilProv'].forEach(function(id){
    var sel = document.getElementById(id);
    if(!sel || sel.options.length > 1) return;
    DAFTAR_PROVINSI.forEach(function(p){ var o = document.createElement('option'); o.value = p; o.textContent = p; sel.appendChild(o); });
  });
}
var wilayahSudahDitanya = false;
function cekWilayah_(){
  if(wilayahSudahDitanya || !currentUser || currentUser.wilayahLengkap !== false) return;
  var gerbang = document.getElementById('loginGate');
  if(gerbang && getComputedStyle(gerbang).display !== 'none') return; // tunggu gerbang login tertutup
  wilayahSudahDitanya = true;
  isiPilihanProvinsi_();
  var er = document.getElementById('wilErr'); if(er) er.textContent = '';
  document.getElementById('wilayahOverlay').style.display = 'flex';
}
function tutupWilayah(){ var o = document.getElementById('wilayahOverlay'); if(o) o.style.display = 'none'; }
function simpanWilayah(){
  var prov = (document.getElementById('wilProv').value || '').trim();
  var kab = (document.getElementById('wilKab').value || '').trim();
  var er = document.getElementById('wilErr'), btn = document.getElementById('wilBtn');
  if(!prov){ er.textContent = 'Pilih Provinsi dulu.'; return; }
  if(kab.length < 3){ er.textContent = 'Isi Kabupaten/Kota (minimal 3 huruf).'; return; }
  if(!currentUser) return;
  er.textContent = '';
  // UI instan: tutup kotak sekarang, simpan di latar belakang; bila gagal, kotak dibuka lagi dengan pesannya.
  var sebelum = { l: currentUser.wilayahLengkap, p: currentUser.provinsi, k: currentUser.kabkota };
  currentUser.wilayahLengkap = true; currentUser.provinsi = prov; currentUser.kabkota = kab;
  tutupWilayah(); kopKabar_('Wilayah kerja disimpan…', false);
  panggilAPI('simpanWilayah', { nip: currentUser.nip, token: currentUser.token, provinsi: prov, kabkota: kab }).then(function(res){
    if(res.status === 'success'){ currentUser.provinsi = res.provinsi; currentUser.kabkota = res.kabkota; kopKabar_('Wilayah kerja tersimpan ✔', false); }
    else gagalWilayah_(sebelum, res.message || 'Gagal menyimpan.');
  }).catch(function(err){ gagalWilayah_(sebelum, 'Gagal terhubung ke server: ' + err.message); });
}
function gagalWilayah_(sebelum, pesan){
  currentUser.wilayahLengkap = sebelum.l; currentUser.provinsi = sebelum.p; currentUser.kabkota = sebelum.k;
  document.getElementById('wilayahOverlay').style.display = 'flex';
  document.getElementById('wilErr').textContent = pesan;
}
isiPilihanProvinsi_();

function masukKeAplikasi(tahanGerbang){
  muatKopTersimpan_(); terapkanTombolAdmin_();
  setTimeout(cekWilayah_, 1500);
  setTimeout(tampilkanBannerTelegram, 6000); // ajakan Telegram, tidak menghalangi apa pun
  setTimeout(tipLaptop_, 9000);   // saran: paling maksimal di laptop (sekali, hanya di layar kecil)
  setTimeout(fiturBaruDrive_, 4500); // kabar fitur Google Drive (sekali per pengguna)
  terapkanModeTrial_();
  terapkanTombolBayar_();
  // tahanGerbang=true (login manual): gerbang login ditutup nanti, setelah daftar jabatan selesai dimuat.
  if(!tahanGerbang) document.getElementById('loginGate').style.display = 'none';
  // PERBAIKAN BUG: baris ini SEBELUMNYA ikut menghapus class 'role-locked',
  // yang seharusnya HANYA dihapus oleh selectJabatan() setelah pengguna
  // benar-benar memilih jabatan. Akibatnya wizard langsung melompat ke
  // Step 2 dengan data RHK kosong. Login hanya boleh membuka gerbang LOGIN,
  // gerbang "Pilih Jabatan" tetap tampil normal seperti semula.
  if(currentUser && currentUser.nama){
    var fNama = document.getElementById('f_nama');
    if(fNama){ fNama.value = currentUser.nama; fNama.readOnly = true; state.nama = currentUser.nama; }
  }
  if(currentUser && currentUser.nip){
    var fNip = document.getElementById('f_nip');
    if(fNip){ fNip.value = currentUser.nip; fNip.readOnly = true; state.nip = currentUser.nip; }
  }
  updateCreditBadge();

  var btnLogout = document.getElementById('btnLogoutFloating');
  if(btnLogout) btnLogout.style.display = 'inline-flex';
  mulaiPantauIdle();
  mulaiPantauKedaluwarsaToken();
  mulaiSinkronAkun_();

  // PEMBARUAN KEAMANAN: data RHK/Indikator/Rencana Aksi TIDAK LAGI tertanam
  // di kode yang dikirim ke browser sejak awal (dulu bisa dilihat siapa pun
  // lewat DevTools walau belum login). Sekarang baru diambil dari server
  // SETELAH sesi NIP+Token tervalidasi di sini, baru daftar jabatan dirender.
  var roleList = document.getElementById('roleList');
  if(roleList) roleList.innerHTML = '<div class="suanggi-loader" style="padding:10px 0 20px;">' +
    '<svg class="suanggi-loader-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<defs><radialGradient id="suanggiCoreGrad2" cx="50%" cy="50%" r="50%">' +
    '<stop offset="0%" stop-color="#fff5e0"/><stop offset="40%" stop-color="#ff8a3d"/><stop offset="100%" stop-color="#ff2d2d" stop-opacity="0"/>' +
    '</radialGradient></defs>' +
    '<circle class="suanggi-orbit-ring" cx="50" cy="50" r="34"/>' +
    '<circle class="suanggi-core" cx="50" cy="50" r="12" fill="url(#suanggiCoreGrad2)"/>' +
    '<g class="suanggi-orbit"><circle class="suanggi-spark" cx="50" cy="16" r="3" fill="#ff5a36"/></g>' +
    '<g class="suanggi-orbit suanggi-orbit-2"><circle class="suanggi-spark" cx="50" cy="20" r="2.6" fill="#ffb020"/></g>' +
    '<g class="suanggi-orbit suanggi-orbit-3"><circle class="suanggi-spark" cx="50" cy="12" r="2.2" fill="#ffe27a"/></g>' +
    '</svg>' +
    '<p class="suanggi-loader-text" style="color:#fff;">Memuat data jabatan<span class="suanggi-dots"><span>.</span><span>.</span><span>.</span></span></p>' +
    '</div>';

  // CATATAN MIGRASI: ambilDataJabatan() di backend lama melempar exception
  // (throw new Error) saat sesi tidak valid. Di backend REST baru, exception
  // itu ditangkap di server dan dikirim balik sebagai {success:false, message}
  // (bukan HTTP error) — maka di sini pengecekannya memakai res.success,
  // bukan lagi mengandalkan withFailureHandler/exception seperti sebelumnya.
  var pre = window.__jabatanDariLogin; window.__jabatanDariLogin = null;
  var ambilJabatan = pre
    ? Promise.resolve({ success: true, jabatanData: pre.data, jabatanMeta: pre.meta })
    : panggilAPI('ambilDataJabatan', { nip: currentUser.nip, token: currentUser.token });
  ambilJabatan.then(function(res){
      if(res.success){
        JABATAN_DATA = res.jabatanData || {};
        JABATAN_META = res.jabatanMeta || {};
        renderRoleList();
        if(tahanGerbang) selesaiBolaLogin();
      } else {
        if(roleList) roleList.innerHTML = '<p style="text-align:center;color:#dc2626;font-size:12px;padding:20px;">Gagal memuat data jabatan: ' + res.message + '. Coba muat ulang halaman.</p>';
        if(tahanGerbang) selesaiBolaLogin();
      }
    }).catch(function(err){
      if(roleList) roleList.innerHTML = '<p style="text-align:center;color:#dc2626;font-size:12px;padding:20px;">Gagal memuat data jabatan: ' + err.message + '. Coba muat ulang halaman.</p>';
      if(tahanGerbang) selesaiBolaLogin();
    });
}

/* Menutup gerbang login + menghentikan bola setelah tahap memuat jabatan selesai */
function selesaiBolaLogin(){
  sedangLogin = false;
  document.getElementById('loginGate').style.display = 'none';
  tampilBolaLogin(false, true);
  setTimeout(cekWilayah_, 800);
}

/* =================== PANTAU MASA AKTIF TOKEN (Kredit = jumlah hari pakai) =================== */
// Dicek berkala (bukan cuma sekali saat login) supaya kalau masa aktif habis
// SAAT user sedang aktif memakai aplikasi, otomatis logout ke gerbang login
// tanpa perlu menunggu user me-refresh halaman sendiri.
var timerCekExpired = null;
function mulaiPantauKedaluwarsaToken(){
  clearInterval(timerCekExpired);
  if(!currentUser || currentUser.gratis || !currentUser.tanggalExpired) return; // akun Gratis: tanpa batas waktu
  timerCekExpired = setInterval(function(){
    updateCreditBadge();
    if(new Date(currentUser.tanggalExpired) < new Date()) akhiriMasaAktif_();
  }, 5 * 60 * 1000); // cek tiap 5 menit — cukup responsif tanpa membebani server
}
function akhiriMasaAktif_(){
  if(!currentUser) return;
  clearInterval(timerCekExpired); clearInterval(timerSinkronAkun);
  SafeStorage.remove('suanggi_login'); hapusSesiTab_();
  var nipUser = currentUser.nip, namaUser = currentUser.nama, trialHabis = !!currentUser.trial, bayarAktifUser = !!currentUser.bayarAktif;
  currentUser = null; terapkanTombolAdmin_(); tutupAdmin();
  document.body.classList.add('role-locked');
  document.body.classList.remove('step-edit', 'step-rhk');
  document.getElementById('btnLogoutFloating').style.display = 'none';
  document.getElementById('loginGate').style.display = 'flex';
  tampilkanFormPerpanjangan(nipUser, namaUser, trialHabis ? 'Trial 24 jam-mu sudah selesai ☕ Terima kasih sudah mencoba! Yuk lanjut traktir ngopi.' : 'Masa aktif akunmu baru saja berakhir ☕ Yuk perpanjang supaya bisa lanjut.', bayarAktifUser);
}

/* Sinkron otomatis dengan Sheet: bila admin mengubah Kredit / masa aktif / status akun, angka di aplikasi ikut berubah
   (dicek tiap 2 menit selagi aplikasi terlihat, dan segera saat pengguna kembali membuka tab). */
var timerSinkronAkun = null, sinkronTerakhir = 0, sedangSinkron = false;
function sinkronAkun_(){
  if(!currentUser || sedangSinkron || document.hidden) return;
  sedangSinkron = true; sinkronTerakhir = Date.now();
  var nip = currentUser.nip;
  panggilAPI('statusAkun', { nip: nip, token: currentUser.token }).then(function(res){
    sedangSinkron = false;
    if(!currentUser || currentUser.nip !== nip) return;
    if(res && res.status === 'success' && res.data){
      var d = res.data, berubah = (currentUser.tanggalExpired || '') !== (d.tanggalExpired || '') || !!currentUser.gratis !== !!d.gratis || !!currentUser.trial !== !!d.trial;
      // Data diri yang diubah admin di Sheet (NIP / Nama / No. HP) ikut berganti di aplikasi
      var diriBerubah = false;
      if(d.nip && String(d.nip) !== String(currentUser.nip)){
        try{ var kLama = SafeStorage.get(KOP_KEY_PREFIX + String(currentUser.nip)); if(kLama) SafeStorage.set(KOP_KEY_PREFIX + String(d.nip), kLama); }catch(e){}   // kop ikut pindah ke NIP baru
        currentUser.nip = String(d.nip); diriBerubah = true;
        try{ var fP = document.getElementById('f_nip'); if(fP && fP.readOnly){ fP.value = currentUser.nip; if(typeof state !== 'undefined') state.nip = currentUser.nip; } }catch(e){}
      }
      if(typeof d.nama === 'string' && d.nama && d.nama !== currentUser.nama){ currentUser.nama = d.nama; diriBerubah = true; }
      if(typeof d.noWa === 'string' && d.noWa !== (currentUser.noWa || '')){ currentUser.noWa = d.noWa; diriBerubah = true; }
      if(typeof d.email === 'string' && d.email !== String(currentUser.email || '')){
        currentUser.email = d.email; driveEmailBerubah_();
        if(typeof kopKabar_ === 'function') kopKabar_('Email kerja diperbarui ✔', false);
      }
      if(diriBerubah){
        try{
          var fN = document.getElementById('f_nama'); if(fN && fN.readOnly){ fN.value = currentUser.nama; if(typeof state !== 'undefined') state.nama = currentUser.nama; }
          ['userNama','namaUserTampil','loginNamaUser'].forEach(function(id){ var e2 = document.getElementById(id); if(e2) e2.textContent = currentUser.nama; });
          simpanSesiTab_();
        }catch(e){}
        if(typeof kopKabar_ === 'function') kopKabar_('Data dirimu diperbarui oleh admin ✔', false);
      }
      currentUser.kredit = d.kredit; currentUser.tanggalExpired = d.tanggalExpired || '';
      currentUser.gratis = !!d.gratis; currentUser.selaluAktif = !!d.selaluAktif; currentUser.trial = !!d.trial;
      updateCreditBadge(); terapkanModeTrial_();
      if(berubah){
        mulaiPantauKedaluwarsaToken();
        simpanPenandaPerangkat_({ nip: nip, tg: !!currentUser.telegramTerhubung, gratis: !!(d.gratis || d.selaluAktif), exp: d.tanggalExpired || '', habis: false });
        if(typeof kopKabar_ === 'function') kopKabar_('Masa aktif akunmu diperbarui oleh admin ✔', false);
      }
    } else if(res && (res.expired || res.tidakAktif)){
      // Jangan langsung keluar: pastikan sekali lagi (menghindari salah baca sesaat saat Sheet sedang diedit/dikunci)
      var tokenCek = currentUser.token;
      setTimeout(function(){
        if(!currentUser || currentUser.nip !== nip) return;
        panggilAPI('statusAkun', { nip: nip, token: tokenCek }).then(function(r2){
          if(currentUser && currentUser.nip === nip && r2 && (r2.expired || r2.tidakAktif)) akhiriMasaAktif_();
        }).catch(function(){});
      }, 4000);
    }
  }).catch(function(){ sedangSinkron = false; });
}
function mulaiSinkronAkun_(){
  clearInterval(timerSinkronAkun);
  timerSinkronAkun = setInterval(sinkronAkun_, 2 * 60 * 1000);
}
document.addEventListener('visibilitychange', function(){
  if(!document.hidden && currentUser && Date.now() - sinkronTerakhir > 45000) sinkronAkun_();
});

/* =================== LOGOUT & AUTO-LOGOUT KARENA TIDAK AKTIF =================== */
var BATAS_IDLE_MS = 3 * 60 * 60 * 1000; // 3 jam tanpa aktivitas -> otomatis keluar (diukur dengan jam, jadi tidak meleset saat tab di latar belakang)
var timerIdle = null, terakhirAktif = Date.now(), idleTerpasang = false, simpanTsTerakhir = 0;

/* Sesi tab (sessionStorage): bila halaman termuat ulang sendiri (HP membuang tab di latar belakang, tarik-untuk-segarkan,
   browser dalam-aplikasi), pengguna otomatis masuk lagi tanpa mengetik token. Hilang saat tab/browser ditutup & saat logout. */
var KUNCI_SESI_TAB = 'suanggi_sesi_tab';
function simpanSesiTab_(){
  try{ if(currentUser && currentUser.nip && currentUser.token) sessionStorage.setItem(KUNCI_SESI_TAB, JSON.stringify({ nip: currentUser.nip, token: currentUser.token, ts: Date.now() })); }catch(e){}
}
function hapusSesiTab_(){ try{ sessionStorage.removeItem(KUNCI_SESI_TAB); }catch(e){} }

function mulaiPantauIdle(){
  terakhirAktif = Date.now();
  if(idleTerpasang) return; idleTerpasang = true;
  ['mousemove','keydown','click','touchstart','pointerdown','input','focusin','scroll','wheel'].forEach(function(evt){
    document.addEventListener(evt, resetTimerIdle, { passive: true, capture: true });
  });
  setInterval(cekIdle_, 60000);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) cekIdle_(); });
}
function resetTimerIdle(){
  if(!currentUser) return; // hanya berlaku selagi ada sesi login aktif
  terakhirAktif = Date.now();
  if(terakhirAktif - simpanTsTerakhir > 60000){ simpanTsTerakhir = terakhirAktif; simpanSesiTab_(); }
}
function cekIdle_(){
  if(!currentUser) return;
  if(typeof aiPopSedangProses !== 'undefined' && aiPopSedangProses){ terakhirAktif = Date.now(); return; } // jangan putus saat AI sedang bekerja
  if(Date.now() - terakhirAktif > BATAS_IDLE_MS) handleLogout(true);
}

function handleLogout(otomatis){
  clearTimeout(timerIdle); hapusSesiTab_();
  clearInterval(timerCekExpired); clearInterval(timerSinkronAkun);
  SafeStorage.remove('suanggi_login');
  currentUser = null; terapkanTombolAdmin_(); tutupAdmin();

  // PERBAIKAN BUG: location.reload() TIDAK bekerja normal di dalam iframe
  // sandbox Google Apps Script — alih-alih memuat ulang aplikasi dengan
  // benar, browser malah me-reload shell sandbox-nya sendiri yang kosong,
  // sehingga layar jadi putih total sampai pengguna menekan F5 manual.
  // Solusi: reset SEMUA data & tampilan secara manual di JavaScript, tanpa
  // benar-benar memuat ulang halaman. Hasil akhirnya sama (data bersih,
  // aman dipakai bergantian), tapi tanpa bug layar putih.

  // 1) Kembalikan 'state' ke nilai awal yang bersih (hapus draf laporan,
  //    foto yang sudah diunggah, tanda tangan, dsb. — mencegah data
  //    pengguna sebelumnya "nempel" ke sesi berikutnya di perangkat sama).
  Object.keys(state).forEach(function(k){ delete state[k]; });
  Object.assign(state, JSON.parse(JSON.stringify(STATE_AWAL)));
  rhkEditSnap_ = null;
  currentStep = 2;

  // 2) Bersihkan area-area dinamis yang sudah terlanjur dirender ke DOM
  ['rhkPickWrap','dokGrid','lampList','paper'].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.innerHTML = '';
  });
  var ttdBox = document.getElementById('ttdPreviewBox'); if(ttdBox) ttdBox.style.display = 'none';
  var ttdSizeBox = document.getElementById('ttdSizeBox'); if(ttdSizeBox) ttdSizeBox.style.display = 'none';
  if(typeof ttdResetSemua === 'function') ttdResetSemua();
  if(typeof aiJawabanReset === 'function') aiJawabanReset(); // lupakan foto TTD sumber & sembunyikan panel hapus latar
  var dropTtd = document.getElementById('dropTtd'); if(dropTtd) dropTtd.style.display = '';
  document.querySelectorAll('input[type="file"]').forEach(function(inp){ inp.value = ''; });
  var roleBadge = document.getElementById('roleBadgeName'); if(roleBadge) roleBadge.textContent = '-';
  document.getElementById('btnToStep3').disabled = true;
  document.getElementById('btnToStep3Top').disabled = true;

  // 3) Kembalikan tampilan ke gerbang Pilih Jabatan + gerbang Login
  document.getElementById('btnLogoutFloating').style.display = 'none';
  document.body.classList.add('role-locked');
  document.body.classList.remove('step-edit', 'step-rhk');
  document.getElementById('viewRhk').style.display = '';
  document.getElementById('viewEdit').style.display = 'none';

  document.getElementById('loginGate').style.display = 'flex';
  tampilkanFormLogin();

  if(otomatis){
    var errBox = document.getElementById('loginError');
    errBox.textContent = 'Sesi berakhir karena tidak ada aktivitas selama 3 jam. Silakan login kembali.';
    errBox.style.display = 'block';
  }
  // Bersih total: lupakan isian yang diingat perangkat (P2K2) lalu muat ulang halaman (di GitHub Pages reload aman),
  // sehingga login berikutnya benar-benar mulai dari awal. Pesan "sesi berakhir" dibawa lewat sessionStorage.
  SafeStorage.remove(P2K2_INGAT_KEY);
  try{ if(otomatis) sessionStorage.setItem('suanggi_pesan_sesi', '1'); }catch(e){}
  setTimeout(function(){ try{ location.reload(); }catch(e){} }, 60);
}
(function(){
  var ada = false; try{ ada = sessionStorage.getItem('suanggi_pesan_sesi') === '1'; sessionStorage.removeItem('suanggi_pesan_sesi'); }catch(e){}
  if(!ada) return;
  var eb = document.getElementById('loginError');
  if(eb){ eb.textContent = 'Sesi berakhir karena tidak ada aktivitas selama 3 jam. Silakan login kembali.'; eb.style.display = 'block'; }
})();
document.getElementById('btnLogoutFloating').addEventListener('click', function(){
  handleLogout(false);
});
document.getElementById('btnLogoutTop').addEventListener('click', function(){
  handleLogout(false);
});

/* Badge menampilkan SISA HARI AKSES (Kredit = jumlah hari pakai), dihitung
   dari tanggal kedaluwarsa yang dikirim server — bukan lagi sisa kredit AI. */
function updateCreditBadge(){
  try{ if(typeof driveTombolHeader_ === 'function') driveTombolHeader_(); }catch(eD){}
  var badge = document.getElementById('creditBadge');
  if(!badge) return;
  if(currentUser && currentUser.gratis){
    badge.style.display = '';
    badge.textContent = currentUser.selaluAktif ? '✨ Selalu Aktif' : '✨ Akses Gratis';
    badge.classList.remove('low');
    return;
  }
  if(!currentUser || !currentUser.tanggalExpired){ badge.style.display = 'none'; return; }
  var msSisa = new Date(currentUser.tanggalExpired) - new Date();
  if(currentUser.trial){
    var jamSisa = Math.max(0, Math.ceil(msSisa / 3600000));
    badge.style.display = '';
    badge.textContent = '🎁 Trial: sisa ' + jamSisa + ' jam';
    badge.classList.toggle('low', jamSisa <= 6);
    return;
  }
  var hariSisa = Math.max(0, Math.ceil(msSisa / 86400000));
  badge.style.display = '';
  badge.textContent = '⏳ Sisa Akses: ' + hariSisa + ' hari';
  badge.classList.toggle('low', hariSisa <= 3);
}

function showPaywallModal(){
  var overlay = document.getElementById('paywallOverlay');
  if(overlay) overlay.style.display = 'flex';
}

function tutupPaywall(){
  var overlay = document.getElementById('paywallOverlay');
  if(overlay) overlay.style.display = 'none';
}

/* Wrapper panggilan AI dengan pengecekan & pemotongan kredit, dikunci berdasarkan NIP.
   Kredit dikembalikan otomatis (refund) jika panggilan AI ke server gagal. */
async function callClaudeAI_withCredit(prompt){
  try{ return await callClaudeAI_sekali(prompt); }
  catch(err){
    // Gangguan sementara penyedia AI / hasil kosong: ulangi otomatis sekali (kuota tidak terpotong untuk percobaan yang gagal)
    if(err && /sibuk|bermasalah|tidak mengembalikan|kehabisan jatah|terputus|Koneksi/i.test(String(err.message || ''))){
      await new Promise(function(r){ setTimeout(r, 2000); });
      return await callClaudeAI_sekali(prompt);
    }
    throw err;
  }
}
async function callClaudeAI_sekali(prompt){
  if(!currentUser || !currentUser.nip || !currentUser.token){
    throw new Error('Anda belum login. Silakan login kembali.');
  }
  // Validasi sesi (NIP+Token, status aktif, masa aktif) dilakukan di SERVER.
  // Pemakaian AI tidak memotong hari akses.
  return await new Promise((resolve, reject)=>{
    // CATATAN MIGRASI: sempurnakanDenganAI() mengembalikan teks string biasa
    // saat sukses, dan {success:false, message:...} saat gagal (lihat Kode.gs).
    panggilAPI('sempurnakanDenganAI', { nip: currentUser.nip, token: currentUser.token, prompt: prompt }).then(function(res){
      if(res && typeof res === 'object' && res.success === false){
        if(res.perluTraktir){ aiPopTutup(); bukaTrialAi(true); }
        reject(new Error(res.message || 'Permintaan AI gagal.'));
      } else if(typeof res === 'string' && res.trim()){
        resolve(res);
      } else {
        reject(new Error((res && res.message) || 'AI tidak mengembalikan teks.'));
      }
    }).catch(function(err){ reject(new Error(err && err.message ? err.message : 'Permintaan AI gagal.')); });
  });
}

async function generateWithAI(promptBuilder, textareaId, statusId, btn){
  var statusEl = document.getElementById(statusId);
  var ta = document.getElementById(textareaId);
  btn.disabled = true;
  if(statusEl) statusEl.textContent = 'Menghasilkan teks...';
  try{
    var prompt = promptBuilder();
    var text = await callClaudeAI_withCredit(prompt);
    ta.value = text;
    ta.dispatchEvent(new Event('input'));
    if(statusEl) statusEl.textContent = 'Selesai.';
    setTimeout(function(){ if(statusEl) statusEl.textContent=''; }, 2500);
  }catch(err){
    if(statusEl) statusEl.textContent = ('Gagal: ' + err.message);
  }finally{
    btn.disabled = false;
  }
}

cekStatusLogin();
/*__AKHIR_BAGIAN_1__*/
/* =================== DATA: JABATAN & RHK (dari MATRIKS_JABATAN.xlsx) =================== */
let JABATAN_DATA = {}; // PINDAH KE SERVER: kosong sampai login berhasil (lihat ambilDataJabatan di Kode.js)
let JABATAN_META = {}; // idem
/* KOP SURAT: aplikasi TIDAK membawa gambar kop/logo instansi apa pun. Pengguna mengunggah kop unit kerjanya
   sendiri (disimpan hanya di perangkat pengguna, per NIP). Lihat bagian "KOP SURAT UNGGAHAN" di bawah. */
/*__AKHIR_BAGIAN_2__*/
/* =================== STATE =================== */
/* =================== LOGIN & KREDIT: fungsi pendukung UI =================== */
/* =================== STEP 1: ROLE GATE =================== */
function renderRoleList(){
const wrap = document.getElementById('roleList');
wrap.innerHTML = '';
Object.keys(JABATAN_DATA).forEach((key, idx)=>{
const meta = JABATAN_META[key] || {label:key, desc:''};
const div = document.createElement('div');
div.className = 'role-opt';
div.innerHTML = `<div class="r-ic">${idx+1}</div><div><div class="r-name">${meta.label}</div><div class="r-desc">${meta.desc}</div></div>`;
div.addEventListener('click', ()=> selectJabatan(key));
wrap.appendChild(div);
});
}
function selectJabatan(key){
state.jabatan = key;
state.rhkNo = null;
state.aksiIdx = null;
state.pendahuluanTouched = false;
state.kegiatanTouched = false;
document.body.classList.remove('role-locked');
document.getElementById('roleBadgeName').textContent = (JABATAN_META[key]||{}).label || key;
if(currentUser && currentUser.nip && currentUser.token){ panggilAPI('updateUserRole', { nip: currentUser.nip, token: currentUser.token, role: key }).catch(function(){}); }
goToStep(2);
renderRhkPicker();
}
document.getElementById('btnChangeRole').addEventListener('click', ()=>{
document.body.classList.add('role-locked');
});
/* Tombol "Ganti RHK" — hanya tampil & aktif di Langkah 3 (Edit Laporan). */
document.getElementById('btnChangeRhk').addEventListener('click', ()=>{
goToStep(2);
renderRhkPicker();
});
/* =================== STEP INDICATOR =================== */
let currentStep = 2;
function renderSteps(){
const bar = document.getElementById('stepsBar');
const labels = [
{n:1,l:'Pilih Jabatan'},
{n:2,l:'Pilih RHK & Rencana Aksi'},
{n:3,l:'Edit Laporan'}
];
bar.innerHTML = labels.map((s,i)=>{
const cls = s.n < currentStep ? 'done' : (s.n === currentStep ? 'active':'');
const line = i < labels.length-1 ? '<div class="step-line"></div>' : '';
return `<div class="step-item ${cls}"><div class="step-dot">${s.n < currentStep ? '&check;' : s.n}</div><div class="step-label">${s.l}</div></div>${line}`;
}).join('');
}
function goToStep(n){
currentStep = n;
renderSteps();
document.getElementById('viewRhk').style.display = n===2 ? '' : 'none';
document.getElementById('viewEdit').style.display = n===3 ? '' : 'none';
document.body.classList.toggle('step-edit', n===3);
document.body.classList.toggle('step-rhk', n===2); // dipakai CSS untuk menampilkan tombol sticky "Lanjut ke Edit Laporan" di topbar
window.scrollTo({top:0, behavior:'smooth'});
}
/* =================== STEP 2: PILIH RHK & RENCANA AKSI =================== */
function renderRhkPicker(){
const wrap = document.getElementById('rhkPickWrap');
const list = JABATAN_DATA[state.jabatan] || [];
wrap.innerHTML = '';
list.forEach(item=>{
const sel = state.rhkNo === item.no;
const box = document.createElement('div');
box.className = 'rhk-pick' + (sel ? ' sel' : '');
box.innerHTML = `
<label class="rhk-pick-head">
<input type="radio" name="rhkPick" ${sel?'checked':''} data-rhk="${item.no}">
<div>
<div class="rhk-pick-no">RHK #${item.no}</div>
<div class="rhk-pick-title">${item.rhk}</div>
<div class="rhk-pick-sub">${item.rhkPimpinan}</div>
<span class="rhk-pick-indikator">Indikator: ${item.indikator || '-'}</span>
</div>
</label>
<div class="aksi-wrap">
<div class="aksi-title">Pilih 1 Rencana Aksi yang Dikerjakan</div>
${item.aksi.map((a,idx)=>`
<label class="aksi-opt">
<input type="radio" name="aksiPick-${item.no}" data-aksi="${item.no}:${idx}" ${sel && state.aksiIdx===idx?'checked':''}>
<span>${a}</span>
</label>`).join('')}
</div>`;
wrap.appendChild(box);
});
wrap.querySelectorAll('[data-rhk]').forEach(r=>{
r.addEventListener('change', ()=>{
state.rhkNo = parseInt(r.dataset.rhk,10);
state.aksiIdx = null;
renderRhkPicker();
checkStep2Complete();
});
});
wrap.querySelectorAll('[data-aksi]').forEach(r=>{
r.addEventListener('change', ()=>{
const [no, idx] = r.dataset.aksi.split(':');
state.rhkNo = parseInt(no,10);
state.aksiIdx = parseInt(idx,10);
checkStep2Complete();
});
});
checkStep2Complete();
}
function checkStep2Complete(){
var siap = (state.rhkNo !== null && state.aksiIdx !== null);
document.getElementById('btnToStep3').disabled = !siap;
document.getElementById('btnToStep3Top').disabled = !siap; // versi sticky di topbar ikut disable/enable bersamaan
}
var rhkEditSnap_ = null;   // RHK yang terakhir dipakai di Edit Laporan (untuk deteksi ganti RHK)
function lanjutKeEditLaporan(){
if(rhkEditSnap_ !== null && rhkEditSnap_ !== state.rhkNo && ((state.dok && state.dok.length) || (state.lamp && state.lamp.length))){
  if(!window.confirm('Kamu mengganti RHK.\n\nFoto dokumentasi dan lampiran dari RHK sebelumnya akan dihapus agar tidak tercampur dengan laporan baru.\n\nLanjutkan?')) return;
  state.dok = []; state.lamp = [];
  try{ renderDokGrid(); renderLampList(); }catch(e){}
}
rhkEditSnap_ = state.rhkNo;
goToStep(3);
renderBSummary();
p2k2Setup();
maybeAutofillPendahuluan();
maybeAutofillKegiatan();
renderPreview();
fitPreviewZoom();
}
document.getElementById('btnToStep3').addEventListener('click', lanjutKeEditLaporan);
document.getElementById('btnToStep3Top').addEventListener('click', lanjutKeEditLaporan);
document.getElementById('btnBackStep2').addEventListener('click', ()=>{
goToStep(2);
renderRhkPicker();
});
function getSelectedRhk(){
const list = JABATAN_DATA[state.jabatan] || [];
return list.find(r=> r.no === state.rhkNo) || null;
}
function getSelectedAksiText(){
const item = getSelectedRhk();
if(!item || state.aksiIdx===null) return '';
return item.aksi[state.aksiIdx] || '';
}
/* =================== STEP 3: RENDER B SUMMARY (no checkboxes) =================== */
function renderBSummary(){
const item = getSelectedRhk();
document.getElementById('bRhkVal').textContent = item ? item.rhk : '-';
document.getElementById('bAksiVal').textContent = getSelectedAksiText() || '-';
}
/* =================== DASAR HUKUM (dynamic lines) =================== */
function renderDasar(){
const wrap = document.getElementById('dasarWrap');
wrap.innerHTML = '';
state.dasar.forEach((d,i)=>{
const row = document.createElement('div');
row.style.display='flex'; row.style.gap='6px'; row.style.marginBottom='6px';
row.innerHTML = `<input type="text" data-dasar-idx="${i}" value="${d.replace(/"/g,'&quot;')}" style="flex:1;">
<button type="button" class="btn btn-outline doc-remove" data-dasar-del="${i}">&times;</button>`;
wrap.appendChild(row);
});
wrap.querySelectorAll('[data-dasar-idx]').forEach(inp=>{
inp.addEventListener('input', ()=>{ state.dasar[+inp.dataset.dasarIdx] = inp.value; renderPreview(); });
});
wrap.querySelectorAll('[data-dasar-del]').forEach(btn=>{
btn.addEventListener('click', ()=>{ state.dasar.splice(+btn.dataset.dasarDel,1); renderDasar(); renderPreview(); });
});
}
document.getElementById('btnAddDasar').addEventListener('click', ()=>{
state.dasar.push('');
renderDasar();
});
/* =================== FILE UPLOADS (ttd, dok, lampiran) =================== */
function fileToDataUrl(file){
return new Promise((res,rej)=>{
const r = new FileReader();
r.onload = ()=> res(r.result);
r.onerror = rej;
r.readAsDataURL(file);
});
}
function fmtBytes(b){
if(b<1024) return b+' B';
if(b<1024*1024) return (b/1024).toFixed(1)+' KB';
return (b/1024/1024).toFixed(1)+' MB';
}
const dropTtd = document.getElementById('dropTtd');
const f_ttd = document.getElementById('f_ttd');
const f_ttdSize = document.getElementById('f_ttdSize');
const TTD_DEFAULT_MAX_W = 130;   // lebar bawaan TTD di lembar (px)
const TTD_GAMBAR_W = 150;        // lebar bawaan untuk TTD yang digambar langsung
const TTD_MAX_PX = 800;          // sisi terpanjang gambar TTD disimpan maksimal segini (hemat memori & ukuran PDF)
const TTD_BG_DEFAULT = 35;       // kekuatan hapus latar bawaan (0-100)

// @@TTD_PURE_START
/* ---------- Pemrosesan gambar TTD: hapus latar -> PNG transparan (dikerjakan di browser) ---------- */
/* Kecilkan gambar ke kanvas dengan sisi terpanjang <= maxPx (tidak pernah diperbesar). */
function ttdBuatKanvas(img, maxPx){
  const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
  const sk = Math.min(1, maxPx / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * sk)), h = Math.max(1, Math.round(h0 * sk));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  return c;
}
/* Apakah gambar ini sudah punya bagian transparan (mis. PNG hasil edit)? */
function ttdSudahTransparan(kanvas){
  const d = kanvas.getContext('2d').getImageData(0, 0, kanvas.width, kanvas.height).data;
  let n = 0;
  for(let p = 3; p < d.length; p += 4){ if(d[p] < 250) n++; }
  return n > (d.length / 4) * 0.005;
}
/* Potong kanvas ke kotak terkecil yang memuat piksel tak-transparan (+ padding). null jika kosong. */
function ttdPotongKotak(kanvas, pad){
  const w = kanvas.width, h = kanvas.height;
  const d = kanvas.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for(let y = 0; y < h; y++){
    for(let x = 0, p = (y * w) * 4 + 3; x < w; x++, p += 4){
      if(d[p] > 10){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    }
  }
  if(x1 < 0) return null;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const c = document.createElement('canvas');
  c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  c.getContext('2d').drawImage(kanvas, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
  return c;
}
/* Hapus latar kertas dari foto/scan tanda tangan.
   1) Warna kertas diperkirakan PER WILAYAH (grid, persentil 85 tiap kanal) -> bayangan & cahaya
      tidak merata tidak ikut dianggap tinta.
   2) Seberapa lebih gelap sebuah piksel dibanding kertas di sekitarnya => alpha (transparansi) halus.
   3) Warna tinta dikembalikan ke warna aslinya (un-blend terhadap kertas) agar tepi tidak berhalo putih.
   kekuatan 0-100: makin besar makin agresif membuang latar/bayangan. Mengembalikan kanvas (sudah dipotong rapat) atau null jika kosong. */
function ttdHapusLatar(src, kekuatan){
  const w = src.width, h = src.height;
  const d = src.getContext('2d').getImageData(0, 0, w, h).data;
  const GX = Math.max(2, Math.min(16, Math.round(w / 40))), GY = Math.max(2, Math.min(16, Math.round(h / 40)));
  const bg = new Float32Array(GX * GY * 3);
  const hist = new Uint32Array(256);
  for(let gy = 0; gy < GY; gy++){
    const y0 = Math.floor(gy * h / GY), y1 = Math.floor((gy + 1) * h / GY);
    for(let gx = 0; gx < GX; gx++){
      const x0 = Math.floor(gx * w / GX), x1 = Math.floor((gx + 1) * w / GX);
      const total = Math.max(1, (x1 - x0) * (y1 - y0));
      for(let c = 0; c < 3; c++){
        hist.fill(0);
        for(let y = y0; y < y1; y++){
          let p = (y * w + x0) * 4 + c;
          for(let x = x0; x < x1; x++, p += 4) hist[d[p]]++;
        }
        const target = total * 0.85; let acc = 0, v = 255;
        for(let i = 0; i < 256; i++){ acc += hist[i]; if(acc >= target){ v = i; break; } }
        bg[(gy * GX + gx) * 3 + c] = v;
      }
    }
  }
  // bobot interpolasi bilinear antar pusat sel (dihitung sekali per kolom/baris)
  const xi0 = new Int32Array(w), xi1 = new Int32Array(w), xt = new Float32Array(w);
  for(let x = 0; x < w; x++){
    const f = (x + 0.5) * GX / w - 0.5, a = Math.max(0, Math.min(GX - 1, Math.floor(f)));
    xi0[x] = a; xi1[x] = Math.min(GX - 1, a + 1); xt[x] = Math.max(0, Math.min(1, f - a));
  }
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const octx = out.getContext('2d');
  const img = octx.createImageData(w, h), o = img.data;
  const t0 = 0.04 + (Math.max(0, Math.min(100, kekuatan)) / 100) * 0.30; // lebih terang dari ini => latar penuh
  const t1 = t0 + 0.20;                                                     // lebih gelap dari ini => tinta penuh
  const bgc = [0, 0, 0];
  for(let y = 0; y < h; y++){
    const f = (y + 0.5) * GY / h - 0.5, ya = Math.max(0, Math.min(GY - 1, Math.floor(f)));
    const yb = Math.min(GY - 1, ya + 1), yt = Math.max(0, Math.min(1, f - ya));
    for(let x = 0; x < w; x++){
      const p = (y * w + x) * 4;
      for(let c = 0; c < 3; c++){
        const a00 = bg[(ya * GX + xi0[x]) * 3 + c], a01 = bg[(ya * GX + xi1[x]) * 3 + c];
        const a10 = bg[(yb * GX + xi0[x]) * 3 + c], a11 = bg[(yb * GX + xi1[x]) * 3 + c];
        const tx = xt[x];
        bgc[c] = (a00 + (a01 - a00) * tx) * (1 - yt) + (a10 + (a11 - a10) * tx) * yt;
      }
      const R = d[p], G = d[p + 1], B = d[p + 2];
      const L = 0.299 * R + 0.587 * G + 0.114 * B;
      const Lb = 0.299 * bgc[0] + 0.587 * bgc[1] + 0.114 * bgc[2];
      let dark = Lb > 20 ? (Lb - L) / Lb : 0;
      let al = (dark - t0) / (t1 - t0);
      if(al <= 0.004){ o[p + 3] = 0; continue; }
      if(al > 1) al = 1;
      al = al * al * (3 - 2 * al);                    // smoothstep: tepi goresan halus
      const den = Math.max(al, 0.25);
      const ch = [R, G, B];
      for(let c = 0; c < 3; c++){
        let v = (ch[c] - bgc[c] * (1 - al)) / den;      // warna tinta asli (un-blend dari kertas)
        o[p + c] = v < 0 ? 0 : (v > 255 ? 255 : v);
      }
      o[p + 3] = Math.round(al * 255);
    }
  }
  octx.putImageData(img, 0, 0);
  return ttdPotongKotak(out, 3);
}
// @@TTD_PURE_END

/* Zoom pratinjau lembar (CSS zoom/scale) -- dipakai agar geser & ubah-ukuran TTD mengikuti kursor/jari 1:1. */
function getPreviewZoom(){
  const a = document.getElementById('paper');
  if(!a) return 1;
  const z = parseFloat(a.style.zoom);
  if(z > 0) return z;
  const m = /scale\(([\d.]+)\)/.exec(a.style.transform || '');
  return m ? (parseFloat(m[1]) || 1) : 1;
}

let ttdOrig = null; // {kanvas, sudahTransparan, name} -- sumber foto TTD agar slider bisa memproses ulang
function ttdUkuranByte(url){
  const i = url.indexOf(',');
  return Math.round((url.length - (i + 1)) * 3 / 4);
}
function ttdResetSemua(){
  ttdOrig = null;
  const bgBox = document.getElementById('ttdBgBox'); if(bgBox) bgBox.style.display = 'none';
}
/* Proses ulang foto TTD lalu pasang ke state. kekuatan: angka 0-100 = hapus latar otomatis,
   null = pakai gambar asli apa adanya (latar putih ikut tercetak). */
function ttdTerapkan(kekuatan, awal){
  if(!ttdOrig) return;
  let kanvas, mode, url;
  if(ttdOrig.sudahTransparan){
    kanvas = ttdPotongKotak(ttdOrig.kanvas, 3) || ttdOrig.kanvas; mode = 'transparan';
    url = kanvas.toDataURL('image/png');
  } else if(kekuatan === null){
    kanvas = ttdOrig.kanvas; mode = 'asli';
    url = kanvas.toDataURL('image/jpeg', 0.92);
  } else {
    kanvas = ttdHapusLatar(ttdOrig.kanvas, kekuatan); mode = 'auto';
    if(!kanvas){
      const st = document.getElementById('ttdBgLabel');
      if(st) st.textContent = 'hasil kosong — kurangi kekuatan';
      return;
    }
    url = kanvas.toDataURL('image/png');
  }
  const prev = state.ttd;
  const width = (awal || !prev) ? Math.min(TTD_DEFAULT_MAX_W, kanvas.width) : prev.width;
  const height = Math.max(1, Math.round(width * kanvas.height / kanvas.width));
  state.ttd = {name: ttdOrig.name, size: ttdUkuranByte(url), url, width, height,
               offsetX: prev ? prev.offsetX : 0, offsetY: prev ? prev.offsetY : 0,
               mode, kekuatan: (mode === 'auto' ? kekuatan : (prev ? prev.kekuatan : TTD_BG_DEFAULT))};
  renderTtd(); renderPreview();
}
async function ttdMuatFile(file){
  if(!file) return;
  const url = await fileToDataUrl(file);
  const img = await new Promise((resolve)=>{
    const im = new Image();
    im.onload = ()=> resolve(im);
    im.onerror = ()=> resolve(null);
    im.src = url;
  });
  if(!img){ alert('Gambar tidak dapat dibaca. Gunakan file JPG atau PNG.'); return; }
  const kanvas = ttdBuatKanvas(img, TTD_MAX_PX);
  ttdOrig = {kanvas, sudahTransparan: ttdSudahTransparan(kanvas), name: file.name};
  state.ttd = null; // foto baru: posisi & ukuran dimulai dari bawaan
  ttdTerapkan(TTD_BG_DEFAULT, true);
}
dropTtd.addEventListener('click', ()=> f_ttd.click());
dropTtd.addEventListener('dragover', (e)=>{ e.preventDefault(); });
dropTtd.addEventListener('drop', (e)=>{
  e.preventDefault();
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if(f) ttdMuatFile(f);
});
f_ttd.addEventListener('change', async ()=>{
  const file = f_ttd.files[0];
  await ttdMuatFile(file);
  f_ttd.value = '';
});
(function(){
  const slider = document.getElementById('f_ttdBg');
  let timer = null;
  slider.addEventListener('input', ()=>{
    document.getElementById('ttdBgLabel').textContent = slider.value + '%';
    clearTimeout(timer);
    timer = setTimeout(()=>{ if(ttdOrig && state.ttd && state.ttd.mode !== 'asli') ttdTerapkan(parseInt(slider.value, 10), false); }, 90);
  });
})();
document.getElementById('btnRemoveTtd').addEventListener('click', ()=>{
state.ttd = null; ttdOrig = null; f_ttd.value=''; renderTtd(); renderPreview();
});

/* ---------- Pad: gambar tanda tangan langsung dengan jari/mouse (hasil otomatis transparan) ---------- */
(function(){
  const overlay = document.getElementById('ttdPadOverlay');
  const cv = document.getElementById('ttdPadCanvas');
  if(!overlay || !cv) return;
  const ctx = cv.getContext('2d');
  let strokes = [], cur = null, warna = '#111111', raf = 0;

  function gambarGoresan(s){
    ctx.strokeStyle = s.c; ctx.fillStyle = s.c; ctx.lineWidth = s.w;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const p = s.p;
    if(p.length === 1){ ctx.beginPath(); ctx.arc(p[0][0], p[0][1], s.w / 2, 0, Math.PI * 2); ctx.fill(); return; }
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for(let i = 1; i < p.length - 1; i++){
      const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
      ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my);   // kurva halus antar titik
    }
    const l = p[p.length - 1]; ctx.lineTo(l[0], l[1]); ctx.stroke();
  }
  function gambarUlang(){
    ctx.clearRect(0, 0, cv.width, cv.height);
    strokes.forEach(gambarGoresan);
  }
  function jadwalkan(){ if(!raf) raf = requestAnimationFrame(()=>{ raf = 0; gambarUlang(); }); }
  function posisi(e){
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height];
  }
  cv.addEventListener('pointerdown', (e)=>{
    e.preventDefault();
    try{ cv.setPointerCapture(e.pointerId); }catch(_){}
    const r = cv.getBoundingClientRect();
    const tebal = parseInt(document.getElementById('ttdPadWidth').value, 10) * (cv.width / r.width); // tebal mengikuti tampilan layar
    cur = {c: warna, w: tebal, p: [posisi(e)]};
    strokes.push(cur);
    jadwalkan();
  });
  cv.addEventListener('pointermove', (e)=>{
    if(!cur) return;
    e.preventDefault();
    const list = (e.getCoalescedEvents && e.getCoalescedEvents().length) ? e.getCoalescedEvents() : [e];
    list.forEach(ev => cur.p.push(posisi(ev)));
    jadwalkan();
  });
  function akhiri(){ cur = null; }
  cv.addEventListener('pointerup', akhiri);
  cv.addEventListener('pointercancel', akhiri);

  document.getElementById('ttdPadColors').addEventListener('click', (e)=>{
    const b = e.target.closest('.ttd-pad-swatch'); if(!b) return;
    warna = b.getAttribute('data-color');
    document.querySelectorAll('#ttdPadColors .ttd-pad-swatch').forEach(x => x.classList.toggle('active', x === b));
  });
  document.getElementById('ttdPadUndo').addEventListener('click', ()=>{ strokes.pop(); gambarUlang(); });
  document.getElementById('ttdPadClear').addEventListener('click', ()=>{ strokes = []; gambarUlang(); });
  function tutup(){ overlay.classList.remove('open'); cur = null; }
  document.getElementById('ttdPadCancel').addEventListener('click', tutup);
  document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && overlay.classList.contains('open')) tutup(); });
  document.getElementById('btnDrawTtd').addEventListener('click', ()=>{
    strokes = []; cur = null; gambarUlang();
    overlay.classList.add('open');
  });
  document.getElementById('ttdPadSave').addEventListener('click', ()=>{
    if(!strokes.length){ alert('Belum ada tanda tangan yang digambar.'); return; }
    const kecil = ttdPotongKotak(cv, 6);
    if(!kecil){ alert('Belum ada tanda tangan yang digambar.'); return; }
    const url = kecil.toDataURL('image/png');
    ttdOrig = null; // hasil gambar tidak diproses ulang (sudah transparan)
    const width = Math.min(TTD_GAMBAR_W, kecil.width);
    const height = Math.max(1, Math.round(width * kecil.height / kecil.width));
    state.ttd = {name: 'Tanda tangan (digambar)', size: ttdUkuranByte(url), url, width, height,
                 offsetX: 0, offsetY: 0, mode: 'gambar', kekuatan: TTD_BG_DEFAULT};
    tutup();
    renderTtd(); renderPreview();
  });
})();
function renderTtd(){
ttdSinkronUi_();
const box = document.getElementById('ttdPreviewBox');
const sizeBox = document.getElementById('ttdSizeBox');
const bgBox = document.getElementById('ttdBgBox');
if(state.ttdMode === 'qr'){
box.style.display='none';
if(bgBox) bgBox.style.display='none';
sizeBox.style.display='block';
f_ttdSize.value = state.qr.width;
document.getElementById('ttdSizeLabel').textContent = state.qr.width + ' px';
} else if(state.ttdMode === 'gambar' && state.ttd){
box.style.display='flex';
document.getElementById('ttdPreviewImg').src = state.ttd.url;
const info = state.ttd.mode === 'gambar' ? ' · digambar langsung'
  : state.ttd.mode === 'transparan' ? ' · sudah transparan'
  : state.ttd.mode === 'asli' ? ' · gambar asli (latar ikut tercetak)'
  : ' · latar dihapus otomatis';
document.getElementById('ttdFileName').textContent = state.ttd.name;
document.getElementById('ttdFileSize').textContent = fmtBytes(state.ttd.size) + info;
sizeBox.style.display='block';
f_ttdSize.value = state.ttd.width;
document.getElementById('ttdSizeLabel').textContent = state.ttd.width + ' px';
// Panel "Kekuatan Hapus Latar" hanya untuk foto/scan yang bisa diproses ulang
const bisaProses = !!(ttdOrig && !ttdOrig.sudahTransparan && state.ttd.mode !== 'gambar');
if(bgBox) bgBox.style.display = bisaProses ? 'block' : 'none';
if(bisaProses){
  const sl = document.getElementById('f_ttdBg');
  const k = state.ttd.kekuatan != null ? state.ttd.kekuatan : TTD_BG_DEFAULT;
  if(document.activeElement !== sl) sl.value = k; // jangan "menarik balik" slider saat sedang diseret
  sl.disabled = (state.ttd.mode === 'asli');
  document.getElementById('ttdBgLabel').textContent = state.ttd.mode === 'asli' ? 'nonaktif' : (sl.value + '%');
}
} else {
box.style.display='none';
sizeBox.style.display='none';
if(bgBox) bgBox.style.display='none';
}
}
f_ttdSize.addEventListener('input', ()=>{
if(!ttdAktif_()) return;
const ratio = ttdAktif_().height / ttdAktif_().width;
const newW = parseInt(f_ttdSize.value, 10);
ttdAktif_().width = newW;
ttdAktif_().height = Math.round(newW * ratio);
document.getElementById('ttdSizeLabel').textContent = newW + ' px';
renderPreview();
});
/* Seret titik biru pada gambar TTD di lembar pratinjau untuk mengubah ukuran secara langsung. */
function attachTtdResizeHandle(container){
if(!container) return;
const handle = container.querySelector('.ttd-resize-handle');
const box = container.querySelector('.ttd-resizable');
if(!handle || !box || !ttdAktif_()) return;
const ratio = ttdAktif_().height / ttdAktif_().width;
handle.addEventListener('mousedown', (e)=>{
e.preventDefault();
const startX = e.clientX;
const startW = ttdAktif_().width;
const zm = getPreviewZoom();
function onMove(ev){
let newW = Math.max(40, Math.min(260, Math.round(startW + (ev.clientX - startX) / zm)));
ttdAktif_().width = newW;
ttdAktif_().height = Math.round(newW * ratio);
box.style.width = newW + 'px';
box.style.height = ttdAktif_().height + 'px';
f_ttdSize.value = newW;
document.getElementById('ttdSizeLabel').textContent = newW + ' px';
}
function onUp(){
document.removeEventListener('mousemove', onMove);
document.removeEventListener('mouseup', onUp);
renderPreview();
}
document.addEventListener('mousemove', onMove);
document.addEventListener('mouseup', onUp);
});
handle.addEventListener('touchstart', (e)=>{
e.preventDefault(); // PERBAIKAN: cegah gestur scroll/zoom bawaan browser ikut aktif saat mulai menyeret
const t = e.touches[0]; if(!t) return;
const startX = t.clientX;
const startW = ttdAktif_().width;
const zm = getPreviewZoom();
function onMove(ev){
ev.preventDefault(); // PERBAIKAN: tanpa ini, layar HP ikut ter-scroll saat jari menggeser titik resize
const tt = ev.touches[0]; if(!tt) return;
let newW = Math.max(40, Math.min(260, Math.round(startW + (tt.clientX - startX) / zm)));
ttdAktif_().width = newW;
ttdAktif_().height = Math.round(newW * ratio);
box.style.width = newW + 'px';
box.style.height = ttdAktif_().height + 'px';
f_ttdSize.value = newW;
document.getElementById('ttdSizeLabel').textContent = newW + ' px';
}
function onEnd(){
document.removeEventListener('touchmove', onMove);
document.removeEventListener('touchend', onEnd);
renderPreview();
}
document.addEventListener('touchmove', onMove, {passive:false}); // PERBAIKAN: passive:false wajib agar preventDefault() di atas benar-benar berfungsi
document.addEventListener('touchend', onEnd);
}, {passive:false});
}
/* Seret badan gambar TTD (di luar titik biru resize) untuk memindah posisinya secara manual. */
function attachTtdDragHandle(container){
if(!container) return;
const box = container.querySelector('.ttd-resizable');
if(!box || !ttdAktif_()) return;
function applyTransform(){
box.style.transform = `translate(calc(-50% + ${ttdAktif_().offsetX||0}px), ${ttdAktif_().offsetY||0}px)`;
}
box.addEventListener('mousedown', (e)=>{
if(e.target.classList.contains('ttd-resize-handle')) return;
e.preventDefault();
const startX = e.clientX, startY = e.clientY;
const startOX = ttdAktif_().offsetX||0, startOY = ttdAktif_().offsetY||0;
const zm = getPreviewZoom(); // pratinjau diperkecil (CSS zoom): bagi dengan zoom agar gambar mengikuti kursor 1:1
function onMove(ev){
ttdAktif_().offsetX = startOX + (ev.clientX - startX) / zm;
ttdAktif_().offsetY = startOY + (ev.clientY - startY) / zm;
applyTransform();
}
function onUp(){
document.removeEventListener('mousemove', onMove);
document.removeEventListener('mouseup', onUp);
renderPreview();
}
document.addEventListener('mousemove', onMove);
document.addEventListener('mouseup', onUp);
});
box.addEventListener('touchstart', (e)=>{
if(e.target.classList.contains('ttd-resize-handle')) return;
e.preventDefault(); // PERBAIKAN: cegah gestur scroll/zoom bawaan browser ikut aktif saat mulai menyeret
const t = e.touches[0]; if(!t) return;
const startX = t.clientX, startY = t.clientY;
const startOX = ttdAktif_().offsetX||0, startOY = ttdAktif_().offsetY||0;
const zm = getPreviewZoom();
function onMove(ev){
ev.preventDefault(); // PERBAIKAN: tanpa ini, layar HP ikut ter-scroll saat jari menggeser tanda tangan
const tt = ev.touches[0]; if(!tt) return;
ttdAktif_().offsetX = startOX + (tt.clientX - startX) / zm;
ttdAktif_().offsetY = startOY + (tt.clientY - startY) / zm;
applyTransform();
}
function onEnd(){
document.removeEventListener('touchmove', onMove);
document.removeEventListener('touchend', onEnd);
renderPreview();
}
document.addEventListener('touchmove', onMove, {passive:false}); // PERBAIKAN: passive:false wajib agar preventDefault() di atas benar-benar berfungsi
document.addEventListener('touchend', onEnd);
}, {passive:false});
}

/* =================== TTD: 3 PILIHAN (tanpa / gambar / QR verifikasi) =================== */
var VERIF_URL = 'https://moluccan-rock.github.io/suanggi-pkh/verifikasi.html';
var INFO_URL = 'https://moluccan-rock.github.io/suanggi-pkh/info.html';
var qrCache_ = { teks: '', url: '' };
/* Objek tanda tangan yang sedang aktif (untuk pratinjau, geser, ubah ukuran). null = tanpa TTD. */
function ttdAktif_(){
  if(state.ttdMode === 'tanpa') return null;
  if(state.ttdMode === 'qr'){
    const teks = qrIsiTeks_();
    if(qrCache_.teks !== teks || !qrCache_.url){ qrCache_ = { teks: teks, url: qrBuatGambar_(teks) }; }
    if(!qrCache_.url) return null;
    state.qr.url = qrCache_.url;
    return state.qr;
  }
  return state.ttd;
}
function qrBuatGambar_(teks){
  try{
    if(!window.qrcode) return '';
    const q = window.qrcode(0, 'L'); q.addData(teks); q.make();
    const n = q.getModuleCount(), sel = 8, m = 2, px = (n + 2 * m) * sel;
    const c = document.createElement('canvas'); c.width = px; c.height = px;
    const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, px, px); g.fillStyle = '#000000';
    for(let r = 0; r < n; r++) for(let k = 0; k < n; k++) if(q.isDark(r, k)) g.fillRect((k + m) * sel, (r + m) * sel, sel, sel);
    return c.toDataURL('image/png');
  }catch(e){ return ''; }
}
function qrMuatPustaka_(){
  if(window.qrcode) return Promise.resolve(true);
  return __loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js', 7000)
    .catch(function(){ return __loadScriptOnce('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js', 7000); })
    .then(function(){ return !!window.qrcode; }, function(){ return false; });
}
function ttdSinkronUi_(){
  try{
    document.querySelectorAll('input[name=ttdMode]').forEach(function(r){ r.checked = (r.value === state.ttdMode); });
    const gb = document.getElementById('ttdGambarBox'); if(gb) gb.style.display = (state.ttdMode === 'gambar') ? '' : 'none';
    const qb = document.getElementById('ttdQrBox'); if(qb) qb.style.display = (state.ttdMode === 'qr') ? 'block' : 'none';
  }catch(e){}
}
function ttdUbahMode_(mode){
  state.ttdMode = mode;
  qrCache_ = { teks: '', url: '' };
  if(mode === 'qr'){
    qrMuatPustaka_().then(function(ok){
      if(!ok) kopKabar_('Komponen QR belum bisa dimuat (periksa koneksi internet). Pilih "QR Verifikasi" lagi setelah tersambung.', true);
      renderTtd(); renderPreview();
    });
  }
  renderTtd(); renderPreview();
}
document.querySelectorAll('input[name=ttdMode]').forEach(function(r){ r.addEventListener('change', function(){ if(r.checked) ttdUbahMode_(r.value); }); });

/* QR identitas dokumen: murni di perangkat (tanpa server, tanpa catatan), isinya teks ringkas identitas pembuat & periode laporan. */
function qrPotong_(t, maks){ t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > maks ? t.slice(0, maks - 1).replace(/\s+\S*$/, '') + '…' : t; }
function qrIsiTeks_(){
  const u = currentUser || {};
  const item = getSelectedRhk();
  const jab = (JABATAN_META[state.jabatan] || {}).label || state.jabatan || '';
  const n = new Date(), tgl = ('0' + n.getDate()).slice(-2) + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + n.getFullYear();
  const bln = Math.max(0, DRIVE_BULAN.indexOf(state.bulan));
  const data = [1, String(u.nama || '').toUpperCase(), String(u.nip || ''), jab, '',
                String(u.kabkota || ''), String(u.provinsi || ''), parseInt(state.tahun, 10) || n.getFullYear(), bln, item ? item.no : 0, tgl, state.qr.folderId || '',
                qrPotong_(item ? item.rhk : '', 60), '', namaFilePdf().replace(/\.pdf$/i, '')];
  let b64 = '';
  try{ b64 = btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }catch(e){ b64 = ''; }
  return INFO_URL + '#' + b64;
}
/* Dipanggil sebelum PDF dibuat bila mode QR: cukup memastikan pustaka QR sudah dimuat (tanpa server). */
async function qrSiapkanUntukPdf_(){
  if(state.ttdMode !== 'qr') return;
  if(!(await qrMuatPustaka_())){ const e = new Error('Komponen QR belum bisa dimuat. Periksa koneksi internet lalu coba lagi, atau pilih "Tanpa tanda tangan".'); e.qrGagal = true; throw e; }
  qrCache_ = { teks: '', url: '' };   // isi QR dihitung ulang dengan data terbaru
}
function qrCatatTujuan_(){}        // (tidak dipakai: QR identitas tidak memakai server)
function qrCatatFolderPublik_(){}  // (tidak dipakai)

const DOK_MAX_DIM = 1800;
/* ---- Pipeline foto yang aman untuk Safari (Mac/iPhone/iPad), Chrome, Edge, Firefox, Android ---- */
function fotoKodeError(kode, pesan, asli){
const e = new Error(pesan); e.kode = kode; e.asli = asli; return e;
}
function jedaUI(){ return new Promise(r=> setTimeout(r, 0)); }
/* Decode ke sumber gambar. Urutan: createImageBitmap (orientasi EXIF dihormati) -> <img> via object URL -> <img> via data URL. */
async function dekodeGambar(blob){
if(typeof createImageBitmap === 'function'){
try{
const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
if(bmp && bmp.width) return { src: bmp, w: bmp.width, h: bmp.height, tutup: ()=>{ try{ bmp.close(); }catch(e){} } };
}catch(e){}
try{
const bmp2 = await createImageBitmap(blob);
if(bmp2 && bmp2.width) return { src: bmp2, w: bmp2.width, h: bmp2.height, tutup: ()=>{ try{ bmp2.close(); }catch(e){} } };
}catch(e){}
}
const muatImg = (url)=> new Promise((resolve, reject)=>{
const im = new Image();
im.onload = ()=> (im.naturalWidth ? resolve(im) : reject(new Error('gambar kosong')));
im.onerror = ()=> reject(new Error('gambar tidak dapat dibaca'));
im.src = url;
});
let objUrl = null;
try{
if(window.URL && URL.createObjectURL){
objUrl = URL.createObjectURL(blob);
const im = await muatImg(objUrl);
return { src: im, w: im.naturalWidth, h: im.naturalHeight, tutup: ()=>{ try{ URL.revokeObjectURL(objUrl); }catch(e){} } };
}
}catch(e){ if(objUrl){ try{ URL.revokeObjectURL(objUrl); }catch(_){} } }
const durl = await fileToDataUrl(blob);
const im2 = await muatImg(durl);
return { src: im2, w: im2.naturalWidth, h: im2.naturalHeight, tutup: ()=>{} };
}
/* Gambar ke canvas, coba ukuran lebih kecil bila Safari menolak (batas memori canvas iOS). */
function gambarKeJpegDataUrl(dec, maxDim, quality){
let dim = maxDim;
for(let coba = 0; coba < 4; coba++){
const scale = Math.min(1, dim / Math.max(dec.w, dec.h));
const cw = Math.max(1, Math.round(dec.w * scale));
const ch = Math.max(1, Math.round(dec.h * scale));
try{
const canvas = document.createElement('canvas');
canvas.width = cw; canvas.height = ch;
const ctx = canvas.getContext('2d');
if(ctx){
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, cw, ch);
ctx.drawImage(dec.src, 0, 0, cw, ch);
const out = canvas.toDataURL('image/jpeg', quality || 0.88);
canvas.width = 1; canvas.height = 1; // lepas memori canvas (penting di iOS Safari)
if(out && out.length > 100 && out.indexOf('data:image/jpeg') === 0) return out;
}
}catch(e){}
dim = Math.round(dim * 0.7);
}
throw fotoKodeError('CANVAS', 'Memori browser tidak cukup untuk memproses foto ini.');
}
async function fotoKeDataUrl(file, maxDim, quality){
const format = await sniffFormatFile(file);
if(format === 'pdf') throw fotoKodeError('BUKAN_FOTO', 'File ini PDF, bukan foto. Unggah PDF lewat bagian Lampiran.');
let blob = file;
let dec = null;
let errAsli = null;
// 1) Coba decode apa adanya (Safari/macOS/iOS mengerti HEIC secara native).
try{ dec = await dekodeGambar(blob); }catch(e){ errAsli = e; }
// 2) Gagal & ternyata HEIC (menurut isi atau nama) -> konversi lewat heic2any, lalu decode ulang.
if(!dec && (format === 'heic' || isHeicFile(file))){
let konv;
try{
konv = await convertHeicToJpegFile(file);
}catch(e){
const offline = (typeof navigator !== 'undefined' && navigator.onLine === false) || !window.heic2any;
throw fotoKodeError(offline ? 'HEIC_KOMPONEN' : 'HEIC_RUSAK',
offline ? 'Komponen pengonversi HEIC tidak dapat dimuat (periksa koneksi internet / CDN diblokir).'
        : 'Foto HEIC tidak dapat dikonversi (berkas mungkin rusak).', e);
}
try{ dec = await dekodeGambar(konv); }catch(e){ errAsli = e; }
}
if(!dec){
throw fotoKodeError(format === 'avif' ? 'FORMAT' : 'DECODE',
'Berkas tidak dapat dibaca sebagai foto (format tidak didukung atau berkas rusak/belum terunduh dari iCloud).', errAsli);
}
try{
return gambarKeJpegDataUrl(dec, maxDim, quality);
}finally{
dec.tutup();
}
}
async function fileToDisplaySafeDataUrl(file, maxDim, quality){
return fotoKeDataUrl(file, maxDim, quality);
}
function pesanGagalFoto(daftar){
// daftar: [{nama, kode, pesan}]
const baris = daftar.map(d=> '- ' + d.nama + ' → ' + d.pesan).join('\n');
const adaKomponen = daftar.some(d=> d.kode === 'HEIC_KOMPONEN');
const adaDecode = daftar.some(d=> d.kode === 'DECODE' || d.kode === 'FORMAT');
let saran = '';
if(adaKomponen) saran += '\nUntuk foto HEIC: pastikan internet aktif lalu coba lagi.';
if(adaDecode) saran += '\nSaran: buka foto di aplikasi Foto, lalu “Bagikan/Ekspor” sebagai JPEG (atau ambil tangkapan layar foto itu), kemudian unggah ulang. Jika foto berada di iCloud, tunggu sampai terunduh penuh ke perangkat.';
return 'Sebagian foto gagal diproses dan tidak ditambahkan:\n' + baris + saran;
}
const dropDok = document.getElementById('dropDok');
const f_dok = document.getElementById('f_dok');
const dropDokLabel = dropDok.querySelector('p');
const dropDokLabelDefault = dropDokLabel ? dropDokLabel.textContent : '';
dropDok.addEventListener('click', ()=> f_dok.click());
f_dok.addEventListener('change', async ()=>{
const files = Array.from(f_dok.files || []);
const gagal = [];
for(let i=0; i<files.length; i++){
const file = files[i];
try{
if(dropDokLabel) dropDokLabel.textContent = files.length>1 ? `Memproses foto ${i+1}/${files.length}...` : 'Memproses foto...';
await jedaUI();
const url = await fotoKeDataUrl(file, DOK_MAX_DIM, 0.88);
const nama = (file.name || 'foto').replace(/\.(heic|heif)$/i, '.jpg');
const dim = await ukurFoto_(url);
state.dok.push({name:nama, url, w:dim.w, h:dim.h});
}catch(err){
console.error('Gagal memproses foto dokumentasi:', file && file.name, err, err && err.asli);
gagal.push({nama:(file && file.name) || 'file tidak dikenal', kode: err && err.kode, pesan: (err && err.kode) ? err.message : ('Terjadi kesalahan: ' + ((err && err.message) || err))});
}
}
if(dropDokLabel) dropDokLabel.textContent = dropDokLabelDefault;
try{ f_dok.value=''; }catch(e){}
renderDokGrid(); renderPreview();
if(gagal.length){ alert(pesanGagalFoto(gagal)); }
});
function renderDokGrid(){
const grid = document.getElementById('dokGrid');
grid.innerHTML = '';
state.dok.forEach((d,i)=>{
const t = document.createElement('div');
t.className='doc-thumb';
t.innerHTML = `<img src="${d.url}"><button type="button" data-dok-del="${i}">&times;</button>`;
grid.appendChild(t);
});
grid.querySelectorAll('[data-dok-del]').forEach(btn=>{
btn.addEventListener('click', ()=>{ state.dok.splice(+btn.dataset.dokDel,1); renderDokGrid(); renderPreview(); });
});
}
async function addPdfFileAsLampPages(file){
const ready = await ensurePdfJs();
if(!ready || !window.pdfjsLib){
throw new Error('Komponen pembaca PDF (pdf.js) tidak dapat dimuat — kemungkinan tidak ada koneksi internet.');
}
const buf = await file.arrayBuffer();
const pdfDoc = await window.pdfjsLib.getDocument({ data: buf }).promise;
const numPages = pdfDoc.numPages;
for(let p = 1; p <= numPages; p++){
const page = await pdfDoc.getPage(p);
const viewport = page.getViewport({ scale: 2 });
const canvas = document.createElement('canvas');
canvas.width = viewport.width;
canvas.height = viewport.height;
const ctx = canvas.getContext('2d');
await page.render({ canvasContext: ctx, viewport: viewport }).promise;
const url = canvas.toDataURL('image/jpeg', 0.92);
state.lamp.push({
name: numPages > 1 ? `${file.name} (hal ${p}/${numPages})` : file.name,
url,
kind: 'pdf-page'
});
}
}
function buildLampPdfErrorMessage(file, err){
const raw = (err && err.message) ? err.message : String(err);
const name = err && err.name;
let saran;
if(!window.pdfjsLib){
saran = (navigator.onLine === false)
? 'Komputer ini tampaknya sedang TIDAK terhubung ke internet. Komponen pembaca PDF (pdf.js) perlu diunduh dari internet setiap kali aplikasi ini dibuka. Sambungkan ke internet, muat ulang halaman (tekan F5), lalu unggah PDF lagi.'
: 'Komponen pembaca PDF (pdf.js) gagal dimuat dari internet — kemungkinan besar domain CDN (cdnjs.cloudflare.com / jsdelivr.net / unpkg.com) diblokir oleh jaringan/firewall kantor, atau koneksi terlalu lambat/putus saat memuat. Coba jaringan lain, atau minta admin IT membuka akses ke domain tersebut, lalu muat ulang halaman (F5) dan unggah PDF lagi.';
} else if(name === 'PasswordException'){
saran = 'File PDF ini terkunci dengan password. Buka/hapus password PDF terlebih dahulu (lewat aplikasi PDF lain) sebelum diunggah ke sini.';
} else if(name === 'InvalidPDFException' || name === 'UnexpectedResponseException'){
saran = 'File ini tampaknya bukan PDF yang valid atau berkasnya rusak/korup. Coba buka file tersebut di aplikasi lain untuk memastikan, atau simpan ulang ("Save As") sebagai PDF baru lalu unggah kembali.';
} else {
saran = 'Pastikan file tidak rusak, koneksi internet aktif (untuk memuat komponen pembaca PDF), lalu coba lagi. Jika masalah berlanjut, laporkan pesan detail teknis di bawah ini ke admin/IT.';
}
return 'Gagal membaca file PDF "' + file.name + '".\n' + saran + '\n(Detail teknis: ' + raw + ')';
}
const dropLamp = document.getElementById('dropLamp');
const f_lamp = document.getElementById('f_lamp');
const dropLampLabel = dropLamp.querySelector('p');
const dropLampLabelDefault = dropLampLabel ? dropLampLabel.textContent : '';
dropLamp.addEventListener('click', ()=> f_lamp.click());
f_lamp.addEventListener('change', async ()=>{
for(const file of f_lamp.files){
const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
if(isPdf){
if(dropLampLabel) dropLampLabel.textContent = `Memproses ${file.name}...`;
try{
await addPdfFileAsLampPages(file);
}catch(err){
console.error('Gagal memproses PDF lampiran:', err);
alert(buildLampPdfErrorMessage(file, err));
}
} else {
try{
const url = await fotoKeDataUrl(file, 2200, 0.9);
state.lamp.push({name:(file.name||'gambar').replace(/\.(heic|heif)$/i, '.jpg'), url, kind:'image'});
}catch(err){
console.error('Gagal memproses gambar lampiran:', file.name, err, err && err.asli);
alert('Gambar lampiran "' + file.name + '" gagal diproses:\n' + ((err && err.kode) ? err.message : ((err && err.message) || err)));
}
}
}
if(dropLampLabel) dropLampLabel.textContent = dropLampLabelDefault;
f_lamp.value='';
renderLampList(); renderPreview();
});
function renderLampList(){
const wrap = document.getElementById('lampList');
wrap.innerHTML = '';
state.lamp.forEach((l,i)=>{
const row = document.createElement('div');
row.className='lamp-item';
row.innerHTML = `<img class="lamp-thumb" src="${l.url}" alt=""><span class="nm">${esc(l.name)}</span><button type="button" data-lamp-del="${i}">&times;</button>`;
wrap.appendChild(row);
});
wrap.querySelectorAll('[data-lamp-del]').forEach(btn=>{
btn.addEventListener('click', ()=>{ state.lamp.splice(+btn.dataset.lampDel,1); renderLampList(); renderPreview(); });
});
}
/* =================== RHK 2 — LAPORAN KEGIATAN P2K2 (format resmi) ===================
   Hanya aktif untuk RHK P2K2 dengan rencana aksi "Melaksanakan Pertemuan Peningkatan
   Kemampuan Keluarga (P2K2)". RHK lain tidak tersentuh. */
const P2K2_BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const P2K2_MATERI_UMUM = 'P2K2 Adaptif, materi tambahan, atau isu-isu yang relevan di masyarakat sesuai dengan kondisi terkini atau sesuai kebutuhan';
const P2K2_DASAR = [
  'Undang-Undang Nomor 11 Tahun 2009 tentang Kesejahteraan Sosial.',
  'Peraturan Menteri Sosial Republik Indonesia Nomor 8 Tahun 2026 tentang Program Keluarga Harapan.',
  'Keputusan Direktur Jenderal Perlindungan dan Jaminan Sosial Nomor 20/3/HK.01/3/2025.'
];
const P2K2_RK_MAKS = 1000;
function p2kPotong(t){
  t = String(t||'').trim();
  if(t.length <= P2K2_RK_MAKS) return t;
  var c = t.slice(0, P2K2_RK_MAKS), i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('.\n'));
  return (i > 500 ? c.slice(0, i + 1) : c).trim();
}
const P2K2_INGAT_KEY = 'suanggi_p2k2_ingat';
function isP2K2Aksi(item, aksiText){
  return !!item && /p2k2/i.test(String(item.rhk || '') + ' ' + String(item.indikator || '')) &&
    /^melaksanakan\s+pertemuan/i.test(String(aksiText || '').trim());
}
/* Ukuran asli foto (piksel). Disimpan di state.dok[i].w/h saat unggah; bila belum ada, diukur sekali lalu pratinjau digambar ulang. */
const DOK_DIM_CACHE = {};
function ukurFoto_(url){
  return new Promise(function(resolve){
    var im = new Image();
    im.onload = function(){ resolve({ w: im.naturalWidth || 4, h: im.naturalHeight || 3 }); };
    im.onerror = function(){ resolve({ w: 4, h: 3 }); };
    im.src = url;
  });
}
function dimFoto_(d){
  if(d.w > 0 && d.h > 0) return { w: d.w, h: d.h };
  var c = DOK_DIM_CACHE[d.url];
  if(c) return c;
  DOK_DIM_CACHE[d.url] = { w: 4, h: 3 }; // sementara 4:3, diganti ukuran asli begitu terbaca
  ukurFoto_(d.url).then(function(dim){ d.w = dim.w; d.h = dim.h; DOK_DIM_CACHE[d.url] = dim; try{ renderPreview(); }catch(e){} });
  return DOK_DIM_CACHE[d.url];
}
/*
 * Tata letak foto dokumentasi "baris rapat" (RHK Penyebaran Berita Baik, 6 foto per lembar).
 * Urutan foto dipertahankan. Foto dibagi ke baris (1-3 foto per baris); tiap baris diberi tinggi
 * yang membuat foto-fotonya memenuhi lebar kertas, jadi tidak ada ruang putih di dalam kotak dan
 * foto SELALU utuh (tidak dipotong). Dari semua cara membagi baris dipilih yang paling penuh mengisi lembar;
 * bila terlalu tinggi, seluruhnya diperkecil seragam.
 */
function susunDokBaris_(daftar, W, H, gap){
  const n = daftar.length;
  const rasio = daftar.map(function(d){ var m = dimFoto_(d); return m.w / m.h; });
  let terbaik = null;
  function coba(awal, baris){
    if(awal === n){
      let total = gap * (baris.length - 1), tunggal = 0, minN = 9, maxN = 0;
      const hasil = baris.map(function(b){
        const S = b.reduce(function(a, i){ return a + rasio[i]; }, 0);
        const h = (W - gap * (b.length - 1)) / S;
        total += h; if(b.length === 1) tunggal++; minN = Math.min(minN, b.length); maxN = Math.max(maxN, b.length);
        return { idx: b, h: h };
      });
      // prioritas: foto memenuhi LEBAR kertas (tanpa putih di sisi), lalu memenuhi tinggi lembar
      const sk = total > H ? H / total : 1;
      const eff = 0.65 * sk + 0.35 * Math.min(1, total * sk / H);
      const skor = eff - 0.03 * tunggal - 0.1 * (maxN - minN); // rapi: jumlah foto per baris sebaiknya seragam
      if(!terbaik || skor > terbaik.skor) terbaik = { skor: skor, baris: hasil, total: total };
      return;
    }
    for(let k = 1; k <= 3 && awal + k <= n; k++) coba(awal + k, baris.concat([Array.from({length: k}, function(_, j){ return awal + j; })]));
  }
  coba(0, []);
  const sk = terbaik.total > H ? H / terbaik.total : 1;
  return { skor: terbaik.skor, baris: terbaik.baris.map(function(b){
    return { h: b.h * sk, items: b.idx.map(function(i){ return { d: daftar[i], w: b.h * sk * rasio[i], h: b.h * sk }; }) };
  }) };
}
const DOK_W_MM = 174, DOK_H_MM = 250, DOK_GAP_MM = 3;
/*
 * Membagi daftar foto menjadi lembar-lembar (urutan foto tidak diubah).
 * - Normalnya 6 foto per lembar, tata letak baris rapat (foto campur potret/landscape disusun otomatis).
 * - Bila 6-9 foto BERURUTAN semuanya potret, jumlahnya dinaikkan (sampai 9, susunan 3x3) agar memenuhi lembar.
 * - Sisa di lembar terakhir tidak pernah tinggal 1-2 foto sendirian bila bisa dihindari.
 */
function pecahDokLembar_(daftar){
  const n = daftar.length, hasil = [];
  const potret = function(d){ var m = dimFoto_(d); return m.h > m.w; };
  let i = 0;
  while(i < n){
    const sisa = n - i;
    if(sisa <= 6){ hasil.push(daftar.slice(i)); break; }
    const valid = function(k){ const t = sisa - k; return k <= sisa && (t === 0 || t >= 3); };
    let run = 0; while(i + run < n && run < 9 && potret(daftar[i + run])) run++;
    let pilih = 0;
    if(run >= 6){
      let skorTerbaik = -1;
      for(let k = 6; k <= run; k++){
        if(!valid(k)) continue;
        const sk = susunDokBaris_(daftar.slice(i, i + k), DOK_W_MM, DOK_H_MM, DOK_GAP_MM).skor;
        if(sk > skorTerbaik + 1e-9){ skorTerbaik = sk; pilih = k; }
      }
    }
    if(!pilih){ for(let k = 6; k <= 9; k++){ if(valid(k)){ pilih = k; break; } } }
    if(!pilih) pilih = Math.min(6, sisa);
    hasil.push(daftar.slice(i, i + pilih)); i += pilih;
  }
  return hasil;
}
function dokBarisHtml_(daftar){
  const baris = susunDokBaris_(daftar, DOK_W_MM, DOK_H_MM, DOK_GAP_MM).baris;
  return '<div class="doc-grid-print dok6">' + baris.map(function(r){
    return '<div class="dok6-baris" style="height:' + r.h.toFixed(2) + 'mm">' + r.items.map(function(it){
      return '<figure style="width:' + it.w.toFixed(2) + 'mm;height:' + it.h.toFixed(2) + 'mm"><img src="' + it.d.url + '"></figure>';
    }).join('') + '</div>';
  }).join('') + '</div>';
}
function isBeritaBaik(){ var it = getSelectedRhk(); return !!it && /penyebaran\s+berita\s+baik/i.test(String(it.rhk || '')); }
function isP2K2(){ return isP2K2Aksi(getSelectedRhk(), getSelectedAksiText()); }
function p2kJabatanLabel(){ return (JABATAN_META[state.jabatan] || {}).label || state.jabatan || ''; }
function p2kKapital(t){
  return String(t || '').trim().replace(/\s+/g, ' ').split(' ').map(function(w){
    return w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w;
  }).join(' ');
}
function p2kTgl(iso){
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if(!m) return '';
  return (+m[3]) + ' ' + P2K2_BULAN[(+m[2]) - 1] + ' ' + m[1];
}
function p2kBulanAngka(){
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(state.p2k2.tglKegiatan || '');
  var n = m ? +m[2] : (P2K2_BULAN.indexOf(state.bulan) + 1);
  return n > 0 ? (n < 10 ? '0' + n : String(n)) : '..';
}
function p2kTahun(){
  var m = /^(\d{4})-/.exec(state.p2k2.tglKegiatan || '');
  return m ? m[1] : (state.tahun || '....');
}
function p2kNomor(spasi){
  var u = (state.p2k2.noUrut || '').trim() || '…..';
  var k = (state.p2k2.noKode || '').trim() || '……………………………';
  return u + (spasi ? ' / ' : '/') + 'P2K2/' + p2kBulanAngka() + '/' + p2kTahun() + '/' + k;
}
function p2kWilayah(){
  var p = state.p2k2, bagian = [];
  if((p.kec || '').trim()) bagian.push('Kecamatan ' + p2kKapital(p.kec));
  if((p.kab || '').trim()) bagian.push((p.jenisKab === 'Kabupaten' ? 'Kabupaten ' : 'Kota ') + p2kKapital(p.kab));
  if((p.prov || '').trim()) bagian.push('Provinsi ' + p2kKapital(p.prov));
  return bagian.join(' ') || 'wilayah dampingan';
}
function p2kMateri(){ return (state.p2k2.materi || '').trim() || P2K2_MATERI_UMUM; }
function p2kModul(){ return (state.p2k2.modul || '').trim() || p2kMateri(); }
function p2kTglKegiatanTeks(){ return p2kTgl(state.p2k2.tglKegiatan) || '..........................'; }

/* Teks Pendahuluan, Simpulan, Penutup — kalimat mengikuti dokumen referensi */
function p2k2TeksPendahuluan(){
  var w = p2kWilayah(), materi = p2kMateri(), modul = p2kModul();
  var umum =
    'Pertemuan Peningkatan Kemampuan Keluarga (P2K2) merupakan proses belajar terstruktur untuk mempercepat perubahan perilaku Keluarga Penerima Manfaat (KPM) PKH dalam bidang Kesehatan, Pendidikan, Ekonomi, Perlindungan Anak, dan Kesejahteraan Sosial dan merupakan salah satu kegiatan utama dalam Program Keluarga Harapan (PKH) yang bertujuan menyediakan wadah belajar bagi KPM PKH, menambah wawasan dan mengubah perilaku, melaksanakan edukasi secara berkala kepada KPM PKH, dan memberikan dukungan kepada KPM untuk menuju kemandirian khususnya di ' + w + ' yang dilakukan secara rutin sesuai jadwal yang telah ditetapkan.\n' +
    'Laporan ini disusun sebagai bentuk pertanggungjawaban dan dokumentasi kegiatan P2K2 yang telah dilaksanakan pada ' + p2kTglKegiatanTeks() + '. Pelaksanaan P2K2 melibatkan pendamping sosial PKH sebagai fasilitator dan KPM di ' + w + ' sebagai peserta pertemuan. Kegiatan berlangsung dengan metode diskusi kelompok, penyampaian materi ' + materi + ', tanya jawab, dan simulasi dengan tema modul ' + modul + ' yang ditetapkan oleh Kementerian Sosial.';
  var maksud = [
    'Memberikan informasi lengkap mengenai pelaksanaan P2K2 di ' + w + '.',
    'Menjadi bahan evaluasi terhadap hasil capaian kegiatan.',
    'Meningkatkan pengetahuan KPM tentang ' + materi + '.',
    'Menumbuhkan perilaku positif dan kemandirian dalam keluarga.'
  ].join('\n');
  var ruang = [
    'Ruang lingkup kegiatan P2K2 yang dilaksanakan meliputi:',
    'Persiapan materi ' + materi + ' dan jadwal pertemuan.',
    'Koordinasi dengan KPM mengenai lokasi dan waktu pelaksanaan.',
    'Pelaksanaan pertemuan sesuai modul ' + modul + '.',
    'Fasilitasi diskusi, penyampaian materi ' + materi + ', dan praktik sederhana.',
    'Dokumentasi pertemuan.',
    'Rekapitulasi hadir peserta.'
  ].join('\n');
  return {umum: umum, maksud: maksud, ruang: ruang};
}
function p2k2TeksPenutupan(){
  return {
    kesimpulan: 'Pelaksanaan Pertemuan Peningkatan Kemampuan Keluarga (P2K2) berjalan dengan baik, tertib. KPM mampu memahami materi yang diberikan dan menunjukkan antusiasme dan keterlibatan aktif dalam diskusi, yang menunjukkan bahwa kegiatan ini memberikan dampak pada perubahan perilaku serta peningkatan kemampuan keluarga dalam hal ' + p2kMateri() + '.',
    penutup: 'Demikian laporan pelaksanaan P2K2 ini disusun sebagai bentuk pertanggungjawaban dan dokumentasi kegiatan pelaksanaan tugas ' + (p2kJabatanLabel() || 'Pendamping Sosial PKH') + '. Semoga kegiatan ini terus memberikan manfaat bagi peningkatan kualitas hidup Keluarga Penerima Manfaat PKH.'
  };
}

/* Formulir di halaman Edit Laporan */
const P2K2_ID = {noUrut:'p2k_noUrut', noKode:'p2k_noKode', desa:'p2k_desa', kec:'p2k_kec', jenisKab:'p2k_jenisKab', kab:'p2k_kab', prov:'p2k_prov',
  tglKegiatan:'p2k_tglKegiatan', jamMulai:'p2k_jamMulai', jamSelesai:'p2k_jamSelesai', tempat:'p2k_tempat',
  materi:'p2k_materi', modul:'p2k_modul', hadir:'p2k_hadir', sakit:'p2k_sakit', alpa:'p2k_alpa', rangkuman:'p2k_rangkuman'};
const P2K2_INGAT = ['kec','jenisKab','kab','prov','noKode'];
function p2k2Ingat(){
  var o = {}; P2K2_INGAT.forEach(function(k){ o[k] = state.p2k2[k] || ''; });
  SafeStorage.set(P2K2_INGAT_KEY, JSON.stringify(o));
}
function p2k2MuatIngat(){
  try{
    var o = JSON.parse(SafeStorage.get(P2K2_INGAT_KEY) || '{}');
    P2K2_INGAT.forEach(function(k){ if(!state.p2k2[k] && o[k]) state.p2k2[k] = String(o[k]).slice(0, 80); });
  }catch(e){}
}
var p2k2RegenTimer = null;
function p2k2Regen(){
  clearTimeout(p2k2RegenTimer);
  p2k2RegenTimer = setTimeout(function(){
    if(!isP2K2()) return;
    var jalan = false;
    if(!state.pendahuluanTouched){ autofillPendahuluan(); jalan = true; }
    if(!state.kegiatanTouched){ autofillKegiatan(); jalan = true; }
    if(!jalan) renderPreview();
  }, 250);
}
function p2k2RenderPemateri(){
  var wrap = document.getElementById('p2k_pemWrap'); if(!wrap) return;
  wrap.textContent = '';
  state.p2k2.pemateriLain.forEach(function(p, i){
    var row = document.createElement('div'); row.className = 'p2k-pem-row';
    var a = document.createElement('input'); a.type = 'text'; a.maxLength = 120; a.placeholder = 'Nama pemateri'; a.value = p.nama || ''; a.setAttribute('aria-label', 'Nama pemateri ' + (i + 1));
    var b = document.createElement('input'); b.type = 'text'; b.maxLength = 160; b.placeholder = 'Jabatan / instansi'; b.value = p.jabatan || ''; b.setAttribute('aria-label', 'Jabatan pemateri ' + (i + 1));
    var x = document.createElement('button'); x.type = 'button'; x.className = 'p2k-pem-hapus'; x.textContent = '×'; x.setAttribute('aria-label', 'Hapus pemateri ' + (i + 1));
    a.addEventListener('input', function(){ p.nama = a.value; renderPreview(); });
    b.addEventListener('input', function(){ p.jabatan = b.value; renderPreview(); });
    x.addEventListener('click', function(){ state.p2k2.pemateriLain.splice(i, 1); p2k2RenderPemateri(); renderPreview(); });
    row.appendChild(a); row.appendChild(b); row.appendChild(x); wrap.appendChild(row);
  });
}
function p2k2Setup(){
  var aktif = isP2K2();
  var tampil = function(id, ya){ var e = document.getElementById(id); if(e) e.style.display = ya ? '' : 'none'; };
  tampil('p2k2Wrap', aktif); tampil('bUmumWrap', !aktif); tampil('cUmumWrap', !aktif); tampil('f_saran', !aktif);
  var set = function(id, t){ var e = document.getElementById(id); if(e) e.textContent = t; };
  set('lblUmum', aktif ? 'Umum' : 'Latar Belakang / Gambaran Umum');
  set('letterD', aktif ? 'C' : 'D'); set('titleD', aktif ? 'Simpulan' : 'Kesimpulan dan Saran'); set('lblKes', aktif ? 'Simpulan' : 'Kesimpulan & Saran');
  set('letterE', aktif ? 'D' : 'E');
  if(!aktif) return;
  p2k2MuatIngat();
  Object.keys(P2K2_ID).forEach(function(k){ var el = document.getElementById(P2K2_ID[k]); if(el) el.value = state.p2k2[k] || ''; });
  document.getElementById('p2k_tglLaporan').value = state.tanggal || '';
  document.getElementById('p2k_namaView').value = state.nama || '';
  var lbl = document.getElementById('p2k_lblPendamping');
  if(lbl) lbl.firstChild.textContent = 'Nama ' + (p2kJabatanLabel() || 'Pendamping');
  var _rc = document.getElementById('p2k_rkCount'); if(_rc) _rc.textContent = (state.p2k2.rangkuman||'').length + ' / ' + P2K2_RK_MAKS + ' karakter';
  document.getElementById('p2k_pemSaya').checked = !!state.p2k2.pemateriSaya;
  set('p2k_pemSayaTxt', 'Saya sebagai pemateri (' + (state.nama || 'nama login') + ', ' + (p2kJabatanLabel() || 'jabatan') + ')');
  p2k2RenderPemateri();
}
function p2k2SetTanggal(tglKegiatan, tglLaporan){
  state.p2k2.tglKegiatan = tglKegiatan || '';
  var a = document.getElementById('p2k_tglKegiatan'); if(a) a.value = state.p2k2.tglKegiatan;
  var f = document.getElementById('f_tanggal');
  if(f){ f.value = tglLaporan || ''; state.tanggal = f.value; }
  var b = document.getElementById('p2k_tglLaporan'); if(b) b.value = state.tanggal || '';
  p2k2Regen();
}
(function p2k2Pasang(){
  Object.keys(P2K2_ID).forEach(function(k){
    var el = document.getElementById(P2K2_ID[k]); if(!el) return;
    var ev = (el.tagName === 'SELECT') ? 'change' : 'input';
    el.addEventListener(ev, function(){
      if(k === 'rangkuman' && el.value.length > P2K2_RK_MAKS) el.value = el.value.slice(0, P2K2_RK_MAKS);
      state.p2k2[k] = el.value;
      if(k === 'rangkuman'){ var c = document.getElementById('p2k_rkCount'); if(c) c.textContent = el.value.length + ' / ' + P2K2_RK_MAKS + ' karakter'; }
      if(P2K2_INGAT.indexOf(k) >= 0) p2k2Ingat();
      if(k === 'rangkuman' || k === 'jamMulai' || k === 'jamSelesai' || k === 'hadir' || k === 'sakit' || k === 'alpa' || k === 'tempat') renderPreview(); else p2k2Regen();
    });
  });
  var tl = document.getElementById('p2k_tglLaporan'), ft = document.getElementById('f_tanggal');
  if(tl && ft){
    tl.addEventListener('input', function(){ ft.value = tl.value; ft.dispatchEvent(new Event('input')); });
    ft.addEventListener('input', function(){ tl.value = ft.value; });
  }
  var cek = document.getElementById('p2k_pemSaya');
  if(cek) cek.addEventListener('change', function(){ state.p2k2.pemateriSaya = cek.checked; renderPreview(); });
  var tam = document.getElementById('p2k_btnPem');
  if(tam) tam.addEventListener('click', function(){
    state.p2k2.pemateriLain.push({nama:'', jabatan:''}); p2k2RenderPemateri();
    var r = document.querySelectorAll('#p2k_pemWrap .p2k-pem-row'); if(r.length) r[r.length - 1].querySelector('input').focus();
  });
})();

/* =================== A. PENDAHULUAN: AUTO-FILL DARI RHK (umum) =================== */
state.pendahuluanSrc = {rhkNo:null, aksiIdx:null};
function buildPendahuluanText(){
const item = getSelectedRhk();
const aksiText = getSelectedAksiText();
const jabatanLabel = (JABATAN_META[state.jabatan]||{}).label || state.jabatan;
if(!item){
return {umum:'', maksud:'', ruang:''};
}
if(isP2K2Aksi(item, aksiText)) return p2k2TeksPendahuluan();
const umum = `Laporan bulanan ini disusun sebagai bentuk pertanggungjawaban pelaksanaan tugas ${jabatanLabel} pada Program Keluarga Harapan (PKH), Direktorat Perlindungan Sosial Non Kebencanaan, Kementerian Sosial Republik Indonesia. Pelaksanaan tugas pada bulan berjalan diarahkan pada pencapaian Rencana Hasil Kerja (RHK) berupa "${item.rhk}", sebagai bagian dari upaya "${item.rhkPimpinan}", dengan Indikator Kinerja Individu "${item.indikator}".`;
const maksud = `Laporan ini dimaksudkan untuk memberikan gambaran dan informasi mengenai capaian pelaksanaan Rencana Hasil Kerja (RHK) "${item.rhk}" pada bulan ${state.bulan} ${state.tahun}, khususnya rencana aksi "${aksiText}", sekaligus sebagai bahan evaluasi kinerja dan dasar penyusunan rencana kerja pada periode berikutnya.`;
const ruang = `Ruang lingkup laporan ini mencakup pelaksanaan rencana aksi "${aksiText}" dalam rangka pencapaian Rencana Hasil Kerja (RHK) "${item.rhk}" sesuai dengan Indikator Kinerja Individu "${item.indikator}" pada jabatan ${jabatanLabel}, yang dilaksanakan selama bulan ${state.bulan} ${state.tahun}.`;
return {umum, maksud, ruang};
}
function autofillPendahuluan(){
const t = buildPendahuluanText();
state.umum = t.umum; state.maksud = t.maksud; state.ruang = t.ruang;
if(isP2K2()){
state.dasar = P2K2_DASAR.slice(); state.dasarP2k2 = true; renderDasar();
} else if(state.dasarP2k2){
state.dasar = JSON.parse(JSON.stringify(STATE_AWAL.dasar)); state.dasarP2k2 = false; renderDasar();
}
document.getElementById('f_umum').value = t.umum;
document.getElementById('f_maksud').value = t.maksud;
document.getElementById('f_ruang').value = t.ruang;
state.pendahuluanTouched = false;
state.pendahuluanSrc = {rhkNo: state.rhkNo, aksiIdx: state.aksiIdx};
renderPreview();
}
function maybeAutofillPendahuluan(){
const changed = state.pendahuluanSrc.rhkNo !== state.rhkNo || state.pendahuluanSrc.aksiIdx !== state.aksiIdx;
if(!state.pendahuluanTouched || changed){
autofillPendahuluan();
}
}
document.getElementById('btnRefreshPendahuluan').addEventListener('click', ()=>{
autofillPendahuluan();
const s = document.getElementById('pendahuluanStatus');
s.textContent = 'Diperbarui berdasarkan RHK terpilih.';
setTimeout(()=>{ s.textContent=''; }, 2200);
});
['f_umum','f_maksud','f_ruang'].forEach(id=>{
document.getElementById(id).addEventListener('input', ()=>{ state.pendahuluanTouched = true; });
});
/* =================== B/C/D/E: AUTO-GENERATE LANGSUNG DARI RHK & RENCANA AKSI =================== */
state.kegiatanSrc = {rhkNo:null, aksiIdx:null};
function buildKegiatanText(){
const item = getSelectedRhk();
const aksiText = getSelectedAksiText();
const jabatanLabel = (JABATAN_META[state.jabatan]||{}).label || state.jabatan;
if(!item){
return {bUraian:'', hasil:'', kesimpulan:'', saran:'', penutup:''};
}
if(isP2K2Aksi(item, aksiText)){
const pt = p2k2TeksPenutupan();
return {bUraian:'', hasil:'', kesimpulan:pt.kesimpulan, saran:'', penutup:pt.penutup};
}
const bUraian = `Pada bulan ${state.bulan} ${state.tahun}, dilaksanakan rencana aksi "${aksiText}" dalam rangka pencapaian Rencana Hasil Kerja (RHK) "${item.rhk}", sesuai dengan Indikator Kinerja Individu "${item.indikator}". Kegiatan dilaksanakan secara bertahap dan berkesinambungan sesuai dengan tugas dan tanggung jawab ${jabatanLabel} pada wilayah kerja masing-masing, dengan tetap memperhatikan data dan kondisi Keluarga Penerima Manfaat (KPM) di lapangan.`;
const hasil = `Pelaksanaan rencana aksi "${aksiText}" pada bulan ${state.bulan} ${state.tahun} secara umum berjalan dengan baik dan menunjukkan perkembangan yang positif terhadap pencapaian Indikator Kinerja Individu "${item.indikator}". Kegiatan dapat diselesaikan sesuai dengan target dan jadwal yang direncanakan, sebagai bagian dari kontribusi terhadap pencapaian RHK "${item.rhk}", meskipun masih terdapat sejumlah kendala teknis maupun non-teknis di lapangan yang ditindaklanjuti sesuai prosedur yang berlaku.`;
const kesimpulan = `Secara umum, pelaksanaan RHK "${item.rhk}" melalui rencana aksi "${aksiText}" pada bulan ${state.bulan} ${state.tahun} telah terlaksana dengan baik dan sesuai dengan target, jadwal, serta ketentuan yang berlaku, dengan capaian kinerja yang menunjukkan perkembangan yang cukup baik dibandingkan periode sebelumnya.`;
const saran = `Diperlukan penguatan koordinasi antara pendamping, pemerintah daerah, dan pemangku kepentingan terkait, serta pemantauan dan evaluasi secara berkelanjutan, agar pelaksanaan rencana aksi pada periode berikutnya dapat berjalan lebih optimal dan tepat sasaran.`;
const penutup = `Demikian laporan bulanan pelaksanaan tugas ${jabatanLabel} bulan ${state.bulan} ${state.tahun} ini disusun sebagai bentuk pertanggungjawaban. Semoga dapat menjadi bahan evaluasi dan masukan bagi pelaksanaan tugas pada periode berikutnya. Atas perhatian dan kerja samanya diucapkan terima kasih.`;
return {bUraian, hasil, kesimpulan, saran, penutup};
}
function autofillKegiatan(){
const t = buildKegiatanText();
state.bUraian = t.bUraian; state.hasil = t.hasil; state.kesimpulan = t.kesimpulan; state.saran = t.saran; state.penutup = t.penutup;
document.getElementById('f_bUraian').value = t.bUraian;
document.getElementById('f_hasil').value = t.hasil;
document.getElementById('f_kesimpulan').value = t.kesimpulan;
document.getElementById('f_saran').value = t.saran;
document.getElementById('f_penutup').value = t.penutup;
state.kegiatanTouched = false;
state.kegiatanSrc = {rhkNo: state.rhkNo, aksiIdx: state.aksiIdx};
renderPreview();
}
function maybeAutofillKegiatan(){
const changed = state.kegiatanSrc.rhkNo !== state.rhkNo || state.kegiatanSrc.aksiIdx !== state.aksiIdx;
if(!state.kegiatanTouched || changed){
autofillKegiatan();
}
}
document.getElementById('btnRefreshKegiatan').addEventListener('click', ()=>{
autofillKegiatan();
const s = document.getElementById('kegiatanStatus');
s.textContent = 'Diperbarui berdasarkan RHK & rencana aksi terpilih.';
setTimeout(()=>{ s.textContent=''; }, 2200);
});
['f_bUraian','f_hasil','f_kesimpulan','f_saran','f_penutup'].forEach(id=>{
document.getElementById(id).addEventListener('input', ()=>{ state.kegiatanTouched = true; });
});
/* =================== BIND SIMPLE FIELDS =================== */
const simpleFields = ['bulan','tahun','nama','nip','lokasi','tanggal','umum','maksud','ruang','bUraian','hasil','kesimpulan','saran','penutup'];
const fieldIdMap = {bulan:'f_bulan',tahun:'f_tahun',nama:'f_nama',nip:'f_nip',lokasi:'f_lokasi',tanggal:'f_tanggal',umum:'f_umum',maksud:'f_maksud',ruang:'f_ruang',bUraian:'f_bUraian',hasil:'f_hasil',kesimpulan:'f_kesimpulan',saran:'f_saran',penutup:'f_penutup'};
/* Sumber kebenaran bulan/tahun = isian yang TERLIHAT di layar. Browser (mis. Edge/Chrome) kadang memulihkan
   pilihan dropdown tanpa memicu event, sehingga state tertinggal; fungsi ini menyamakannya kembali. */
function sinkronBulanTahun(){
  ['bulan','tahun'].forEach(function(k){
    var el = document.getElementById(fieldIdMap[k]);
    if(el && el.value !== state[k]) state[k] = el.value;
  });
}
function bindFields(){
simpleFields.forEach(key=>{
const el = document.getElementById(fieldIdMap[key]);
if(!el) return;
el.value = state[key];
el.addEventListener('input', ()=>{ state[key] = el.value; renderPreview(); });
if(el.tagName === 'SELECT') el.addEventListener('change', ()=>{ state[key] = el.value; renderPreview(); });
});
}
/* =================== TOMBOL AI + POPUP ISIAN FAKTA =================== */
/* Alur: klik "Sempurnakan Uraian" -> popup berisi 5 isian yang menyesuaikan RHK + rencana aksi terpilih
   -> AI merangkai jawaban menjadi Bagian B (uraian) dan Bagian C (hasil). RHK P2K2 tidak memakai popup
   (perilaku lama). Tanpa menekan tombol ini, aplikasi berjalan seperti biasa. */
var AI_PENANDA_HASIL = '=====HASIL=====';
var AI_Q_WAKTU = {id:'waktu', label:'Kapan dan di mana kegiatan dilaksanakan?', type:'text', ph:'Contoh: 5–9 Agustus, Desa ..., Kec. ...'};
var AI_Q_AKHIR = {id:'akhir', label:'Kendala dan tindak lanjut', type:'text', ph:'Kendala yang dihadapi dan rencana berikutnya'};
function aiQ(id, label, type, opsi, ph){ return {id:id, label:label, type:type, opsi:opsi||null, ph:ph||''}; }

/* 3 isian khusus per rencana aksi (ditambah waktu/wilayah di awal dan kendala/tindak lanjut di akhir = 5 isian) */
var AI_SPEC = {
  generik: [
    aiQ('g1','Kegiatan utama yang dilakukan','text',null,'Ringkas apa yang dikerjakan'),
    aiQ('g2','Jumlah atau cakupan (KPM, peserta, dokumen, dll.)','text',null,'Contoh: 45 KPM'),
    aiQ('g3','Hasil atau temuan penting','text')
  ],
  supervisi: [
    aiQ('s1','Jumlah ASN PPPK yang disupervisi dan wilayahnya','text',null,'Contoh: 8 orang, Kab. ...'),
    aiQ('s2','Aspek yang disupervisi dan temuan','text'),
    aiQ('s3','Arahan yang diberikan','text')
  ],
  edukasiBansos: [
    aiQ('e1','Sasaran edukasi','multi',['KPM','Aparat desa/kelurahan','Penyalur','Masyarakat umum']),
    aiQ('e2','Jumlah peserta','text',null,'Contoh: 60 orang'),
    aiQ('e3','Materi pokok','multi',['Cara pencairan','Penggunaan KKS','Waspada penipuan','Hak dan kewajiban KPM'])
  ],
  masalahBansos: [
    aiQ('m1','Jenis permasalahan','multi',['Rekening pasif/dormant','KKS hilang atau rusak','Data tidak sesuai','Saldo tidak masuk']),
    aiQ('m2','Jumlah KPM bermasalah dan yang sudah terselesaikan','text',null,'Contoh: 12 KPM, 9 terselesaikan'),
    aiQ('m3','Langkah penyelesaian dan pihak yang dikoordinasikan','text',null,'Contoh: koordinasi dengan bank penyalur')
  ],
  monitoringBansos: [
    aiQ('o1','Bentuk penyaluran','single',['Tunai','Non-tunai','Tunai dan non-tunai']),
    aiQ('o2','Jumlah KPM yang dipantau','text',null,'Contoh: 80 KPM'),
    aiQ('o3','Kondisi dan temuan di lapangan','text')
  ],
  penelitianBansos: [
    aiQ('p1','Tujuan atau fokus penelitian','text'),
    aiQ('p2','Cara pengumpulan data dan jumlah sampel','text',null,'Contoh: wawancara dan kunjungan rumah, 20 KPM'),
    aiQ('p3','Temuan utama dan rekomendasi','text')
  ],
  verifikasiKomitmen: [
    aiQ('v1','Komponen yang diverifikasi','multi',['Pendidikan','Kesehatan','Kesejahteraan sosial']),
    aiQ('v2','Jumlah KPM diverifikasi, yang memenuhi dan belum memenuhi komitmen','text',null,'Contoh: 100 KPM, 92 memenuhi, 8 belum'),
    aiQ('v3','Penyebab belum memenuhi komitmen','multi',['Jarak','Kondisi kesehatan','Kendala ekonomi','Data tidak sesuai'])
  ],
  pendampinganKomitmen: [
    aiQ('d1','Bentuk layanan','multi',['Pendampingan','Mediasi','Fasilitasi','Advokasi','Kunjungan rumah']),
    aiQ('d2','Jumlah KPM yang didampingi','text',null,'Contoh: 15 KPM'),
    aiQ('d3','Permasalahan yang ditangani dan hasilnya (tanpa nama)','text')
  ],
  graduasi: [
    aiQ('r1','Jumlah KPM yang diusulkan graduasi','text',null,'Contoh: 20 KPM'),
    aiQ('r2','Jenis graduasi','multi',['Mandiri','Alamiah']),
    aiQ('r3','Tahap usulan saat ini','single',['Disusun','Diverifikasi','Diajukan','Disetujui'])
  ],
  ppse: [
    aiQ('x1','Jumlah KPM yang diusulkan PPSE','text',null,'Contoh: 10 KPM'),
    aiQ('x2','Jenis usaha atau bidang pemberdayaan','text'),
    aiQ('x3','Bentuk dukungan','multi',['Pelatihan','Bantuan modal','Akses permodalan','Pendampingan usaha'])
  ],
  pemutakhiran: [
    aiQ('u1','Jumlah data KPM yang dimutakhirkan','text',null,'Contoh: 75 data'),
    aiQ('u2','Jenis perubahan','multi',['Pindah domisili','Meninggal dunia','Perubahan komponen','Perubahan data keluarga']),
    aiQ('u3','Aplikasi yang dipakai dan jumlah yang belum selesai','text')
  ],
  vervalCalon: [
    aiQ('c1','Jumlah calon penerima yang diverifikasi dan divalidasi','text',null,'Contoh: 40 calon'),
    aiQ('c2','Hasil verval (layak, tidak layak, belum ditemukan)','text',null,'Contoh: 30 layak, 8 tidak layak, 2 belum ditemukan'),
    aiQ('c3','Cara verval','multi',['Kunjungan rumah','Musyawarah desa','Pemeriksaan dokumen'])
  ],
  kasus: [
    aiQ('k1','Jenis kasus','multi',['Pengaduan','Bencana','Kerentanan']),
    aiQ('k2','Jumlah kasus yang direspon dan yang selesai','text',null,'Contoh: 5 kasus, 3 selesai'),
    aiQ('k3','Tindakan yang dilakukan','multi',['Asesmen','Kunjungan lapangan','Koordinasi','Usulan bantuan','Rujukan'])
  ],
  laporan: [
    aiQ('l1','Jumlah dan jenis laporan yang disusun atau dikompilasi','text',null,'Contoh: 24 laporan pendamping'),
    aiQ('l2','Sumber data, serta jumlah pendamping yang sudah dan belum menyetor','text'),
    aiQ('l3','Temuan utama dari analisis','text')
  ],
  tlhp: [
    aiQ('t1','Pokok temuan (tanpa nama orang)','text'),
    aiQ('t2','Jumlah temuan yang ditindaklanjuti dari total','text',null,'Contoh: 4 dari 6 temuan'),
    aiQ('t3','Status tindak lanjut','single',['Selesai','Sebagian','Masih proses'])
  ],
  sosialisasi: [
    aiQ('z1','Sasaran sosialisasi','multi',['Aparat kecamatan','Aparat desa/kelurahan','KPM','Masyarakat umum']),
    aiQ('z2','Jumlah peserta','text',null,'Contoh: 50 orang'),
    aiQ('z3','Kebijakan atau materi yang disosialisasikan','text')
  ],
  rakor: [
    aiQ('a1','Nama atau tema kegiatan','text'),
    aiQ('a2','Penyelenggara, tempat atau daring, dan jumlah peserta','text'),
    aiQ('a3','Materi kunci','text')
  ],
  pengawasan: [
    aiQ('w1','Jumlah pendamping yang diawasi','text',null,'Contoh: 12 pendamping'),
    aiQ('w2','Aspek yang diawasi dan temuan','text'),
    aiQ('w3','Arahan atau edukasi yang diberikan','text')
  ],
  koordinasiInstansi: [
    aiQ('i1','Instansi yang dikoordinasikan','text'),
    aiQ('i2','Topik pembahasan','text'),
    aiQ('i3','Kesepakatan dan tindak lanjut bersama','text')
  ],
  koordinasiKatim: [
    aiQ('n1','Jumlah yang dikoordinasikan','text',null,'Contoh: 6 Katim Kab/Kota'),
    aiQ('n2','Topik pelaksanaan program','text'),
    aiQ('n3','Kesepakatan atau arahan','text')
  ],
  evaluasi: [
    aiQ('f1','Jumlah ASN PPPK yang dievaluasi','text',null,'Contoh: 20 orang'),
    aiQ('f2','Aspek atau indikator yang dinilai','text'),
    aiQ('f3','Hasil secara umum (tanpa nama) dan tindak lanjut pembinaan','text')
  ],
  tugasLain: [
    aiQ('y1','Sumber penugasan atau nomor surat tugas','text'),
    aiQ('y2','Isi penugasan','text'),
    aiQ('y3','Hasil yang dicapai','text')
  ],
  medsos: [
    aiQ('b1','Platform yang dipakai','multi',['Instagram','Facebook','TikTok','YouTube','WhatsApp']),
    aiQ('b2','Jumlah unggahan','text',null,'Contoh: 8 unggahan'),
    aiQ('b3','Topik atau program yang diangkat','text')
  ]
};

/* Menentukan set pertanyaan. Mengembalikan null untuk RHK P2K2 (tanpa popup). */
function aiKunciSpec(item, aksiText){
  var r = String((item && item.rhk) || '').toLowerCase();
  var a = String(aksiText || '').toLowerCase();
  if(r.indexOf('p2k2') >= 0) return null;
  var kunci = 'generik';
  if(r.indexOf('berita baik') >= 0){ kunci = 'medsos'; }
  else if(r.indexOf('penyaluran bansos') >= 0){
    if(a.indexOf('supervisi kebijakan') >= 0) kunci = 'supervisi';
    else if(a.indexOf('edukasi') >= 0) kunci = 'edukasiBansos';
    else if(a.indexOf('permasalahan') >= 0) kunci = 'masalahBansos';
    else if(a.indexOf('monitoring') >= 0 || a.indexOf('pemantauan') >= 0) kunci = 'monitoringBansos';
    else if(a.indexOf('penelitian') >= 0) kunci = 'penelitianBansos';
  }
  else if(r.indexOf('verifikasi komitmen') >= 0){
    if(a.indexOf('supervisi') >= 0) kunci = 'supervisi';
    else if(a.indexOf('pendampingan') >= 0) kunci = 'pendampinganKomitmen';
    else kunci = 'verifikasiKomitmen';
  }
  else if(r.indexOf('graduasi') >= 0){ kunci = (a.indexOf('ppse') >= 0) ? 'ppse' : 'graduasi'; }
  else if(r.indexOf('permutakhiran') >= 0 || r.indexOf('pemutakhiran') >= 0 || r.indexOf('verifikasi, validasi') >= 0){
    if(a.indexOf('supervisi') >= 0) kunci = 'supervisi';
    else if(a.indexOf('pemutakhiran') >= 0) kunci = 'pemutakhiran';
    else kunci = 'vervalCalon';
  }
  else if(r.indexOf('kasus adaptif') >= 0){ kunci = 'kasus'; }
  else if(r.indexOf('laporan bulanan') >= 0){ kunci = 'laporan'; }
  else if(r.indexOf('direktif') >= 0){
    if(a.indexOf('tindak lanjut hasil pemeriksaan') >= 0 || a.indexOf('tlhp') >= 0) kunci = 'tlhp';
    else if(a.indexOf('rapat koordinasi') >= 0) kunci = 'rakor';
    else if(a.indexOf('sosialisasi') >= 0) kunci = 'sosialisasi';
    else if(a.indexOf('pengawasan') >= 0) kunci = 'pengawasan';
    else if(a.indexOf('koordinasi dan sinkronisasi') >= 0) kunci = 'koordinasiInstansi';
    else if(a.indexOf('berkoo') >= 0) kunci = 'koordinasiKatim';
    else if(a.indexOf('evaluasi kinerja') >= 0) kunci = 'evaluasi';
    else if(a.indexOf('tugas lainnya') >= 0) kunci = 'tugasLain';
  }
  return kunci;
}
var AI_SPEC_P2K2 = [
  {id:'p_tglK', label:'Tanggal kegiatan P2K2 *', type:'date'},
  {id:'p_tglL', label:'Tanggal laporan (tanggal pengisian) *', type:'date'},
  {id:'p_materi', label:'Materi atau topik yang dibahas', type:'text', ph:'Contoh: Modul Pengasuhan dan Pendidikan Anak, Sesi 1'},
  {id:'p_metode', label:'Metode yang dipakai', type:'multi', opsi:['Ceramah dan diskusi kelompok','Tanya jawab','Simulasi / praktik sederhana','Permainan edukatif','Pemutaran video']},
  {id:'p_respon', label:'Keterlibatan KPM', type:'single', opsi:['Sangat antusias','Antusias','Cukup aktif','Kurang aktif']},
  {id:'p_temuan', label:'Hal penting yang muncul dalam diskusi', type:'text', ph:'Contoh: KPM berbagi pengalaman mengasuh anak, ada pertanyaan seputar jadwal posyandu'},
  {id:'p_akhir', label:'Kendala dan tindak lanjut', type:'text', ph:'Kendala yang dihadapi dan rencana pertemuan berikutnya'}
];
function aiPilihSpec(item, aksiText){
  if(isP2K2Aksi(item, aksiText)) return AI_SPEC_P2K2;
  var kunci = aiKunciSpec(item, aksiText);
  if(kunci === null) return null;
  return [AI_Q_WAKTU].concat(AI_SPEC[kunci] || AI_SPEC.generik, [AI_Q_AKHIR]);
}

/* Aksi yang memakai bagian lipat "Data KPM" (nama lengkap + NIK 16 angka). Disamarkan sebelum ke AI. */
var AI_KPM = {
  masalahBansos:        {judul: 'KPM yang bermasalah'},
  pendampinganKomitmen: {judul: 'KPM yang didampingi'},
  verifikasiKomitmen:   {judul: 'KPM yang belum memenuhi komitmen'},
  graduasi:             {judul: 'KPM yang diusulkan graduasi'},
  ppse:                 {judul: 'KPM yang diusulkan PPSE'},
  vervalCalon:          {judul: 'Calon penerima yang diverifikasi'},
  pemutakhiran:         {judul: 'KPM yang datanya dimutakhirkan'},
  kasus:                {judul: 'KPM yang ditangani'}
};
var AI_KPM_MAKS = 10;
function aiInfoKpm(item, aksiText){ return AI_KPM[aiKunciSpec(item, aksiText)] || null; }

/* Jawaban diingat selama halaman terbuka, hanya untuk RHK + aksi yang sedang aktif */
var aiJawaban = { kunci: '', nilai: {}, kpm: [] };
function aiJawabanReset(){ aiJawaban = { kunci: '', nilai: {}, kpm: [] }; }

var aiPopSedangProses = false;
var aiPopSpec = null;

function aiPopBuatField(q){
  var wrap = document.createElement('div'); wrap.className = 'ai-pop-field';
  var lab = document.createElement('label'); lab.textContent = q.label; wrap.appendChild(lab);
  var simpan = aiJawaban.nilai[q.id] || {};
  if(q.type === 'date'){
    var di = document.createElement('input'); di.type = 'date'; di.dataset.q = q.id; di.id = 'aiq_' + q.id;
    di.value = simpan.teks || (q.id === 'p_tglK' ? (state.p2k2.tglKegiatan || '') : (state.tanggal || ''));
    lab.htmlFor = di.id; wrap.appendChild(di);
    return wrap;
  }
  if(q.type === 'text'){
    var ta = document.createElement('textarea'); ta.rows = 2; ta.maxLength = 400; ta.dataset.q = q.id;
    ta.placeholder = q.ph || ''; ta.value = simpan.teks || (q.id === 'p_materi' ? (state.p2k2.materi || '') : '');
    lab.htmlFor = 'aiq_' + q.id; ta.id = 'aiq_' + q.id; wrap.appendChild(ta);
    return wrap;
  }
  var pills = document.createElement('div'); pills.className = 'ai-pop-pills';
  var nama = 'aiq_' + q.id, dipilih = simpan.pilihan || [];
  q.opsi.forEach(function(op){
    var pl = document.createElement('label'); pl.className = 'ai-pop-pill';
    var inp = document.createElement('input'); inp.type = (q.type === 'single') ? 'radio' : 'checkbox';
    inp.name = nama; inp.value = op; inp.checked = dipilih.indexOf(op) >= 0;
    if(inp.checked) pl.classList.add('on');
    inp.addEventListener('change', function(){
      if(q.type === 'single'){
        Array.prototype.forEach.call(pills.children, function(c){ c.classList.remove('on'); });
      }
      pl.classList.toggle('on', inp.checked);
    });
    pl.appendChild(inp); pl.appendChild(document.createTextNode(op)); pills.appendChild(pl);
  });
  wrap.appendChild(pills);
  var lain = document.createElement('input'); lain.type = 'text'; lain.maxLength = 200;
  lain.placeholder = 'Lainnya (tulis sendiri, boleh dikosongkan)'; lain.dataset.lain = q.id; lain.value = simpan.lain || '';
  wrap.appendChild(lain);
  return wrap;
}

function aiPopKumpul(){
  var hasil = [], nilai = {};
  aiPopSpec.forEach(function(q){
    var teks = '', rec = {};
    if(q.type === 'text' || q.type === 'date'){
      var ta = document.querySelector('#aiPopFields [data-q="' + q.id + '"]');
      teks = ta ? ta.value.trim() : ''; rec.teks = teks;
    } else {
      var pil = [];
      Array.prototype.forEach.call(document.querySelectorAll('#aiPopFields input[name="aiq_' + q.id + '"]'), function(i){ if(i.checked) pil.push(i.value); });
      var l = document.querySelector('#aiPopFields input[data-lain="' + q.id + '"]');
      var lain = l ? l.value.trim() : '';
      rec.pilihan = pil; rec.lain = lain;
      teks = pil.concat(lain ? [lain] : []).join(', ');
    }
    nilai[q.id] = rec;
    if(teks) hasil.push({ label: q.label, isi: teks });
  });
  aiJawaban.nilai = nilai;
  return hasil;
}


/* ---------- Data KPM: baris isian, validasi, penyamaran, pemulihan ---------- */
function aiKpmTambahBaris(nama, nik){
  var rows = document.getElementById('aiPopKpmRows');
  if(rows.children.length >= AI_KPM_MAKS) return;
  var r = document.createElement('div'); r.className = 'ai-pop-kpm-row';
  var n = document.createElement('input'); n.type = 'text'; n.maxLength = 80; n.dataset.f = 'nama'; n.placeholder = 'Nama lengkap'; n.value = nama || '';
  var k = document.createElement('input'); k.type = 'text'; k.maxLength = 19; k.inputMode = 'numeric'; k.dataset.f = 'nik'; k.placeholder = 'NIK (16 angka)'; k.value = nik || '';
  var x = document.createElement('button'); x.type = 'button'; x.className = 'ai-pop-kpm-hapus'; x.textContent = '×'; x.title = 'Hapus baris'; x.setAttribute('aria-label', 'Hapus baris');
  x.addEventListener('click', function(){ r.remove(); aiKpmUpdateTombol(); });
  [n, k].forEach(function(i){ i.addEventListener('input', function(){ i.classList.remove('salah'); }); });
  r.appendChild(n); r.appendChild(k); r.appendChild(x); rows.appendChild(r);
  aiKpmUpdateTombol();
}
function aiKpmUpdateTombol(){
  var rows = document.getElementById('aiPopKpmRows');
  document.getElementById('aiPopKpmTambah').style.display = rows.children.length >= AI_KPM_MAKS ? 'none' : '';
}
/* Mengembalikan {daftar:[{nama,nik}], error:''}. NIK dinormalkan jadi 16 angka. */
function aiKpmKumpul(){
  var hasil = [], error = '';
  Array.prototype.forEach.call(document.querySelectorAll('#aiPopKpmRows .ai-pop-kpm-row'), function(r){
    var n = r.querySelector('[data-f=nama]'), k = r.querySelector('[data-f=nik]');
    var nama = n.value.replace(/\s+/g, ' ').trim(), nik = k.value.replace(/\D/g, '');
    n.classList.remove('salah'); k.classList.remove('salah');
    if(!nama && !nik) return;
    if(!nama){ n.classList.add('salah'); if(!error) error = 'Isi nama lengkap untuk setiap NIK.'; return; }
    if(nik && nik.length !== 16){ k.classList.add('salah'); if(!error) error = 'NIK harus 16 angka (' + nama + ' baru ' + nik.length + ' angka).'; return; }
    hasil.push({nama: nama, nik: nik});
  });
  return {daftar: hasil, error: error};
}
function aiEscRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
/* peta = {nama:[{kode,nilai}], nik:[{kode,nilai}]} */
function aiBuatPeta(daftar){
  var peta = {nama: [], nik: []};
  daftar.forEach(function(d, i){
    peta.nama.push({kode: '[KPM-' + (i + 1) + ']', nilai: d.nama});
    if(d.nik) peta.nik.push({kode: '[NIK-' + (peta.nik.length + 1) + ']', nilai: d.nik, milik: i});
  });
  return peta;
}
/* Mengganti nama terdaftar dan SEMUA angka 16 digit (terdaftar atau tidak) menjadi kode samaran. */
function aiSamarkan(teks, peta){
  var t = String(teks || '');
  peta.nama.slice().sort(function(a, b){ return b.nilai.length - a.nilai.length; }).forEach(function(n){
    var pola = n.nilai.split(/\s+/).map(aiEscRe).join('\\s+');
    t = t.replace(new RegExp(pola, 'gi'), n.kode);
  });
  t = t.replace(/\b\d{4}[\s.\-]?\d{4}[\s.\-]?\d{4}[\s.\-]?\d{4}\b/g, function(m){
    var dig = m.replace(/\D/g, '');
    for(var i = 0; i < peta.nik.length; i++){ if(peta.nik[i].nilai === dig) return peta.nik[i].kode; }
    var baru = {kode: '[NIK-' + (peta.nik.length + 1) + ']', nilai: dig, milik: -1};
    peta.nik.push(baru); return baru.kode;
  });
  return t;
}
function aiPulihkan(teks, peta){
  var t = String(teks || '');
  t = t.replace(/\[\s*KPM[-\s_]?(\d+)\s*\]/gi, function(m, i){ var e = peta.nama[parseInt(i, 10) - 1]; return e ? e.nilai : m; });
  t = t.replace(/\[\s*NIK[-\s_]?(\d+)\s*\]/gi, function(m, i){ var e = peta.nik[parseInt(i, 10) - 1]; return e ? e.nilai : m; });
  return t;
}

function aiPopTutup(){
  document.getElementById('aiPopOverlay').classList.remove('open');
}
function aiPopError(pesan){
  var e = document.getElementById('aiPopErr');
  e.textContent = pesan || ''; e.classList.toggle('show', !!pesan);
}
function aiPopKunci(kunci){
  ['aiPopBatal','aiPopLewati','aiPopBuat'].forEach(function(id){ document.getElementById(id).disabled = kunci; });
  document.getElementById('aiPopBuat').textContent = kunci ? 'Menghasilkan teks...' : (isP2K2() ? 'Buat Rangkuman' : 'Buat Uraian');
}

function aiPopBuka(item, aksiText){
  aiPopSpec = aiPilihSpec(item, aksiText);
  var kunci = state.jabatan + '|' + state.rhkNo + '|' + state.aksiIdx;
  if(aiJawaban.kunci !== kunci){ aiJawaban = { kunci: kunci, nilai: {}, kpm: [] }; }
  var ctx = document.getElementById('aiPopCtx'); ctx.textContent = '';
  [['RHK', item ? item.rhk : ''], ['Indikator kinerja', item ? item.indikator : ''], ['Rencana aksi', aksiText], ['Bulan laporan', state.bulan + ' ' + state.tahun]].forEach(function(p){
    var b = document.createElement('b'); b.textContent = p[0];
    var d = document.createElement('span'); d.textContent = p[1] || '-';
    ctx.appendChild(b); ctx.appendChild(d);
  });
  var box = document.getElementById('aiPopFields'); box.textContent = '';
  aiPopSpec.forEach(function(q){ box.appendChild(aiPopBuatField(q)); });
  var infoKpm = aiInfoKpm(item, aksiText);
  var det = document.getElementById('aiPopKpm'), rowsEl = document.getElementById('aiPopKpmRows');
  rowsEl.textContent = '';
  document.getElementById('aiPopWarn').textContent = infoKpm
    ? 'Di kolom di atas jangan isi nama atau NIK. Nama dan NIK lengkap diisi di bagian "Data KPM" di bawah, yang disamarkan otomatis sebelum ke AI.'
    : 'Jangan isi nama atau NIK KPM. Cukup jumlah dan wilayah.';
  if(infoKpm){
    det.style.display = '';
    document.getElementById('aiPopKpmJudul').textContent = '\u2795 Tambahkan nama dan NIK: ' + infoKpm.judul + ' (opsional)';
    var simpanKpm = aiJawaban.kpm || [];
    simpanKpm.forEach(function(d){ aiKpmTambahBaris(d.nama, d.nik); });
    if(!simpanKpm.length) aiKpmTambahBaris('', '');
    det.open = simpanKpm.length > 0;
  } else { det.style.display = 'none'; det.open = false; }
  document.getElementById('aiPopSub').textContent = isP2K2Aksi(item, aksiText)
    ? 'Isi tanggal dan fakta kegiatan P2K2. Rangkuman Kegiatan akan disusun otomatis; tanggal otomatis masuk ke laporan dan nomor laporan.'
    : 'Isi fakta kegiatan Anda. Isian akan dirangkai menjadi uraian (Bagian B) dan hasil yang dicapai (Bagian C). Kosongkan yang tidak perlu.';
  aiPopError(''); aiPopKunci(false);
  document.getElementById('aiPopOverlay').classList.add('open');
  var f = box.querySelector('textarea'); if(f) f.focus();
}

function aiBangunPromptOtomatis(item, aksiText){
  return 'Susun bagian "B. Kegiatan yang Dilaksanakan" pada laporan bulanan PKH Kementerian Sosial RI, Direktorat Perlindungan Sosial Non Kebencanaan.\n' +
    'KONTEKS WAJIB DIIKUTI (jangan menyimpang dari ini):\n' +
    '- Jabatan pelapor: ' + state.jabatan + '\n' +
    '- Rencana Hasil Kerja (RHK) terpilih: "' + (item ? item.rhk : '') + '"\n' +
    '- Indikator Kinerja Individu: "' + (item ? item.indikator : '') + '"\n' +
    '- Rencana Aksi yang dikerjakan bulan ini: "' + aksiText + '"\n' +
    '- Bulan/Tahun laporan: ' + state.bulan + ' ' + state.tahun + '\n' +
    'TUGAS: tulis uraian pelaksanaan HANYA untuk rencana aksi di atas, 1-2 paragraf singkat. Paragraf pertama menjelaskan tujuan kegiatan (sesuai RHK) dan kegiatan yang dilakukan (sesuai rencana aksi). Bila perlu, paragraf kedua menjelaskan kontribusinya pada indikator kinerja. Kalimat ringkas dan langsung, tanpa basa-basi, tanpa mengarang angka atau capaian.';
}

function aiBangunPromptFakta(item, aksiText, fakta, peta, judulKpm){
  var daftar = fakta.map(function(f){ return '- ' + f.label + ': ' + f.isi; }).join('\n');
  var blokKpm = '';
  if(peta && peta.nama.length){
    blokKpm = '\nDATA ' + String(judulKpm || 'KPM').toUpperCase() + ' (kode samaran; tulis kode PERSIS seperti tertulis, lengkap dengan kurung siku, jangan diubah, dipecah, diterjemahkan, atau diganti nama; jangan menambah orang lain):\n' +
      peta.nama.map(function(n, i){
        var nk = peta.nik.filter(function(x){ return x.milik === i; })[0];
        return '- ' + n.kode + (nk ? ' (NIK: ' + nk.kode + ')' : '');
      }).join('\n') + '\n' +
      'Sebut setiap KPM di atas dengan kode namanya setidaknya sekali. Bila ada kode NIK, tulis dalam tanda kurung tepat setelah nama pertama kali disebut, contoh: [KPM-1] (NIK [NIK-1]).';
  }
  return 'Susun dua bagian laporan bulanan PKH Kementerian Sosial RI, Direktorat Perlindungan Sosial Non Kebencanaan.\n' +
    'KONTEKS WAJIB DIIKUTI (jangan menyimpang dari ini):\n' +
    '- Jabatan pelapor: ' + state.jabatan + '\n' +
    '- Rencana Hasil Kerja (RHK) terpilih: "' + (item ? item.rhk : '') + '"\n' +
    '- Indikator Kinerja Individu: "' + (item ? item.indikator : '') + '"\n' +
    '- Rencana Aksi yang dikerjakan bulan ini: "' + aksiText + '"\n' +
    '- Bulan/Tahun laporan: ' + state.bulan + ' ' + state.tahun + '\n' +
    'FAKTA DARI PELAPOR (satu-satunya fakta yang boleh dipakai; yang tidak tertulis di sini JANGAN dikarang, termasuk angka, tanggal, nama tempat, dan nama orang):\n' +
    daftar + blokKpm + '\n' +
    'TUGAS: tulis dua bagian, dipisahkan oleh satu baris yang berisi persis ' + AI_PENANDA_HASIL + '\n' +
    '1) Bagian pertama = Uraian Pelaksanaan Kegiatan: satu paragraf tanpa pemisah baris. Mulai dari waktu dan wilayah, lalu kegiatan yang dilakukan sesuai rencana aksi dan pihak yang terlibat. Tujuan kegiatan harus terbaca dari RHK. Pakai kalimat ringkas dan langsung.\n' +
    '2) Bagian kedua = Hasil yang Dicapai: satu paragraf. Sebutkan capaian (angka hanya bila diberikan) dan kaitkan dengan indikator kinerja di atas, lalu temuan, kendala, dan tindak lanjut bila ada. Jangan menyatakan indikator tercapai bila datanya tidak diberikan.\n' +
    'Hanya untuk rencana aksi di atas. Jangan menyalin teks RHK atau indikator mentah-mentah. Jika suatu hal tidak diberikan, tulis kalimat umum yang sesuai RHK tanpa mengarang angka, atau pakai penanda [isi sesuai data lapangan]. Jangan menulis judul bagian.';
}

async function aiJalankan(prompt, ikutC, peta){
  var teks = await callClaudeAI_withCredit(prompt);
  teks = String(teks || '').trim();
  var b = teks, c = '';
  if(ikutC){
    var mm = /={3,}\s*HASIL\s*={3,}/i.exec(teks);   // toleran: jarak/huruf kecil/jumlah tanda sama dengan berbeda
    if(mm){ b = teks.slice(0, mm.index).trim(); c = teks.slice(mm.index + mm[0].length).trim(); }
  }
  var bersih = function(t){ return String(t || '').replace(/^\s*#+\s.*$/gm, '').replace(/\*\*|__/g, '').replace(/^\s*[-*]\s+/gm, '').trim(); };
  b = bersih(b); c = bersih(c);
  if(!b) throw new Error('AI mengembalikan jawaban kosong. Tekan "Buat Uraian" sekali lagi.');
  var peringatan = [];
  if(peta && (peta.nama.length || peta.nik.length)){
    b = aiPulihkan(b, peta); c = aiPulihkan(c, peta);
    var gabung = (b + ' ' + c).toLowerCase(), gabungDigit = (b + ' ' + c).replace(/\D/g, '');
    var hilangNama = peta.nama.filter(function(n){ return gabung.indexOf(n.nilai.toLowerCase()) < 0; }).map(function(n){ return n.nilai; });
    var hilangNik = peta.nik.filter(function(n){ return gabungDigit.indexOf(n.nilai) < 0; }).map(function(n){ return n.nilai; });
    if(hilangNama.length) peringatan.push('nama belum muncul di teks: ' + hilangNama.join(', '));
    if(hilangNik.length) peringatan.push('NIK belum muncul di teks: ' + hilangNik.join(', '));
    if(/\[\s*(KPM|NIK)[-\s_]?\d+\s*\]/i.test(b + ' ' + c)) peringatan.push('ada kode samaran yang tidak dikenali, periksa teksnya');
  }
  var taB = document.getElementById('f_bUraian');
  taB.value = b; taB.dispatchEvent(new Event('input'));
  if(ikutC && c){
    var taC = document.getElementById('f_hasil');
    taC.value = c; taC.dispatchEvent(new Event('input'));
  }
  return { bagianC: !!(ikutC && c), peringatan: peringatan };
}

document.getElementById('btnGenB').addEventListener('click', function(){
  if(aiTerkunciTrial_()) return;
  var st = document.getElementById('bAiStatus');
  if(state.rhkNo===null || state.aksiIdx===null){
    st.textContent = 'Pilih RHK & rencana aksi pada langkah 2 terlebih dahulu.';
    return;
  }
  var item = getSelectedRhk();
  var aksiText = getSelectedAksiText();
  var spec = aiPilihSpec(item, aksiText);
  if(!spec){
    // RHK P2K2: tanpa popup, perilaku lama
    generateWithAI(function(){ return aiBangunPromptOtomatis(item, aksiText); }, 'f_bUraian', 'bAiStatus', document.getElementById('btnGenB'));
    return;
  }
  aiPopBuka(item, aksiText);
});

function aiBangunPromptP2k2(fakta){
  var daftar = fakta.map(function(f){ return '- ' + f.label.replace(/\s*\*$/, '') + ': ' + f.isi; }).join('\n');
  var p = state.p2k2;
  var tambahan = [
    p.hadir !== '' ? '- Peserta hadir: ' + p.hadir + ' orang' : '',
    p.sakit !== '' ? '- Peserta sakit: ' + p.sakit + ' orang' : '',
    p.alpa !== '' ? '- Peserta alpa: ' + p.alpa + ' orang' : '',
    p.tempat ? '- Tempat: ' + p.tempat : '',
    '- Wilayah: ' + p2kWilayah()
  ].filter(Boolean).join('\n');
  return 'Susun isi kolom "Rangkuman Kegiatan" pada Laporan Kegiatan Pertemuan Peningkatan Kemampuan Keluarga (P2K2), Program Keluarga Harapan (PKH), Kementerian Sosial RI.\n' +
    'KONTEKS:\n- Jabatan pelapor: ' + (p2kJabatanLabel() || state.jabatan) + '\n- Bulan/Tahun laporan: ' + state.bulan + ' ' + state.tahun + '\n' +
    'FAKTA DARI PELAPOR (satu-satunya fakta yang boleh dipakai; jangan mengarang angka, tanggal, nama tempat, atau nama orang):\n' + (daftar || '- (tidak ada fakta tambahan)') + '\n' + tambahan + '\n' +
    'TUGAS: tulis 2 paragraf singkat berbahasa Indonesia baku, orang ketiga, dengan kalimat ringkas dan langsung. Gambarkan jalannya pertemuan (pembukaan, penyampaian materi, diskusi atau tanya jawab, simulasi bila ada, dan penutup) serta keterlibatan KPM, sehingga tujuan P2K2 terbaca jelas. ' +
    'Jangan menyebut nama atau NIK KPM. Jangan menulis judul, daftar bernomor, atau tanda markdown. Bila suatu hal tidak diberikan, tulis kalimat umum yang wajar untuk P2K2 tanpa mengarang angka. BATAS KERAS: seluruh teks maksimal 900 karakter termasuk spasi.';
}
async function aiP2k2Kirim(tanpaFakta){
  if(aiPopSedangProses) return;
  var fakta = aiPopKumpul();
  var tK = (aiJawaban.nilai.p_tglK || {}).teks || '', tL = (aiJawaban.nilai.p_tglL || {}).teks || '';
  if(!tanpaFakta){
    if(!tK){ aiPopError('Isi tanggal kegiatan P2K2.'); return; }
    if(!tL){ aiPopError('Isi tanggal laporan.'); return; }
  }
  if(tK && tL && tL < tK){ aiPopError('Tanggal laporan tidak boleh lebih awal dari tanggal kegiatan.'); return; }
  var semua = fakta.map(function(f){ return f.isi; }).join(' ');
  if(/\b\d{4}[\s.\-]?\d{4}[\s.\-]?\d{4}[\s.\-]?\d{4}\b/.test(semua)){ aiPopError('Jangan isi NIK atau angka 16 digit. Hapus dulu dari isian.'); return; }
  if(tK || tL) p2k2SetTanggal(tK || state.p2k2.tglKegiatan, tL || state.tanggal);
  var materi = (aiJawaban.nilai.p_materi || {}).teks || '';
  if(materi && !(state.p2k2.materi || '').trim()){
    state.p2k2.materi = materi; var em = document.getElementById('p2k_materi'); if(em) em.value = materi; p2k2Regen();
  }
  var st = document.getElementById('p2kAiStatus');
  aiPopError(''); aiPopSedangProses = true; aiPopKunci(true);
  try{
    st.textContent = 'Menghasilkan teks...';
    var faktaPakai = fakta.filter(function(f){ return !/^Tanggal /.test(f.label); }).map(function(f){ return {label: f.label, isi: f.isi}; });
    if(tK) faktaPakai.unshift({label: 'Tanggal kegiatan', isi: p2kTgl(tK)});
    var teks = String(await callClaudeAI_withCredit(aiBangunPromptP2k2(tanpaFakta ? [] : faktaPakai)) || '').trim();
    if(!teks) throw new Error('AI tidak mengembalikan teks.');
    teks = teks.replace(/^#+\s.*$/gm, '').replace(/\*\*/g, '').trim();
    teks = p2kPotong(teks.replace(/\s*\n+\s*/g, ' '));
    var ta = document.getElementById('p2k_rangkuman');
    ta.value = teks; ta.dispatchEvent(new Event('input'));
    aiPopTutup();
    st.textContent = 'Selesai. Rangkuman terisi, tanggal sudah masuk ke laporan.';
    setTimeout(function(){ st.textContent = ''; }, 4000);
  }catch(err){
    aiPopError('Gagal: ' + (err && err.message ? err.message : 'Permintaan AI gagal.') + ' Isian Anda tetap tersimpan, coba lagi.');
    st.textContent = '';
  }finally{
    aiPopSedangProses = false; aiPopKunci(false);
  }
}
document.getElementById('btnGenP2k2').addEventListener('click', function(){
  if(aiTerkunciTrial_()) return;
  var st = document.getElementById('p2kAiStatus');
  if(!isP2K2()){ st.textContent = 'Pilih RHK P2K2 dan rencana aksi pelaksanaan pada langkah 2.'; return; }
  aiPopBuka(getSelectedRhk(), getSelectedAksiText());
});
async function aiPopKirim(tanpaFakta){
  if(aiPopSedangProses) return;
  var item = getSelectedRhk(), aksiText = getSelectedAksiText();
  if(isP2K2()) return aiP2k2Kirim(tanpaFakta);
  var fakta = aiPopKumpul();
  var infoKpm = aiInfoKpm(item, aksiText);
  var kpm = {daftar: [], error: ''};
  if(infoKpm && !tanpaFakta){
    kpm = aiKpmKumpul();
    aiJawaban.kpm = kpm.daftar.slice();
    if(kpm.error){
      document.getElementById('aiPopKpm').open = true;
      aiPopError(kpm.error);
      return;
    }
  }
  if(!tanpaFakta && fakta.length === 0 && kpm.daftar.length === 0){
    aiPopError('Isi minimal satu pertanyaan, atau pilih "Lewati, buat otomatis".');
    return;
  }
  aiPopError(''); aiPopSedangProses = true; aiPopKunci(true);
  var st = document.getElementById('bAiStatus');
  try{
    st.textContent = 'Menghasilkan teks...';
    var peta = aiBuatPeta(kpm.daftar);
    var prompt = tanpaFakta ? aiBangunPromptOtomatis(item, aksiText) : null;
    if(!tanpaFakta){
      // Samarkan nama/NIK terdaftar dan angka 16 digit di semua kolom bebas sebelum dikirim
      var faktaAman = fakta.map(function(f){ return {label: f.label, isi: aiSamarkan(f.isi, peta)}; });
      prompt = aiBangunPromptFakta(item, aksiText, faktaAman, peta, infoKpm ? infoKpm.judul : '');
    }
    var r = await aiJalankan(prompt, !tanpaFakta, tanpaFakta ? null : peta);
    aiPopTutup();
    var pesan = (!tanpaFakta && r.bagianC) ? 'Selesai. Bagian B dan C terisi.' : 'Selesai.';
    if(r.peringatan && r.peringatan.length) pesan += ' Periksa: ' + r.peringatan.join('; ') + '.';
    st.textContent = pesan;
    setTimeout(function(){ st.textContent = ''; }, (r.peringatan && r.peringatan.length) ? 20000 : 3500);
  }catch(err){
    aiPopError('Gagal: ' + (err && err.message ? err.message : 'Permintaan AI gagal.') + ' Isian Anda tetap tersimpan, coba lagi.');
    st.textContent = '';
  }finally{
    aiPopSedangProses = false; aiPopKunci(false);
  }
}
document.getElementById('aiPopKpmTambah').addEventListener('click', function(){ aiKpmTambahBaris('', ''); var l = document.querySelectorAll('#aiPopKpmRows input[data-f=nama]'); if(l.length) l[l.length-1].focus(); });
document.getElementById('aiPopBuat').addEventListener('click', function(){ aiPopKirim(false); });
document.getElementById('aiPopLewati').addEventListener('click', function(){ aiPopKirim(true); });
document.getElementById('aiPopBatal').addEventListener('click', function(){ if(!aiPopSedangProses) aiPopTutup(); });
document.getElementById('aiPopOverlay').addEventListener('mousedown', function(e){ if(e.target === this && !aiPopSedangProses) aiPopTutup(); });
document.addEventListener('keydown', function(e){
  if(e.key === 'Escape' && !aiPopSedangProses && document.getElementById('aiPopOverlay').classList.contains('open')) aiPopTutup();
});
/*__AKHIR_BAGIAN_3__*/
/* =================== PREVIEW / PAPER RENDERING (paginasi otomatis) =================== */
// PERBAIKAN KEAMANAN: versi sebelumnya ("return (s||'').toString();") TIDAK
// benar-benar melakukan HTML-escaping meski namanya esc() — hanya mengubah
// ke string biasa. Ini akar masalah sesungguhnya (bukan sekadar soal
// localStorage): kalau data ini (mis. Nama dari form pendaftaran) mengandung
// karakter HTML dan dirender lewat innerHTML, bisa dieksekusi sebagai kode.
// Sekarang benar-benar meng-encode karakter berbahaya.
function esc(s){
  return (s||'').toString()
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}
function nl2pArr(text){
const arr = (text||'').split(/\n{1,}/).filter(x=>x.trim());
return arr.length ? arr.map(p=>`<p>${esc(p)}</p>`) : ['<p>&nbsp;</p>'];
}
/* Dimensi kertas A4 & area konten (sama persis dengan CSS .paper: 210x297mm, padding 18mm),
dikonversi ke px memakai definisi CSS baku (1mm = 96/25.4 px) supaya pengukuran cocok
dengan yang benar-benar dirender di layar maupun saat diekspor ke PDF. */
const MM_TO_PX = 96 / 25.4;
const PAPER_PAD_MM = 18;
const PAPER_CONTENT_W_PX = (210 - PAPER_PAD_MM * 2) * MM_TO_PX;
const PAPER_CONTENT_H_PX = (297 - PAPER_PAD_MM * 2) * MM_TO_PX;
let MEASURE_LEVEL = 0; // tingkat kerapatan teks yang sedang diukur (0 = normal, 1-2 = lebih padat)
function getMeasureBox(){
let m = document.getElementById('measureBox');
if(!m){
m = document.createElement('div');
m.id = 'measureBox';
m.style.width = PAPER_CONTENT_W_PX + 'px';
document.body.appendChild(m);
}
// Kotak ukur meniru lembar .paper (huruf, spasi, rata kanan-kiri) supaya tinggi yang diukur
// sama dengan yang tampil di kertas; level kerapatan ikut menyesuaikan.
m.className = 'measure-box paper p-sec' + (MEASURE_LEVEL ? ' padat' + MEASURE_LEVEL : '');
return m;
}
function measureHeight(html){
const m = getMeasureBox();
m.innerHTML = html;
const h = m.getBoundingClientRect().height;
m.innerHTML = '';
return h;
}
/* Susun isi laporan (bagian A-E) sebagai daftar blok yang "mengalir" (flow blocks).
Tiap paragraf jadi satu blok tersendiri (judul bagian selalu menempel pada paragraf
pertama berikutnya agar tidak pernah tertinggal sendirian di akhir halaman), sehingga
nantinya bisa disusun otomatis ke beberapa lembar A4 sesuai kapasitas tiap halaman. */
function p2kAlpha(text){
const arr = (text||'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
return arr.length ? '<ol class="p-alpha">' + arr.map(x=>'<li>'+esc(x)+'</li>').join('') + '</ol>' : '';
}
function p2kRow(label, val){ return '<tr><th class="p2k-th">'+label+'</th><td colspan="3">'+(val ? esc(val) : '&nbsp;')+'</td></tr>'; }
function p2kRow4(l1, v1, l2, v2){ return '<tr><th class="p2k-th">'+l1+'</th><td>'+(v1 ? esc(v1) : '&nbsp;')+'</td><th class="p2k-th">'+l2+'</th><td>'+(v2 ? esc(v2) : '&nbsp;')+'</td></tr>'; }
function p2kBandRow(t){ return '<tr><th class="p2k-band" colspan="4">'+t+'</th></tr>'; }
function p2kTabel(rows){ return '<table class="p2k-tbl"><colgroup><col style="width:23%"><col style="width:27%"><col style="width:23%"><col style="width:27%"></colgroup><tbody>'+rows+'</tbody></table>'; }
function p2kDaftarPemateri(){
const p = state.p2k2, out = [];
if(p.pemateriSaya) out.push({nama: state.nama || '', jabatan: p2kJabatanLabel()});
p.pemateriLain.forEach(x=>{ if((x.nama||'').trim() || (x.jabatan||'').trim()) out.push(x); });
return out.length ? out : [{nama:'', jabatan:''}];
}
function p2kFotoPertama(){ return state.dok.slice(0, 4); }
function buildFlowBlocksP2K2(){
const p = state.p2k2, blocks = [];
const pushPara = (prefix, text)=>{ nl2pArr(text).forEach((x, i)=>{ blocks.push((i===0 ? prefix : '') + x); }); };
pushPara('<h3 class="p2k-h">A. Pendahuluan</h3><p><b>1. Umum</b></p>', state.umum);
blocks.push('<p><b>2. Maksud dan Tujuan</b></p>' + (p2kAlpha(state.maksud) || '<p>&nbsp;</p>'));
const ruang = (state.ruang||'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
blocks.push('<p><b>3. Ruang Lingkup</b></p>' + (ruang.length ? '<p>'+esc(ruang[0])+'</p>' + p2kAlpha(ruang.slice(1).join('\n')) : '<p>&nbsp;</p>'));
blocks.push('<p><b>4. Dasar</b></p><ol class="p-alpha">' + (state.dasar.filter(d=>d.trim()).map(d=>'<li>'+esc(d)+'</li>').join('') || '<li>&nbsp;</li>') + '</ol>');
blocks.push('__PB__');
const pem = p2kDaftarPemateri();
let pemRows = '';
pem.forEach((x, i)=>{
const n = pem.length > 1 ? ' ' + (i+1) : '';
pemRows += p2kRow('Nama Pemateri' + n, x.nama) + p2kRow('Jabatan / Instansi' + n, x.jabatan);
});
const jam = (v)=> v || '';
blocks.push('<h3 class="p2k-h">B. Pelaksanaan Kegiatan dan Hasil Yang Dicapai</h3><p class="p2k-star"><i>* Laporan P2K2 ini menjadi dokumen resmi sebagai laporan SKP untuk RHK P2K2</i></p><div class="p2k-title"><b>LAPORAN KEGIATAN P2K2</b><br>Pertemuan Peningkatan Kemampuan Keluarga</div>' +
p2kTabel(
p2kBandRow('A. INFORMASI UMUM') +
p2kRow4('No. Laporan', p2kNomor(false), 'Tanggal Pengisian', p2kTgl(state.tanggal)) +
p2kRow('Nama Pendamping', state.nama) +
p2kRow4('Desa / Kelurahan', p2kKapital(p.desa), 'Kecamatan', p2kKapital(p.kec)) +
p2kRow4('Kabupaten / Kota', p.kab ? ((p.jenisKab === 'Kabupaten' ? 'Kabupaten ' : 'Kota ') + p2kKapital(p.kab)) : '', 'Provinsi', p2kKapital(p.prov)) +
p2kBandRow('B. WAKTU PELAKSANAAN') +
p2kRow('Tanggal Kegiatan', p2kTgl(p.tglKegiatan)) +
p2kRow4('Jam Mulai', jam(p.jamMulai), 'Jam Selesai', jam(p.jamSelesai)) +
p2kRow('Tempat Pelaksanaan', p.tempat) +
p2kBandRow('C. PEMATERI') + pemRows +
p2kBandRow('D. ISI MATERI') +
p2kRow('Materi', p2kMateri()) + p2kRow('Modul', p2kModul())
));
const angka = (v)=> (String(v).trim() === '' ? '.....' : String(v).trim());
blocks.push(p2kTabel(
p2kBandRow('E. ISI KEGIATAN') +
'<tr><th class="p2k-th">Jumlah Peserta Hadir</th><td colspan="3">Hadir : '+esc(angka(p.hadir))+' orang<br>Sakit : '+esc(angka(p.sakit))+' orang<br>Alpa : '+esc(angka(p.alpa))+' orang</td></tr>'
).replace('class="p2k-tbl"','class="p2k-tbl p2k-nojoin"'));
const rk = [String(p.rangkuman||'').replace(/\s+/g,' ').trim()];
rk.forEach((par, i)=>{
const last = i === rk.length - 1;
blocks.push('<table class="p2k-tbl p2k-nojoin"><colgroup><col style="width:23%"><col style="width:77%"></colgroup><tbody><tr><th class="p2k-th p2k-top '+(i===0?'':'p2k-nolabel')+'">'+(i===0?'Rangkuman Kegiatan':'&nbsp;')+'</th><td class="p2k-top p2k-rk'+(last?' p2k-rk-last':'')+'">'+(par ? esc(par) : '&nbsp;')+'</td></tr></tbody></table>');
});
const fotos = p2kFotoPertama();
let fotoHtml = '';
for(let i=0;i<4;i+=2){
const a = fotos[i], b = fotos[i+1];
if(!a && !b && i>0) break;
fotoHtml += '<div class="p2k-foto-row">' + [a,b].map(f=> f ? '<div class="p2k-foto"><img src="'+f.url+'" alt="Foto kegiatan"></div>' : '<div class="p2k-foto p2k-foto-kosong"></div>').join('') + '</div>';
}
blocks.push('<table class="p2k-tbl p2k-nojoin"><colgroup><col style="width:23%"><col style="width:77%"></colgroup><tbody><tr><th class="p2k-th p2k-top">Foto Kegiatan<br><span class="p2k-sub">(foto geotagging)</span></th><td class="p2k-top p2k-fotocell">'+fotoHtml+'</td></tr></tbody></table>');
pushPara('<h3 class="p2k-h p2k-gap">C. Simpulan</h3>', state.kesimpulan);
pushPara('<h3 class="p2k-h">D. Penutup</h3>', state.penutup);
return blocks;
}
function buildFlowBlocks(){
if(isP2K2()) return buildFlowBlocksP2K2();
const item = getSelectedRhk();
const blocks = [];
function pushPara(prefixHtml, text){
const paras = nl2pArr(text);
paras.forEach((p, i)=>{ blocks.push((i===0 ? prefixHtml : '') + p); });
}
pushPara('<h3>A. Pendahuluan</h3><p><b>1. Latar Belakang</b></p>', state.umum);
pushPara('<p><b>2. Maksud dan Tujuan</b></p>', state.maksud);
pushPara('<p><b>3. Ruang Lingkup</b></p>', state.ruang);
blocks.push(`<p><b>4. Dasar Hukum</b></p><ol class="p-list">${state.dasar.filter(d=>d.trim()).map(d=>`<li>${esc(d)}</li>`).join('') || '<li>&nbsp;</li>'}</ol>`);
const bHeader = '<h3>B. Kegiatan yang Dilaksanakan</h3>' +
`<p><b>Rencana Hasil Kerja (RHK):</b> ${esc(item ? item.rhk : '-')}</p>` +
`<p><b>Rencana Aksi:</b> ${esc(getSelectedAksiText() || '-')}</p>`;
pushPara(bHeader, state.bUraian);
pushPara('<h3>C. Hasil yang Dicapai</h3>', state.hasil);
pushPara('<h3>D. Kesimpulan dan Saran</h3>', state.kesimpulan);
pushPara('', state.saran);
pushPara('<h3>E. Penutup</h3>', state.penutup);
return blocks;
}
/* Susun blok-blok yang sudah diukur tingginya ke beberapa "halaman" (array of array),
tanpa pernah memotong isi: begitu satu halaman penuh sesuai margin kertas A4,
sisanya otomatis berpindah ke halaman berikutnya. */
/* Memecah paragraf panjang agar sisa ruang halaman terisi penuh. Hanya untuk blok yang berakhir
dengan satu <p>teks</p> (boleh didahului judul). Syarat: sisa ruang memuat minimal 2 baris
paragraf, dan sisa paragraf di halaman berikut minimal 2 baris (tidak ada baris yatim/janda). */
function pecahParagraf_(html, ruang){
const mm = /^([\s\S]*?)<p>([^<]+)<\/p>$/.exec(html);
if(!mm) return null;
const prefix = mm[1], teks = mm[2];
const kata = teks.split(' ');
if(kata.length < 8) return null;
const prefixH = prefix ? measureHeight(prefix) : 0;
const baris = Math.max(10, measureHeight('<p>x</p>') - 8);   // tinggi satu baris
const bagian = (k)=> prefix + '<p class="p-split">' + kata.slice(0, k).join(' ') + '</p>';
const sisaH = (k)=> measureHeight('<p>' + kata.slice(k).join(' ') + '</p>');
let lo = 1, hi = kata.length - 1, best = 0;
while(lo <= hi){
const mid = (lo + hi) >> 1;
if(measureHeight(bagian(mid)) <= ruang){ best = mid; lo = mid + 1; } else { hi = mid - 1; }
}
if(!best) return null;
while(best > 1 && sisaH(best) < 2 * baris + 8) best--;
if(sisaH(best) < 2 * baris + 8) return null;
if(measureHeight(bagian(best)) - prefixH < 2 * baris + 8) return null;
if(measureHeight(bagian(best)) > ruang) return null;
return { depan: bagian(best), sisa: '<p>' + kata.slice(best).join(' ') + '</p>' };
}
function paginateFlowBlocks(blocksHtml, firstCap, otherCap){
const pages = [];
let current = [];
let currentHeight = 0;
let cap = firstCap;
const antre = blocksHtml.slice();
const halamanBaru = ()=>{ pages.push(current); current = []; currentHeight = 0; cap = otherCap; };
while(antre.length){
const html = antre.shift();
if(html === '__PB__'){
if(current.length) halamanBaru();
continue;
}
const h = measureHeight(html);
let pc = null;
if(currentHeight + h > cap){
pc = pecahParagraf_(html, cap - currentHeight);
if(!pc && current.length){
halamanBaru();
if(h > cap) pc = pecahParagraf_(html, cap);   // blok lebih tinggi dari satu halaman: pecah di halaman baru
}
}
if(pc){
current.push(pc.depan);
halamanBaru();
antre.unshift(pc.sisa);
continue;
}
current.push(html);
currentHeight += h;
}
if(current.length) pages.push(current);
return pages;
}
/* =================== KOP SURAT UNGGAHAN (milik pengguna, disimpan di perangkat) ===================
   Kop dipasang otomatis selebar area isi kertas (A4 dikurangi margin 18 mm = 174 mm), rata atas-tengah, tinggi maks. 130 px
   (+/- 34 mm). Tidak ada seret-geser: posisinya selalu presisi. Tepi putih gambar dipotong otomatis supaya kop benar-benar
   rapat ke margin kiri-kanan. Tanpa kop, area kop tetap DISISAKAN KOSONG di PDF (cocok untuk kertas berkop) supaya
   pembagian halaman pratinjau dan PDF selalu sama. */
const KOP_KEY_PREFIX = 'suanggi_kop_';
const KOP_MAX_LEBAR_PX = 1800, KOP_MAX_BYTE_ASLI = 8 * 1024 * 1024, KOP_AREA_MM = 174, KOP_TINGGI_KOSONG_PX = 116, KOP_TINGGI_MAKS_PX = 130;
let kopSurat = null; // { url, w, h } atau null
function kopKunci_(){ return KOP_KEY_PREFIX + String((currentUser && currentUser.nip) || 'tamu'); }
function muatKopTersimpan_(){
  kopSurat = null;
  try{
    var j = JSON.parse(SafeStorage.get(kopKunci_()) || 'null');
    if(j && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(j.url || '') && j.w > 0 && j.h > 0) kopSurat = { url: j.url, w: +j.w, h: +j.h };
  }catch(e){ kopSurat = null; }
}
function bukaPilihKop(){ var f = document.getElementById('f_kop'); if(f) f.click(); }
(function(){ var f=document.getElementById('f_kop'); if(f) f.addEventListener('click', function(e){ e.stopPropagation(); }); })();
var kopHapusSampai = 0;
function hapusKop(){
  // Dua ketukan (tanpa confirm/alert, karena dialog bawaan sering diblokir di peramban dalam aplikasi)
  if(Date.now() > kopHapusSampai){ kopHapusSampai = Date.now() + 6000; kopKabar_('Ketuk Hapus sekali lagi untuk membuang kop dari perangkat ini.', true); return; }
  kopHapusSampai = 0;
  kopSurat = null; SafeStorage.remove(kopKunci_()); renderPreview(); kopKabar_('Kop dihapus dari perangkat ini.', false);
}
function kopBacaDataUrl_(file){
  return new Promise(function(resolve, reject){
    var fr = new FileReader();
    fr.onerror = function(){ reject(new Error('Gambar tidak bisa dibaca. Coba pilih ulang, atau simpan gambar ke galeri/unduhan lalu pilih dari sana.')); };
    fr.onload = function(){ resolve(String(fr.result || '')); };
    fr.readAsDataURL(file);
  });
}
/** Periksa isi berkas (bukan hanya nama/ekstensi): hanya JPEG atau PNG asli yang diterima. */
function kopCekDataUrl_(dataUrl, ukuran){
  if(ukuran > KOP_MAX_BYTE_ASLI) throw new Error('Ukuran gambar terlalu besar (maksimal 8 MB).');
  var m = /^data:([^;,]*);base64,([A-Za-z0-9+\/=]+)$/.exec(dataUrl);
  if(!m || m[2].length < 16) throw new Error('Gambar kosong atau tidak bisa dibaca.');
  var head = atob(m[2].slice(0, 16));
  var jpg = head.charCodeAt(0) === 0xFF && head.charCodeAt(1) === 0xD8 && head.charCodeAt(2) === 0xFF;
  var png = head.charCodeAt(0) === 0x89 && head.slice(1, 4) === 'PNG';
  if(!jpg && !png) throw new Error('Format harus PNG atau JPG (berkas lain, termasuk SVG dan HEIC, tidak diterima).');
  return dataUrl;
}
function kopProses_(dataUrl){
  return new Promise(function(resolve, reject){
    var im = new Image();
    im.onerror = function(){ reject(new Error('Gambar rusak atau tidak bisa dibuka.')); };
    im.onload = function(){
      var w0 = im.naturalWidth, h0 = im.naturalHeight;
      if(!w0 || !h0 || w0 < 200 || h0 < 30) return reject(new Error('Gambar terlalu kecil (minimal 200 x 30 piksel).'));
      var k = Math.min(1, KOP_MAX_LEBAR_PX / w0), w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
      // Potong tepi putih/kosong supaya kop rapat ke margin (bagian "bingkai putih" bawaan gambar dibuang)
      var d = x.getImageData(0, 0, w, h).data, minX = w, minY = h, maxX = -1, maxY = -1;
      for(var yy = 0; yy < h; yy++){
        for(var xx = 0; xx < w; xx++){
          var o = (yy * w + xx) * 4;
          if(d[o] < 240 || d[o + 1] < 240 || d[o + 2] < 240){ if(xx < minX) minX = xx; if(xx > maxX) maxX = xx; if(yy < minY) minY = yy; if(yy > maxY) maxY = yy; }
        }
      }
      var pad = Math.round(w * 0.004) + 2;
      if(maxX >= 0 && (maxX - minX) > w * 0.2 && (maxY - minY) > 8){
        var sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad), sw = Math.min(w, maxX + pad + 1) - sx, sh = Math.min(h, maxY + pad + 1) - sy;
        var c2 = document.createElement('canvas'); c2.width = sw; c2.height = sh;
        var x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, sw, sh); x2.drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
        c = c2; w = sw; h = sh;
      }
      resolve({ url: c.toDataURL('image/jpeg', 0.92), w: w, h: h });
    };
    im.src = dataUrl;
  });
}
/** Kabar singkat yang PASTI terlihat (alert sering diblokir di peramban dalam aplikasi seperti Telegram/WhatsApp). */
function kopKabar_(teks, galat){
  var el = document.getElementById('kopToast');
  if(!el){
    el = document.createElement('div'); el.id = 'kopToast';
    el.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;max-width:92vw;padding:10px 16px;border-radius:10px;font:600 13px/1.4 Inter,system-ui,sans-serif;color:#fff;box-shadow:0 6px 24px rgba(0,0,0,.35);text-align:center;';
    document.body.appendChild(el);
  }
  el.style.background = galat ? '#b91c1c' : '#065f46';
  el.textContent = teks; el.style.display = 'block';
  clearTimeout(el.__t); el.__t = setTimeout(function(){ el.style.display = 'none'; }, galat ? 9000 : 3500);
}
function kopInfoUkuran_(){
  if(!kopSurat) return '';
  var tinggiMm = KOP_AREA_MM * kopSurat.h / kopSurat.w, maksMm = KOP_TINGGI_MAKS_PX * 25.4 / 96;
  if(tinggiMm <= maksMm) return 'Kop dipasang pas selebar kertas: ' + KOP_AREA_MM + ' × ' + tinggiMm.toFixed(0) + ' mm';
  var lebarMm = maksMm * kopSurat.w / kopSurat.h;
  return 'Kop cukup tinggi, diperkecil agar tinggi ≤ ' + maksMm.toFixed(0) + ' mm (lebar ' + lebarMm.toFixed(0) + ' mm, di tengah)';
}
function kopHtml_(interactive){
  if(kopSurat){
    var img = '<img class="kop-img" src="' + kopSurat.url + '" alt="Kop surat unit kerja">';
    if(!interactive) return img;
    return '<div class="kop-wrap">' + img + '<div class="kop-aksi"><button type="button" onclick="bukaPilihKop()">Ganti</button><button type="button" onclick="hapusKop()">Hapus</button></div><div class="kop-info">' + esc(kopInfoUkuran_()) + '</div></div>';
  }
  if(!interactive) return '<div class="kop-kosong" style="height:' + KOP_TINGGI_KOSONG_PX + 'px"></div>'; // ruang kop dikosongkan di PDF
  return '<div class="kop-placeholder" style="height:' + KOP_TINGGI_KOSONG_PX + 'px" role="button" tabindex="0" onclick="bukaPilihKop()" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();bukaPilihKop();}">' +
    '<div class="kop-ph-judul">Klik untuk Unggah Gambar Kop Surat Unit Kerja (Format PNG/JPG)</div>' +
    '<div class="kop-ph-ukuran">Area kop: selebar kertas (' + KOP_AREA_MM + ' mm) × tinggi ±31 mm · ukuran ideal 1800 × 320 piksel (rasio 5,6 : 1)</div>' +
    '<div class="kop-ph-ukuran">Gunakan kop unit kerja Anda sendiri; penggunaannya menjadi tanggung jawab pengguna.</div>' +
    '</div>';
}
(function(){
  function pasang(){
    var f = document.getElementById('f_kop');
    if(!f || f.__terpasang) return; f.__terpasang = true;
    var proses = function(){
      var file = f.files && f.files[0];
      if(!file) return;
      kopKabar_('Memproses kop… ' + (file.name || ''), false);
      // PENTING: input baru dikosongkan SETELAH berkas selesai dibaca (mengosongkan lebih awal membatalkan berkas di sebagian HP).
      kopBacaDataUrl_(file).then(function(du){ return kopCekDataUrl_(du, file.size); }).then(kopProses_).then(function(hasil){
        kopSurat = hasil;
        SafeStorage.set(kopKunci_(), JSON.stringify(hasil));
        var tersimpan = SafeStorage.get(kopKunci_()) !== null;
        renderPreview();
        kopKabar_(tersimpan ? 'Kop terpasang ✔ (' + kopInfoUkuran_() + ')' : 'Kop terpasang untuk sesi ini, tetapi tidak bisa disimpan di perangkat (penyimpanan browser diblokir). Unggah ulang nanti.', !tersimpan);
      }).catch(function(err){
        console.error('Kop gagal dipasang:', err);
        kopKabar_('Kop tidak bisa dipasang: ' + ((err && err.message) || err), true);
      }).then(function(){ try{ f.value = ''; }catch(e){} });
    };
    f.addEventListener('change', proses);
  }
  pasang();
})();
var kopPeringatanSampai = 0;
/** Simpan PDF tanpa kop: ketukan pertama memberi peringatan, ketukan kedua (dalam 12 detik) melanjutkan. */
function konfirmasiTanpaKop_(){
  if(kopSurat) return true;
  if(Date.now() < kopPeringatanSampai){ kopPeringatanSampai = 0; return true; }
  kopPeringatanSampai = Date.now() + 12000;
  kopKabar_('Kop surat belum diunggah. PDF akan disimpan dengan area kop KOSONG (cocok untuk kertas berkop). Ketuk Unduh PDF sekali lagi untuk melanjutkan.', true);
  return false;
}

/* Setiap entri pada array yang dikembalikan mewakili SATU lembar kertas A4 penuh.
Bagian A-E dipaginasi otomatis (bisa lebih dari satu lembar sesuai banyaknya isi),
tanda tangan ditempel di halaman terakhir jika masih muat atau dipindah ke lembar
baru bila tidak. Dokumentasi Kegiatan dan Lampiran Lainnya masing-masing tetap
mendapat lembar A4 tersendiri (dipecah otomatis jika jumlah item banyak). */
function buildPaperPages(interactive){
const item = getSelectedRhk();
const judul = item ? item.indikator : 'Indikator Kinerja Individu';
const aksiText = getSelectedAksiText();
const namaJabatan = (JABATAN_META[state.jabatan]||{}).label || state.jabatan;
const ttdA = ttdAktif_();
const ttdBlock = ttdA
? `<div class="ttd-resizable" style="width:${ttdA.width}px;height:${ttdA.height}px;transform:translate(calc(-50% + ${ttdA.offsetX||0}px), ${ttdA.offsetY||0}px);" title="${interactive ? 'Seret untuk memindah posisi' : ''}">
<img src="${ttdA.url}" alt="${state.ttdMode === 'qr' ? 'QR identitas dokumen' : 'Tanda tangan'}">
${interactive ? '<div class="ttd-hint">Seret untuk pindah</div><div class="ttd-resize-handle" title="Seret untuk mengubah ukuran"></div>' : ''}
</div>`
: '';
const modeP2k = isP2K2();
const p2kTitle = ()=>{
const p = state.p2k2;
const tg = p2kTgl(p.tglKegiatan);
const tgl = tg ? tg.toUpperCase() : '.. ' + String(state.bulan||'').toUpperCase() + ' ' + (state.tahun||'');
const kec = (p.kec||'').trim(), kab = (p.kab||'').trim(), prov = (p.prov||'').trim();
const wil = [kec ? 'KECAMATAN ' + kec.toUpperCase() : '', kab ? (p.jenisKab === 'Kabupaten' ? 'KABUPATEN ' : 'KOTA ') + kab.toUpperCase() : '', prov ? 'PROVINSI ' + prov.toUpperCase() : ''].filter(Boolean).join(' ');
return '<div class="p2k-judul"><b>LAPORAN NOMOR ' + esc(p2kNomor(true)) + '<br>TENTANG<br>KEGIATAN PERTEMUAN PENINGKATAN KAPASITAS KELUARGA (P2K2)<br>PROGRAM KELUARGA HARAPAN (PKH)<br>TANGGAL ' + esc(tgl) + (wil ? ' DI ' + esc(wil) : '') + '</b></div>' +
'<div class="p2k-tglatas">Tanggal : ' + esc(p2kTgl(state.tanggal) || '..........................') + '</div>';
};
const headerHtml = modeP2k ? `
<div class="paper-head">
${kopHtml_(interactive)}
</div>
${p2kTitle()}
` : `
<div class="paper-head">
${kopHtml_(interactive)}
</div>
<div class="paper-rhk">${esc(judul)}</div>
<div class="paper-aksi">${esc(aksiText) || '-'}</div>
<div class="paper-period">Bulan ${esc(state.bulan)} Tahun ${esc(state.tahun)}</div>
<hr class="rule">
`;
const contHeaderHtml = ``;
const signHtml = `
<div class="sign-block"><div class="sign-box">
<div class="loc-date">${esc(state.lokasi)}, ${state.tanggal ? new Date(state.tanggal).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) : '..........................'}</div>
<div class="jabatan">${esc(namaJabatan)},</div>
<div class="ttd-zone"${state.ttdMode === 'qr' && ttdA ? ' style="height:' + (Math.max(46, Math.round(ttdA.height) + 6)) + 'px"' : ''}>${ttdBlock}</div>
<div class="nama">${esc(state.nama) || '(...........................)'}</div>
<div>NIP. ${esc(state.nip) || '.................................'}</div>
</div></div>
`;
const flowBlocks = buildFlowBlocks();
// Tanda tangan DIGABUNG dengan blok terakhir (Penutup) sebagai satu kesatuan: keduanya selalu
// berada di halaman yang sama, jadi tanda tangan tidak pernah berdiri sendiri di lembar kosong.
if(flowBlocks.length && flowBlocks[flowBlocks.length - 1] !== '__PB__') flowBlocks[flowBlocks.length - 1] += signHtml;
else flowBlocks.push(signHtml);
const susunKonten = (level)=>{
MEASURE_LEVEL = level;
const headerH = measureHeight(headerHtml);
const contHeaderH = measureHeight(contHeaderHtml);
const firstCap = PAPER_CONTENT_H_PX - headerH;
const contCap = PAPER_CONTENT_H_PX - contHeaderH;
let cp = paginateFlowBlocks(flowBlocks, firstCap, contCap);
if(!cp.length) cp = [[]];
const lastCap = cp.length === 1 ? firstCap : contCap;
const terakhir = cp[cp.length - 1].reduce((sum, html)=> sum + measureHeight(html), 0);
return { cp: cp, isi: terakhir / lastCap };
};
// Coba tingkat normal dulu. Bila halaman terakhir masih sangat longgar (isi < 50%) padahal ada
// lebih dari satu halaman, rapatkan sedikit jarak antarparagraf supaya dokumen lebih padat.
let level = 0;
let hasil = susunKonten(0);
if(hasil.cp.length > 1 && hasil.isi < 0.5){
let terbaik = { level: 0, hasil: hasil };
for(let lv = 1; lv <= 2; lv++){
const r = susunKonten(lv);
if(r.cp.length < terbaik.hasil.cp.length){ terbaik = { level: lv, hasil: r }; break; }
}
level = terbaik.level; hasil = terbaik.hasil;
}
MEASURE_LEVEL = level;
const contentPages = hasil.cp;
const pages = [];
contentPages.forEach((blocksOnPage, idx)=>{
const isFirst = idx === 0;
const html = (isFirst ? headerHtml : contHeaderHtml) + '<div class="p-sec">' + blocksOnPage.join('') + '</div>';
pages.push(html);
});
pages.padat = level;
// RHK "Penyebaran Berita Baik Kementerian Sosial" (RHK 9 / nomor lain di jabatan tertentu) butuh banyak foto bukti:
// 6-9 foto per lembar A4 (menyesuaikan bentuk foto), tata letak baris rapat, foto utuh. RHK lain tetap 2 foto per lembar.
const modeBeritaBaik = isBeritaBaik();
const LAMP_PER_PAGE = 1; // 1 halaman sumber (gambar/halaman PDF) per lembar A4 agar isinya terpampang penuh & terbaca
const dokList = modeP2k ? state.dok.slice(4) : state.dok;
if(dokList.length){
// RHK lain: 2 foto per lembar (foto 5.48in x 3.5in, margin 18mm). RHK Berita Baik: 6-9 foto per lembar, tata letak baris rapat.
const dokChunks = [];
if(modeBeritaBaik) pecahDokLembar_(dokList).forEach(c=> dokChunks.push(c));
else for(let i=0; i<dokList.length; i+=2) dokChunks.push(dokList.slice(i, i+2));
const totalDokPages = dokChunks.length;
dokChunks.forEach((chunk, idx)=>{
const p = idx + 1;
pages.push(`
<div class="paper-page-title">Dokumentasi Kegiatan${totalDokPages>1?` (${p}/${totalDokPages})`:''}</div>
${modeBeritaBaik ? dokBarisHtml_(chunk) : `<div class="doc-grid-print">
${chunk.map(d=>`<figure><div class="doc-photo-frame"><img src="${d.url}"></div></figure>`).join('')}
</div>`}
`);
});
}
/* Setiap file yang diunggah pada "Lampiran Lainnya" (JPG langsung, atau tiap
halaman dari file PDF yang sudah dirender jadi gambar) mendapat SATU
lembar A4 tersendiri berisi gambar isinya secara penuh & terbaca —
sehingga banyaknya lembar lampiran otomatis mengikuti banyaknya
halaman/file yang diinput, persis seperti pratinjau. */
if(state.lamp.length){
const totalLampPages = Math.ceil(state.lamp.length / LAMP_PER_PAGE);
for(let i=0, p=1; i<state.lamp.length; i+=LAMP_PER_PAGE, p++){
const chunk = state.lamp.slice(i, i+LAMP_PER_PAGE);
pages.push(`
<div class="paper-page-title">Lampiran Lainnya${totalLampPages>1?` (${p}/${totalLampPages})`:''}</div>
<div class="lamp-doc-print">
${chunk.map(l=>`<figure><img src="${l.url}"></figure>`).join('')}
</div>
`);
}
}
return pages;
}
function paperPagesToHtml(pages){
const lv = pages.padat ? ' padat' + pages.padat : '';
return pages.map((content,i)=>`<div class="paper${i>0?' page-break':''}${lv}">${content}</div>`).join('');
}
function renderPreview(){
sinkronBulanTahun();
const container = document.getElementById('paper');
container.innerHTML = paperPagesToHtml(buildPaperPages(true));
attachTtdResizeHandle(container);
attachTtdDragHandle(container);
}
/* Menskalakan lembar A4 pratinjau (di kolom kanan yang kini 50%) agar tetap utuh & terbaca,
simetris dengan kolom kiri, tanpa memotong bagian lembar. */
function fitPreviewZoom(){
const col = document.querySelector('.preview-col');
const area = document.getElementById('paper');
if(!col || !area) return;
const availableWidth = col.clientWidth - 4;
const paperWidthPx = 794; // ~210mm pada 96dpi
let z = availableWidth / paperWidthPx;
z = Math.max(0.34, Math.min(1, z));
if('zoom' in area.style){
area.style.zoom = z;
} else {
area.style.transform = `scale(${z})`;
area.style.transformOrigin = 'top center';
}
}
window.addEventListener('resize', fitPreviewZoom);
/* =================== SIMPAN / EXPORT KE PDF =================== */
function namaFilePdf(){
sinkronBulanTahun();
// Format: "RHK <no>_<Rencana aksi>_<Nama User>_<Bulan>_<Tahun>.pdf"  (dipakai untuk unduh, Drive & kartu QR)
const item = getSelectedRhk();
const bersih = (t)=> String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9 \-]+/g,' ').replace(/\s+/g,' ').trim();
const rhkLabel = 'RHK' + (item ? ' ' + item.no : '');
let aksi = bersih(getSelectedAksiText());
if(aksi.length > 60){ aksi = aksi.slice(0, 60); const sp = aksi.lastIndexOf(' '); if(sp > 36) aksi = aksi.slice(0, sp); aksi = aksi.replace(/[\s\-]+$/g,''); }
let nama = bersih(state.nama || (currentUser && currentUser.nama) || '') || 'Pegawai';
const ekor = bersih(state.bulan).replace(/ /g,'') + '_' + bersih(state.tahun).replace(/ /g,'');
// Bila terlalu panjang, yang dipotong hanya nama; RHK, rencana aksi, bulan & tahun tetap utuh.
const depan = rhkLabel + (aksi ? '_' + aksi : '');
const maks = 150 - ekor.length - depan.length - 2;
if(nama.length > maks) nama = nama.slice(0, Math.max(10, maks)).replace(/[\s\-]+$/g,'');
return depan + '_' + nama + '_' + ekor + '.pdf';
}
function setPrintBtnsState(loading){
['btnPrint','btnPrint2'].forEach(id=>{
const b = document.getElementById(id);
if(!b) return;
b.disabled = loading;
b.textContent = loading ? 'Menyimpan PDF...' : 'Pratinjau & Simpan ke PDF';
});
}
/* =================== MODAL PRATINJAU SEBELUM UNDUH PDF =================== */
const previewModalOverlay = document.getElementById('previewModalOverlay');
const previewModalBody = document.getElementById('previewModalBody');
function openPreviewModal(){
window.__pdfBlobModal = null;   // PDF sementara dari pratinjau sebelumnya dibuang
qrCache_ = { teks: '', url: '' }; state.qr.folderId = ''; window.__pdfBlobFolder = '';
sinkronBulanTahun();
try{ driveSiapkanOpsi_(); }catch(eO){}
renderPreview(); // pastikan pratinjau memakai data terbaru
previewModalBody.innerHTML = paperPagesToHtml(buildPaperPages());
previewModalOverlay.classList.add('open');
document.body.classList.add('preview-terbuka');
fitPreviewModal_();
previewModalBody.scrollTop = 0;
document.body.style.overflow = 'hidden';
}
/* Menyesuaikan lebar lembar A4 dengan lebar layar (PC, tablet, HP) agar utuh tanpa geser kiri-kanan. */
function fitPreviewModal_(){
  try{
    var body = document.getElementById('previewModalBody'); if(!body || !previewModalOverlay.classList.contains('open')) return;
    var cs = getComputedStyle(body), lebar = body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var z = Math.max(0.25, Math.min(1, lebar / 794));
    Array.prototype.forEach.call(body.querySelectorAll('.paper'), function(p){ p.style.zoom = z; });
  }catch(e){}
}
window.addEventListener('resize', function(){ fitPreviewModal_(); });
window.addEventListener('orientationchange', function(){ setTimeout(fitPreviewModal_, 250); });
function closePreviewModal(){
previewModalOverlay.classList.remove('open');
document.body.classList.remove('preview-terbuka');
document.body.style.overflow = '';
}
document.getElementById('btnPrint').addEventListener('click', openPreviewModal);
document.getElementById('btnPrint2').addEventListener('click', openPreviewModal);
document.getElementById('btnClosePreviewModal').addEventListener('click', closePreviewModal);
document.getElementById('btnCancelPreviewModal').addEventListener('click', closePreviewModal);
previewModalOverlay.addEventListener('click', (e)=>{ if(e.target === previewModalOverlay) closePreviewModal(); });
function doPrint(){
doPrintAsync();
}
/* Menunggu semua gambar di dalam sebuah elemen selesai dimuat/didekode sebelum
di-capture ke kanvas. Ini mencegah error umum html2pdf/html2canvas yang terjadi
ketika ada foto dokumentasi atau tanda tangan yang belum sepenuhnya termuat. */
function waitForImagesReady(container, timeoutMs){
const imgs = Array.from(container.querySelectorAll('img'));
if(!imgs.length) return Promise.resolve();
const perImage = imgs.map(img=>{
return new Promise(resolve=>{
if(img.complete && img.naturalWidth > 0){ resolve(); return; }
const done = ()=>resolve();
img.addEventListener('load', done, { once:true });
img.addEventListener('error', done, { once:true });
if(img.decode){ img.decode().then(done).catch(()=>{}); }
});
});
const timeout = new Promise(resolve=>setTimeout(resolve, timeoutMs || 8000));
return Promise.race([Promise.all(perImage), timeout]);
}
/* =========================================================================
FALLBACK: CETAK / SIMPAN PDF VIA DIALOG BROWSER (100% OFFLINE)
-------------------------------------------------------------------------
Tidak bergantung pada library eksternal apa pun. Memakai fitur bawaan
setiap browser (window.print) yang pada sebagian besar sistem operasi
modern menyediakan tujuan cetak "Simpan sebagai PDF" / "Save as PDF" /
"Microsoft Print to PDF". Lembar A4 yang sama persis dengan pratinjau
dirender ke sebuah wadah khusus (.print-area) yang HANYA tampak saat
proses cetak berlangsung (lihat aturan @media print di CSS), sehingga
halaman lain dari aplikasi tidak ikut tercetak.
========================================================================= */
function printFallback(){
const old = document.getElementById('pdfPrintFallback');
if(old) old.remove();
const box = document.createElement('div');
box.id = 'pdfPrintFallback';
box.className = 'print-area';
box.innerHTML = paperPagesToHtml(buildPaperPages());
document.body.appendChild(box);
// Judul halaman dipakai browser sebagai usulan nama file di dialog
// "Simpan sebagai PDF" — disamakan dengan pola RHK_RencanaAksi_Bulan,
// lalu dikembalikan ke judul asli setelah dialog cetak ditutup.
const judulAsli = document.title;
document.title = namaFilePdf().replace(/\.pdf$/i,'');
let cleaned = false;
function cleanup(){
if(cleaned) return;
cleaned = true;
window.removeEventListener('afterprint', cleanup);
if(box && box.parentNode) box.remove();
document.title = judulAsli;
}
window.addEventListener('afterprint', cleanup);
// Jaga-jaga: sebagian browser/OS tidak selalu memicu event 'afterprint'.
setTimeout(cleanup, 60000);
setTimeout(function(){ window.print(); }, 60);
}
/* Merender SETIAP lembar .paper satu-per-satu ke kanvas lalu menempelkannya
sebagai satu halaman PDF A4 penuh (margin jsPDF = 0). Karena setiap
lembar sumber (210mm x 297mm, padding 18mm) dipetakan 1:1 ke satu
halaman PDF berukuran A4 penuh, margin yang tampil di hasil unduhan
PDF selalu identik & simetris dengan padding pada pratinjau — tidak
ada lagi pergeseran margin akibat pemotongan halaman otomatis. */
async function renderPapersToPdf(exportBox){
const jsPDFCtor = window.jspdf && window.jspdf.jsPDF;
const paperEls = Array.from(exportBox.querySelectorAll('.paper'));
if(!window.html2canvas || !jsPDFCtor || !paperEls.length) return false;
const pdf = new jsPDFCtor({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
try{ pdf.setProperties({ title: namaFilePdf().replace(/\.pdf$/i,'').replace(/_/g,' '), subject: 'Laporan Bulanan PKH ' + (state.bulan||'') + ' ' + (state.tahun||''), author: state.nama || '', creator: 'e-Suanggi PKH' }); }catch(e){}
for(let i=0; i<paperEls.length; i++){
const canvas = await window.html2canvas(paperEls[i], {
scale: 2,
useCORS: true,
backgroundColor: '#ffffff',
width: paperEls[i].offsetWidth,
height: paperEls[i].offsetHeight,
windowWidth: paperEls[i].offsetWidth
});
const imgData = canvas.toDataURL('image/jpeg', 0.98);
if(i > 0) pdf.addPage('a4', 'portrait');
pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
try{ if(typeof window.__pdfProg === 'function') window.__pdfProg(i + 1, paperEls.length); }catch(eP){}
}
if(!window.__pdfTanpaUnduh) pdf.save(namaFilePdf());
try{ window.__pdfBlobTerakhir = pdf.output('blob'); }catch(eB){ window.__pdfBlobTerakhir = null; }
return true;
}
function unduhBlob_(blob){
  var url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = namaFilePdf(); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 30000);
}
/* Membuat PDF. mode 'drive' = tidak diunduh ke perangkat. Mengembalikan Blob, atau null bila dialihkan ke cetak bawaan / gagal. */
async function buatPdfBlob_(mode, btn){
  window.__pdfBlobTerakhir = null;
  let engineReady = !!(window.html2canvas && window.jspdf && window.jspdf.jsPDF);
  if(!engineReady){
    if(btn){ btn.textContent = 'Menyiapkan komponen PDF...'; }
    engineReady = await ensurePdfEngine();
  }
  if(!engineReady){
    if(mode === 'drive'){ kopKabar_('Komponen PDF tidak dapat dimuat (periksa koneksi internet), jadi belum bisa disimpan ke Drive.', true); return null; }
    alert('Komponen unduh PDF otomatis (html2canvas/jsPDF) tidak dapat dimuat — kemungkinan besar karena tidak ada koneksi internet atau domain penyedianya diblokir jaringan.\nSebagai gantinya, aplikasi akan membuka dialog "Cetak" bawaan browser Anda. Pada dialog tersebut, pilih tujuan "Simpan sebagai PDF" / "Save as PDF" (atau "Microsoft Print to PDF" di Windows) untuk menyimpan laporan ini. Cara ini tidak memerlukan internet.');
    printFallback();
    return null;
  }
  // Render ke wadah ekspor tersendiri di luar layar, TANPA batasan tinggi/scroll, agar hasil capture utuh.
  const exportBox = document.createElement('div');
  exportBox.id = 'pdfExportBox';
  exportBox.style.position = 'fixed'; exportBox.style.left = '-99999px'; exportBox.style.top = '0';
  exportBox.style.width = '210mm'; exportBox.style.background = '#ffffff';
  exportBox.style.display = 'flex'; exportBox.style.flexDirection = 'column'; exportBox.style.alignItems = 'center';
  try{ await qrSiapkanUntukPdf_(); }catch(eQ){ throw eQ; }
  exportBox.innerHTML = paperPagesToHtml(buildPaperPages());
  document.body.appendChild(exportBox);
  try{
    await waitForImagesReady(exportBox, 8000);
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    window.__pdfTanpaUnduh = (mode === 'drive');
    const ok = await renderPapersToPdf(exportBox);
    if(!ok || !window.__pdfBlobTerakhir) throw new Error('Komponen PDF tidak lengkap.');
    return window.__pdfBlobTerakhir;
  } finally {
    window.__pdfTanpaUnduh = false;
    exportBox.remove();
  }
}
/* ================= GERBANG LOADING (kaca + wallpaper awal, gaya "dokumen terbang") ================= */
var GB_TAHAP = { drive: ['Menyiapkan halaman', 'Membuat PDF', 'Menghubungkan ke Drive', 'Menyiapkan folder SKP', 'Mengunggah file'],
                 unduh: ['Menyiapkan halaman', 'Membuat PDF', 'Menyimpan ke perangkat'],
                 progres: ['Menghubungkan ke Drive', 'Memeriksa akun Google', 'Membaca laporan di Drive'] };
var gb_ = { el: null, mode: 'drive', tampil: 0, target: 0, atas: 0, tahap: 0, timer: null, ulang: null, idFolder: '' };
function gerbangEl_(){
  if(gb_.el) return gb_.el;
  var el = document.createElement('div'); el.className = 'gb-gerbang'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="gb-kartu"><div class="gb-vis"><div class="gb-jalur"><span class="gb-dok">📄</span><span class="gb-garis"></span><span class="gb-kirim">📄</span><span class="gb-tujuan">☁️</span></div>' +
    '<div class="gb-batang"><div></div></div><div class="gb-pers">0%</div></div>' +
    '<svg class="gb-cek" viewBox="0 0 90 90"><circle cx="45" cy="45" r="40"/><path d="M28 47l12 12 23-26"/></svg>' +
    '<svg class="gb-silang" viewBox="0 0 90 90"><circle cx="45" cy="45" r="40"/><path d="M30 30l30 30M60 30L30 60"/></svg>' +
    '<div class="gb-jdl"></div><div class="gb-tahap" aria-live="polite"></div><ul class="gb-daftar"></ul><div class="gb-catat">Mohon tunggu, jangan tutup halaman ini.</div>' +
    '<div class="gb-tombol"><button type="button" class="gb-t1" style="display:none"></button><button type="button" class="gb-t3" style="display:none">Coba lagi</button><button type="button" class="gb-t2">Tutup</button></div></div>';
  document.body.appendChild(el); gb_.el = el;
  el.querySelector('.gb-t2').addEventListener('click', gerbangTutup_);
  el.querySelector('.gb-t1').addEventListener('click', function(){ if(gb_.idFolder) driveBukaFolder_(gb_.idFolder); gerbangTutup_(); });
  el.querySelector('.gb-t3').addEventListener('click', function(){ var f = gb_.ulang; gerbangTutup_(); if(f) f(); });
  return el;
}
function gerbangGambar_(){
  var el = gb_.el; if(!el) return;
  var p = Math.max(0, Math.min(100, gb_.tampil)), n = GB_TAHAP[gb_.mode].length, idx = Math.min(gb_.tahap, n - 1);
  el.querySelector('.gb-pers').textContent = Math.round(p) + '%';
  el.querySelector('.gb-batang > div').style.width = p + '%';
  el.querySelector('.gb-daftar').innerHTML = GB_TAHAP[gb_.mode].map(function(t, i){
    var ok = i < idx || p >= 100; return '<li class="' + (ok ? 'ok' : i === idx ? 'now' : '') + '"><i>' + (ok ? '✓' : '') + '</i>' + t + '</li>'; }).join('');
  el.querySelector('.gb-tahap').textContent = p >= 100 ? '' : GB_TAHAP[gb_.mode][idx] + '…';
}
function gerbangBuka_(mode){
  var el = gerbangEl_(); gb_.mode = mode; gb_.tampil = 0; gb_.target = 0; gb_.atas = 6; gb_.tahap = 0; gb_.ulang = null; gb_.idFolder = '';
  el.classList.remove('gb-selesai', 'gb-gagal'); el.classList.add('gb-on');
  el.querySelector('.gb-jdl').textContent = mode === 'drive' ? 'Menyimpan ke Google Drive' : mode === 'progres' ? 'Memuat progres laporan' : 'Membuat PDF';
  el.querySelector('.gb-tujuan').textContent = mode === 'drive' ? '☁️' : mode === 'progres' ? '📊' : '💾';
  ['.gb-t1', '.gb-t3'].forEach(function(q){ el.querySelector(q).style.display = 'none'; });
  el.querySelector('.gb-catat').style.display = ''; gerbangGambar_();
  clearInterval(gb_.timer);
  gb_.timer = setInterval(function(){
    if(gb_.target < gb_.atas) gb_.target = Math.min(gb_.atas, gb_.target + 0.08);   // merayap pelan selama tahap berjalan
    var d = gb_.target - gb_.tampil; if(d > 0.05) gb_.tampil += Math.max(0.15, d * 0.18);
    gerbangGambar_();
  }, 60);
}
function gerbangTahap_(idx, dari, sampai){ if(!gb_.el) return; gb_.tahap = idx; gb_.target = Math.max(gb_.target, dari); gb_.atas = Math.max(dari, sampai - 1); }
function gerbangPersen_(p){ if(!gb_.el) return; gb_.target = Math.max(gb_.target, Math.min(100, p)); gb_.atas = Math.max(gb_.atas, gb_.target); }
function gerbangAkhir_(kelas, judul, ket){
  clearInterval(gb_.timer); var el = gb_.el; if(!el) return;
  gb_.target = gb_.tampil = (kelas === 'gb-selesai') ? 100 : gb_.tampil; gerbangGambar_();
  el.classList.add(kelas); el.querySelector('.gb-jdl').textContent = judul;
  el.querySelector('.gb-tahap').textContent = ket || ''; el.querySelector('.gb-daftar').innerHTML = ''; el.querySelector('.gb-catat').style.display = 'none';
}
function gerbangSukses_(judul, ket, idFolder){
  gerbangAkhir_('gb-selesai', judul, ket); gb_.idFolder = idFolder || '';
  var t1 = gb_.el.querySelector('.gb-t1'); t1.textContent = '📂 Buka folder'; t1.style.display = idFolder ? '' : 'none';
}
function gerbangGagal_(pesan, ulang){
  gerbangAkhir_('gb-gagal', 'Belum berhasil', pesan); gb_.ulang = ulang || null;
  gb_.el.querySelector('.gb-t3').style.display = ulang ? '' : 'none';
}
function gerbangTutup_(){ clearInterval(gb_.timer); if(gb_.el) gb_.el.classList.remove('gb-on', 'gb-selesai', 'gb-gagal'); }

/* mode 'unduh' = simpan ke perangkat saja; 'drive' = simpan ke Google Drive saja.
   PDF yang sudah jadi disimpan sementara selama pratinjau terbuka, sehingga tombol satunya tidak perlu membuat ulang. */
async function doPrintAsync(mode){
  mode = (mode === 'drive') ? 'drive' : 'unduh';
  if(!konfirmasiTanpaKop_()) return;
  const btnU = document.getElementById('btnConfirmDownloadPdf'), btnD = document.getElementById('btnSimpanDrive');
  let driveP = null, driveRencana = null;
  if(mode === 'drive'){
    if(!driveTersedia_()) return;
    if(driveDalamAplikasi_()){ kopKabar_('Simpan ke Drive: buka aplikasi lewat Chrome, Edge, atau Safari dulu (bukan dari dalam WhatsApp/Telegram).', true); return; }
    // minta izin SEKARANG, langsung dari klik, supaya jendela izin tidak diblokir browser
    driveRencana = driveRencanaNama_(); driveP = driveMintaToken_(); driveP.catch(function(){});
  }
  const sibuk = function(b){ [btnU, btnD].forEach(function(x){ if(x) x.disabled = b; }); setPrintBtnsState(b); };
  sibuk(true);
  gerbangBuka_(mode);
  const batasPdf = (mode === 'drive') ? 45 : 92;     // persen saat PDF selesai dibuat
  window.__pdfProg = function(i, n){ gerbangTahap_(1, 6 + (batasPdf - 6) * (i / n), 6 + (batasPdf - 6) * ((i + 1) / n)); gerbangPersen_(6 + (batasPdf - 6) * (i / n)); };
  try{
    // Mode QR + Drive: siapkan folder tujuan DULU agar tautan folder ikut tertanam di QR
    let pra = null;
    if(mode === 'drive' && state.ttdMode === 'qr'){
      try{
        gerbangTahap_(0, 0, 6);
        await driveP;
        if(!(await driveAkunPastikan_())){ gerbangGagal_('Tidak disimpan ke Drive karena akun Google belum sesuai akun kerja.', function(){ doPrintAsync('drive'); }); return; }
        pra = await driveSiapkanFolder_(driveRencana);
        state.qr.folderId = pra.idRhk; qrCache_ = { teks: '', url: '' };
      }catch(eP){
        var mp = String((eP && eP.message) || 'kendala');
        if(/popup|access_denied|izin|ditolak|closed|blocked/i.test(mp)) mp = 'Izin Google belum diberikan. Pastikan jendela izin tidak diblokir, lalu coba lagi.';
        gerbangGagal_(mp.slice(0, 140), function(){ doPrintAsync('drive'); }); return;
      }
    }
    let blob = window.__pdfBlobModal || null;
    if(blob && pra && window.__pdfBlobFolder !== pra.idRhk) blob = null;   // PDF lama belum memuat tautan folder: buat ulang
    const dariCache = !!blob;
    if(!blob){
      gerbangTahap_(0, 0, 6);
      blob = await buatPdfBlob_(mode, null);
      if(!blob){ gerbangTutup_(); return; }
      window.__pdfBlobModal = blob; window.__pdfBlobFolder = state.qr.folderId || '';
    } else { gerbangTahap_(1, batasPdf, batasPdf + 1); gerbangPersen_(batasPdf); }
    if(mode === 'unduh'){
      gerbangTahap_(2, 92, 99);
      if(dariCache) unduhBlob_(blob);   // render baru sudah otomatis terunduh
      gerbangSukses_('PDF berhasil diunduh', 'Berkas ada di folder Unduhan perangkatmu', '');
      return;
    }
    try{
      gerbangTahap_(2, 45, 55);
      await driveP;
      const akunOk = await driveAkunPastikan_();
      if(!akunOk){ gerbangGagal_('Tidak disimpan ke Drive karena akun Google belum sesuai akun kerja.', function(){ doPrintAsync('drive'); }); return; }
      const hasil = await driveSimpan_(blob, driveRencana, pra);
      if(hasil){
        driveIngatFolder_(hasil.idTahun);
        qrCatatTujuan_(hasil);
        gerbangSukses_(hasil.diganti ? 'Diperbarui di Google Drive' : 'Tersimpan di Google Drive', hasil.jalur, hasil.idRhk);
      } else { gerbangTutup_(); kopKabar_('Penyimpanan ke Drive dilewati.', false); }
    }catch(eD){
      var m = String((eD && eD.message) || 'kendala');
      if(/popup|access_denied|izin|ditolak|closed|blocked/i.test(m)) m = 'Izin Google belum diberikan. Pastikan jendela izin tidak diblokir, lalu coba lagi.';
      gerbangGagal_(m.slice(0, 140), function(){ doPrintAsync('drive'); });
    }
  }catch(err){
    if(err && err.qrGagal){
      gerbangGagal_(String(err.message).slice(0, 160), function(){ doPrintAsync(mode); });
      if(err.wilayah){ try{ wilayahSudahDitanya = false; currentUser.wilayahLengkap = false; setTimeout(function(){ gerbangTutup_(); cekWilayah_(); }, 1800); }catch(eW){} }
      return;
    }
    console.error('Gagal menyimpan PDF:', err);
    gerbangGagal_('Terjadi kendala saat membuat PDF. Coba lagi; bila berlanjut, kurangi jumlah atau ukuran foto dokumentasi.', function(){ doPrintAsync(mode); });
  }finally{
    window.__pdfProg = null;
    sibuk(false);
    if(btnU) btnU.textContent = '⬇️ Unduh PDF';
    if(btnD) btnD.textContent = '☁️ Simpan ke Google Drive';
  }
}
document.getElementById('btnConfirmDownloadPdf').addEventListener('click', function(){ doPrintAsync('unduh'); });
(function(){ var d = document.getElementById('btnSimpanDrive'); if(d) d.addEventListener('click', function(){ doPrintAsync('drive'); }); })();
document.getElementById('btnPrintFallback').addEventListener('click', function(){
if(!konfirmasiTanpaKop_()) return;
renderPreview(); // pastikan data yang dicetak selalu yang terbaru
printFallback();
});
/* =================== LOGIN & KREDIT (BLOK TAMBAHAN - JANGAN DIHAPUS) =================== */
/* Override: pilih jabatan sekaligus simpan ke database */
/* Override: panggilan AI dengan pemotongan kredit */
/* Mulai cek login setelah semua siap */
/* =================== INIT =================== */
// PEMBARUAN: renderRoleList() TIDAK lagi dipanggil di sini — sekarang baru
// dipanggil dari masukKeAplikasi() setelah data RHK berhasil diambil dari
// server (lihat komentar keamanan di sana).
renderDasar();
bindFields();
renderSteps();
renderTtd();
window.addEventListener('load', fitPreviewZoom);
/*__AKHIR_BAGIAN_4_SELESAI__*/
/* ============ BLOK LOGIN & KREDIT (menimpa fungsi AI bawaan) ============ */


/* =================== TAHAP 1: HARGA, TELEGRAM, KONTAK =================== */
var hargaPilih = 0;
function bukaHarga(){
  hargaPilih = 0;
  Array.prototype.forEach.call(document.querySelectorAll('#hargaOverlay .harga-item'), function(el){ el.classList.remove('pilih'); });
  var btn = document.getElementById('hargaLanjutBtn'); if(btn){ btn.disabled = true; btn.textContent = 'Pilih paket dulu'; }
  var ps = document.getElementById('hargaPesan'); if(ps) ps.style.display = 'none';
  var nb = document.getElementById('hargaNipBox'); if(nb) nb.style.display = hargaNipTersedia_() ? 'none' : 'block';
  var o = document.getElementById('hargaOverlay'); if(o) o.style.display = 'flex';
}
/* NIP yang sudah diketahui: dari sesi login, atau dari form perpanjangan yang sedang terbuka */
function hargaNipTersedia_(){
  if(currentUser && currentUser.nip) return currentUser.nip;
  var pf = document.getElementById('perpanjanganForm'), pn = document.getElementById('perpanjanganNip');
  if(pf && pf.style.display === 'block' && pn && pn.value) return pn.value;
  return '';
}
function pilihHarga(hari){
  hargaPilih = hari;
  Array.prototype.forEach.call(document.querySelectorAll('#hargaOverlay .harga-item'), function(el){
    el.classList.toggle('pilih', Number(el.getAttribute('data-hari')) === hari);
  });
  var btn = document.getElementById('hargaLanjutBtn'); btn.disabled = false;
  btn.textContent = 'Lanjut traktir paket ' + hari + ' hari';
  var ps = document.getElementById('hargaPesan'); if(ps) ps.style.display = 'none';
}
function lanjutBayarDariHarga(){
  if(!hargaPilih) return;
  var nip = hargaNipTersedia_();
  if(!nip){
    nip = (document.getElementById('hargaNip').value || '').replace(/\D/g, '');
    if(nip.length < 10){
      var ps = document.getElementById('hargaPesan'); ps.textContent = 'Isi NIP kamu dulu, lalu tekan lanjut.'; ps.style.display = 'block'; return;
    }
  }
  var hari = hargaPilih;
  tutupHarga();
  bukaBayar(false, nip, hari);
}
/* Panduan singkat: dua tab, tanpa pindah halaman */
function bukaPanduan(tab){
  var t = tab === 'traktir';
  document.getElementById('pdPakai').style.display = t ? 'none' : '';
  document.getElementById('pdTraktir').style.display = t ? '' : 'none';
  document.getElementById('pdTabPakai').classList.toggle('aktif', !t);
  document.getElementById('pdTabTraktir').classList.toggle('aktif', t);
  document.getElementById('pdTabPakai').setAttribute('aria-selected', String(!t));
  document.getElementById('pdTabTraktir').setAttribute('aria-selected', String(t));
  document.getElementById('pdAksi').textContent = t ? '☕ Lihat Paket dan Harga' : 'Mengerti';
  document.getElementById('pdAksi').dataset.tab = t ? 'traktir' : 'pakai';
  document.getElementById('panduanOverlay').style.display = 'flex';
}
function tutupPanduan(){ var o = document.getElementById('panduanOverlay'); if(o) o.style.display = 'none'; }
function panduanAksi_(){
  var t = document.getElementById('pdAksi').dataset.tab === 'traktir';
  tutupPanduan();
  if(t) bukaHarga();
}
function tutupHarga(){ var o = document.getElementById('hargaOverlay'); if(o) o.style.display = 'none'; }

var timerPollTelegram = null;
function hentikanPollTelegram_(){ clearInterval(timerPollTelegram); timerPollTelegram = null; }

/* Hubungkan Telegram dari gerbang login (pengguna lama, tanpa login): NIP + No. HP terdaftar */
function tampilkanFormTgGerbang(){
  ['loginLoading','loginForm','registerForm','registerSuccessBox','perpanjanganForm'].forEach(function(id){
    var el = document.getElementById(id); if(el) el.style.display = 'none';
  });
  hentikanPollTelegram_();
  var nipLogin = document.getElementById('loginNip');
  var nipG = document.getElementById('tgGerbangNip');
  if(nipLogin && nipG && nipLogin.value && !nipG.value) nipG.value = nipLogin.value;
  var box = document.getElementById('tgGerbangBox'); if(box) box.style.display = 'none';
  var ps = document.getElementById('tgGerbangPesan'); if(ps) ps.style.display = 'none';
  document.getElementById('tgGerbangForm').style.display = 'block';
  document.getElementById('loginError').style.display = 'none';
}
function tutupFormTgBukaHarga(){
  var n = ((document.getElementById('tgGerbangNip') || {}).value || '').replace(/\D/g, '');
  tampilkanFormLogin(); bukaHarga();
  var hn = document.getElementById('hargaNip'); if(hn && n && !hargaNipTersedia_()) hn.value = n; // NIP yang sudah diketik ikut terbawa
}
function prosesTgGerbang(){
  var nip = (document.getElementById('tgGerbangNip').value || '').trim();
  var hp = (document.getElementById('tgGerbangHp').value || '').trim();
  var ps = document.getElementById('tgGerbangPesan');
  var btn = document.getElementById('tgGerbangBtn');
  var box = document.getElementById('tgGerbangBox');
  ps.style.display = 'none'; box.style.display = 'none';
  if(!nip || !hp){ ps.textContent = 'Isi NIP dan No. HP yang terdaftar.'; ps.style.display = 'block'; return; }
  btn.disabled = true; var teksAsli = btn.textContent; btn.textContent = 'Memeriksa...';
  panggilAPI('telegramKodeGerbang', { nip: nip, hp: hp }).then(function(res){
    btn.disabled = false; btn.textContent = teksAsli;
    if(!res || res.status !== 'success'){
      ps.textContent = (res && res.message) || 'Gagal. Coba lagi.'; ps.style.display = 'block'; return;
    }
    if(res.linked){
      ps.style.color = '#bbf7d0'; ps.textContent = res.message; ps.style.display = 'block'; return;
    }
    ps.style.color = '#fecaca';
    siapkanTautanTelegram_('tgGerbang', res);
  }).catch(function(){
    btn.disabled = false; btn.textContent = teksAsli;
    ps.style.color = '#fecaca'; ps.textContent = 'Tidak bisa menghubungi server. Coba lagi.'; ps.style.display = 'block';
  });
}

/* Setelah daftar / ajukan perpanjangan: tampilkan tombol Telegram lalu pantau apakah sudah ditekan Start */
/* QR Telegram: dipindai dari HP lain (mis. aplikasi dibuka di laptop) -> langsung membuka bot + kode tautan. Pustaka dimuat saat dibutuhkan. */
function tampilkanQrTelegram_(prefix, link, url){
  try{
    var wadah = document.getElementById(prefix + 'Qr');
    if(!wadah){
      wadah = document.createElement('div'); wadah.id = prefix + 'Qr';
      wadah.style.cssText = 'text-align:center;margin:10px 0 4px;';
      link.parentNode.insertBefore(wadah, link.nextSibling);
    }
    var gambar = function(){
      try{
        var q = window.qrcode(0, 'M'); q.addData(url); q.make();
        wadah.innerHTML = '<div style="font-size:12px;opacity:.85;margin-bottom:6px;">atau <b>scan QR</b> ini dengan HP (kamera / Telegram)</div>' +
          '<div style="display:inline-block;background:#fff;padding:8px;border-radius:10px;line-height:0;">' + q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }).replace('<svg ', '<svg style="width:168px;height:168px" ') + '</div>';
      }catch(e){ wadah.innerHTML = ''; }
    };
    if(window.qrcode){ gambar(); return; }
    __loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js', 7000)
      .then(gambar)
      .catch(function(){ return __loadScriptOnce('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js', 7000).then(gambar); })
      .catch(function(){});
  }catch(e){}
}
function siapkanTautanTelegram_(prefix, res){
  var kotak = document.getElementById(prefix + 'Box');
  var link = document.getElementById(prefix + 'Link');
  var st = document.getElementById(prefix + 'Status');
  if(!res || !res.telegramLink){ return; }
  if(kotak) kotak.style.display = 'block';
  link.href = res.telegramLink;
  tampilkanQrTelegram_(prefix, link, res.telegramLink);
  st.className = 'tg-status';
  st.innerHTML = 'Tekan tombol di atas, lalu tekan <b>Start</b> di Telegram.';
  hentikanPollTelegram_();
  var kode = res.telegramKode, n = 0;
  timerPollTelegram = setInterval(function(){
    n++;
    if(n > 200){ hentikanPollTelegram_(); return; } // ±10 menit
    panggilAPI('telegramCek', { kode: kode }).then(function(r){
      if(r && r.linked){
        hentikanPollTelegram_();
        st.className = 'tg-status ok';
        st.textContent = (prefix === 'tgGerbang') ? '✅ Telegram terhubung! Sekarang kamu bisa kembali ke halaman masuk. Pengingat dan token berikutnya dikirim ke Telegram.' : '✅ Telegram terhubung! Token akan dikirim ke sana begitu akun diaktifkan.';
      }
    }).catch(function(){});
  }, 3000);
}

/* Banner non-blokir untuk pengguna yang sudah login tetapi belum menghubungkan Telegram */
function tampilkanBannerTelegram(){
  try{
    if(!currentUser || currentUser.telegramTerhubung) return;
    var tunda = Number(SafeStorage.get('tg_banner_tunda') || 0);
    if(tunda && Date.now() - tunda < 3 * 86400000) return; // ditunda 3 hari
    var b = document.getElementById('tgBanner');
    if(!b) return;
    var em = document.getElementById('tgBannerEmail');
    if(em && currentUser.email) em.value = currentUser.email;
    b.style.display = 'block';
  }catch(e){}
}
function tundaBannerTelegram(){
  SafeStorage.set('tg_banner_tunda', String(Date.now()));
  hentikanPollTelegram_();
  var b = document.getElementById('tgBanner'); if(b) b.style.display = 'none';
}
function hubungkanTelegramSekarang(){
  if(!currentUser || !currentUser.nip || !currentUser.token) return;
  var st = document.getElementById('tgBannerStatus');
  var btn = document.getElementById('tgBannerBtn');
  var jendela = window.open('about:blank', '_blank'); // dibuka sinkron agar tidak diblokir browser
  btn.disabled = true; st.className = 'tg-banner-status'; st.textContent = 'Menyiapkan tautan...';
  panggilAPI('telegramKode', { nip: currentUser.nip, token: currentUser.token }).then(function(res){
    btn.disabled = false;
    if(res.status !== 'success'){
      if(jendela) jendela.close();
      st.textContent = res.message || 'Gagal menyiapkan tautan.';
      return;
    }
    if(jendela){ jendela.location = res.link; }
    st.innerHTML = 'Tekan <b>Start</b> di Telegram. ' + (jendela ? '' : '<a href="' + res.link + '" target="_blank" rel="noopener">Buka Telegram</a>');
    hentikanPollTelegram_();
    var n = 0;
    timerPollTelegram = setInterval(function(){
      n++;
      if(n > 36){ hentikanPollTelegram_(); return; } // ±3 menit
      panggilAPI('telegramStatus', { nip: currentUser.nip, token: currentUser.token }).then(function(r){
        if(r && r.linked){
          hentikanPollTelegram_();
          currentUser.telegramTerhubung = true;
          st.className = 'tg-banner-status ok';
          st.textContent = '✅ Telegram terhubung! Terima kasih.';
          setTimeout(function(){ var b = document.getElementById('tgBanner'); if(b) b.style.display = 'none'; }, 3500);
        }
      }).catch(function(){});
    }, 5000);
  }).catch(function(err){
    btn.disabled = false;
    if(jendela) jendela.close();
    st.textContent = 'Gagal terhubung ke server: ' + err.message;
  });
}
function simpanEmailBanner(){
  var st = document.getElementById('tgBannerStatus');
  var em = (document.getElementById('tgBannerEmail').value || '').trim();
  if(!currentUser) return;
  panggilAPI('simpanKontak', { nip: currentUser.nip, token: currentUser.token, email: em }).then(function(r){
    st.className = 'tg-banner-status' + (r.status === 'success' ? ' ok' : '');
    st.textContent = r.message || '';
    if(r.status === 'success') currentUser.email = em;
  }).catch(function(err){ st.textContent = 'Gagal: ' + err.message; });
}


/* =================== TRIAL: Sempurnakan Uraian terkunci (dikunci juga di server) =================== */
function aiTerkunciTrial_(){
  if(currentUser && currentUser.trial){ bukaTrialAi(); return true; }
  return false;
}
var TRIAL_AI_JUDUL = null, TRIAL_AI_SUB = null;
function bukaTrialAi(tidakAktif){
  var j = document.getElementById('trialAiJudul'), sb = document.getElementById('trialAiSub');
  if(TRIAL_AI_JUDUL === null && j){ TRIAL_AI_JUDUL = j.textContent; TRIAL_AI_SUB = sb.textContent; }
  if(j && sb){
    if(tidakAktif === true){
      j.textContent = '\u2615 Traktir Sopi lah';
      sb.textContent = 'Akses kamu sedang tidak aktif atau sudah berakhir, jadi Sempurnakan Uraian belum bisa dipakai. Traktir Ngopi dulu ya, hari akses langsung ditambah setelah disetujui admin.';
    } else { j.textContent = TRIAL_AI_JUDUL; sb.textContent = TRIAL_AI_SUB; }
  }
  var bt = document.getElementById('btnBayarTrial'); if(bt) bt.style.display = (tidakAktif === true || (currentUser && currentUser.bayarAktif)) ? '' : 'none';
  var o = document.getElementById('trialAiOverlay'); if(o) o.style.display = 'flex';
}
function tutupTrialAi(){ var o = document.getElementById('trialAiOverlay'); if(o) o.style.display = 'none'; }
/* Tombol AI diberi tanda gembok selama trial; kembali normal untuk akun biasa */
function terapkanModeTrial_(){
  var trial = !!(currentUser && currentUser.trial);
  [['btnGenB','Sempurnakan Uraian (opsional)'], ['btnGenP2k2','Sempurnakan Uraian (opsional)']].forEach(function(p){
    var b = document.getElementById(p[0]); if(!b) return;
    b.innerHTML = trial ? '&#128274; Sempurnakan Uraian (setelah traktir kopi)' : '&#10024; ' + p[1];
  });
}



/* =================== PANEL ADMIN (tampil hanya untuk akun admin; server memeriksa ulang di setiap aksi) =================== */
var adminFilter = 'semua', adminHal = 0, adminTimerCari = null, adminKonfirmasi = null, adminSedang = false;
var ADMIN_FILTER_LABEL = { semua: 'Semua', menunggu: 'Menunggu', trial: 'Trial', aktif: 'Aktif', kadaluwarsa: 'Kedaluwarsa', ditolak: 'Ditolak', nonaktif: 'Nonaktif' };
function terapkanTombolAdmin_(){
  var b = document.getElementById('btnAdminPanel');
  if(b) b.style.display = (currentUser && currentUser.admin) ? '' : 'none';
}
function bukaAdmin(){
  if(!currentUser || !currentUser.admin) return;
  adminFilter = 'semua'; adminHal = 0;
  var c = document.getElementById('adminCari'); if(c) c.value = '';
  document.getElementById('adminOverlay').style.display = 'flex';
  adminMuat_(true);
}
function tutupAdmin(){ var o = document.getElementById('adminOverlay'); if(o) o.style.display = 'none'; }
function adminCariTunda_(){ clearTimeout(adminTimerCari); adminTimerCari = setTimeout(function(){ adminMuat_(true); }, 350); }
function adminGantiFilter_(f){ adminFilter = f; adminMuat_(true); }
function adminMuat_(ulang){
  if(!currentUser || !currentUser.admin || adminSedang) return;
  if(ulang) adminHal = 0; else adminHal++;
  adminSedang = true;
  var info = document.getElementById('adminInfo'); info.textContent = 'Memuat…';
  panggilAPI('adminDaftar', { nip: currentUser.nip, token: currentUser.token, q: document.getElementById('adminCari').value || '', filter: adminFilter, hal: adminHal }).then(function(r){
    adminSedang = false;
    if(!r || r.status !== 'success'){ info.textContent = (r && r.message) || 'Gagal memuat.'; return; }
    var chips = document.getElementById('adminChips'); chips.textContent = '';
    Object.keys(ADMIN_FILTER_LABEL).forEach(function(k){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'admin-chip' + (k === adminFilter ? ' pilih' : '');
      b.textContent = ADMIN_FILTER_LABEL[k] + ' ' + (r.hitung[k] || 0);
      b.addEventListener('click', function(){ adminGantiFilter_(k); });
      chips.appendChild(b);
    });
    info.textContent = r.total + ' akun' + (r.total > r.daftar.length + adminHal * 25 ? ' (menampilkan sebagian)' : '');
    var list = document.getElementById('adminList'); if(ulang) list.textContent = '';
    if(!r.daftar.length && ulang){ info.textContent = 'Tidak ada akun yang cocok.'; }
    r.daftar.forEach(function(u){ list.appendChild(adminKartu_(u)); });
    document.getElementById('adminLagi').style.display = r.adaLagi ? '' : 'none';
  }).catch(function(){ adminSedang = false; info.textContent = 'Gagal terhubung ke server.'; });
}
function adminTgl_(iso){
  if(!iso) return '-'; var d = new Date(iso); if(isNaN(d)) return '-';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
function adminKartu_(u){
  var k = document.createElement('div'); k.className = 'admin-item';
  var atas = document.createElement('div'); atas.className = 'atas';
  var kiri = document.createElement('div');
  var nm = document.createElement('div'); nm.className = 'nama'; nm.textContent = u.nama || '(tanpa nama)';
  var sub = document.createElement('div'); sub.className = 'sub';
  sub.textContent = u.nip + ' · ' + (u.hp || '-') + (u.tg ? ' · Telegram ✓' : ' · tanpa Telegram') + (u.exp ? ' · s.d. ' + adminTgl_(u.exp) : '') + (u.wilayah ? ' · ' + u.wilayah : '');
  kiri.appendChild(nm); kiri.appendChild(sub);
  var bd = document.createElement('span'); bd.className = 'admin-badge ' + u.kat; bd.textContent = u.selaluAktif ? 'Selalu Aktif' : (ADMIN_FILTER_LABEL[u.kat] || u.kat);
  atas.appendChild(kiri); atas.appendChild(bd);
  atas.addEventListener('click', function(){ k.classList.toggle('buka'); });
  var aksi = document.createElement('div'); aksi.className = 'admin-aksi';
  function tb(teks, kode, hari, bahaya){
    var b = document.createElement('button'); b.type = 'button'; b.textContent = teks; if(bahaya) b.className = 'bahaya';
    b.addEventListener('click', function(ev){ ev.stopPropagation(); adminKlikAksi_(b, k, u, kode, hari, teks); });
    aksi.appendChild(b);
  }
  if(u.admin){
    var cat = document.createElement('div'); cat.className = 'admin-catatan'; cat.textContent = 'Akun admin: tidak ada aksi di sini.'; aksi.appendChild(cat);
  } else if(u.kat === 'ditolak' || u.kat === 'nonaktif'){
    var c2 = document.createElement('div'); c2.className = 'admin-catatan'; c2.textContent = 'Untuk mengaktifkan kembali, ubah Status di Sheet (atau /aktif di bot).'; aksi.appendChild(c2);
  } else {
    if(u.kat === 'menunggu') tb('🎁 Trial 24 jam', 'trial24', 0);
    if(u.kat === 'trial' || u.kat === 'menunggu') tb('✨ Naikkan ke Aktif (7 hari)', 'naikkanTrial', 0);
    tb('☕ +7 hari', 'tambah', 7); tb('☕ +30 hari', 'tambah', 30); tb('☕ +90 hari', 'tambah', 90);
    if(u.kat === 'aktif' || u.kat === 'trial') tb('📨 Kirim token', 'kirimToken', 0);
    if(!u.selaluAktif) tb('♾️ Selalu Aktif', 'selaluAktif', 0, true);
    if(u.kat === 'menunggu' || u.kat === 'trial') tb('🚫 Tolak', 'tolak', 0, true);
    if(u.kat !== 'menunggu') tb('⛔ Nonaktifkan', 'nonaktif', 0, true);
  }
  k.appendChild(atas); k.appendChild(aksi);
  return k;
}
/* Konfirmasi dua ketukan (alert/confirm sering diblokir di peramban dalam aplikasi) */
function adminKlikAksi_(btn, kartu, u, kode, hari, teks){
  var kunci = u.nip + '|' + kode + '|' + hari;
  if(!adminKonfirmasi || adminKonfirmasi.kunci !== kunci || Date.now() > adminKonfirmasi.sampai){
    if(adminKonfirmasi && adminKonfirmasi.btn){ adminKonfirmasi.btn.classList.remove('siap'); adminKonfirmasi.btn.textContent = adminKonfirmasi.teks; }
    adminKonfirmasi = { kunci: kunci, sampai: Date.now() + 5000, btn: btn, teks: teks };
    btn.classList.add('siap'); btn.textContent = 'Ketuk lagi: ' + teks.replace(/^\S+\s/, '') + ' → ' + (u.nama || u.nip).split(' ')[0];
    setTimeout(function(){ if(adminKonfirmasi && adminKonfirmasi.kunci === kunci){ btn.classList.remove('siap'); btn.textContent = teks; adminKonfirmasi = null; } }, 5200);
    return;
  }
  adminKonfirmasi = null; btn.disabled = true; btn.textContent = 'Memproses…';
  panggilAPI('adminAksi', { nip: currentUser.nip, token: currentUser.token, target: u.nip, aksi: kode, hari: hari }).then(function(r){
    var ok = r && r.status === 'success';
    kopKabar_((u.nama || u.nip) + ': ' + ((r && r.message) || 'gagal'), !ok);
    adminMuat_(true);
  }).catch(function(){ btn.disabled = false; btn.textContent = teks; kopKabar_('Gagal terhubung ke server.', true); });
}

/* =================== TRAKTIR NGOPI: bayar QRIS dari aplikasi (alternatif dari bot Telegram) =================== */
var bayarKonteks = null, bayarPilih = 0, bayarData = null, bayarFotoData = null;
var BUKTI_SISI_MAKS = 1280, BUKTI_BYTE_TARGET = 420 * 1024;
function rupiahJS_(n){ return 'Rp' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function terapkanTombolBayar_(){
  var b = document.getElementById('btnBayar'); if(!b) return;
  b.style.display = (currentUser && !currentUser.gratis && currentUser.bayarAktif) ? '' : 'none';
}
function tutupBayar(){ var o = document.getElementById('bayarOverlay'); if(o) o.style.display = 'none'; }
function bukaBayar(dariPerpanjangan, nipManual, hariAwal){
  var nip, token = '';
  if(nipManual){
    nip = nipManual;
    if(currentUser && String(currentUser.nip) === String(nipManual)) token = currentUser.token || '';
  }
  else if(dariPerpanjangan){ nip = document.getElementById('perpanjanganNip').value; }
  else if(currentUser){ nip = currentUser.nip; token = currentUser.token || ''; }
  if(!nip) return;
  bayarKonteks = { nip: nip, token: token, hp: '' }; bayarPilih = 0; bayarData = null; bayarHariAwal = hariAwal;
  resetFotoBukti_();
  var bb = document.getElementById('bayarBtn'); if(bb) bb.style.display = '';
  document.getElementById('bayarOverlay').style.display = 'flex';
  document.getElementById('bayarIsi').style.display = 'none';
  var sub = document.getElementById('bayarSub');
  var hpBox = document.getElementById('bayarHpBox'), hpErr = document.getElementById('bayarHpErr');
  if(hpErr) hpErr.textContent = '';
  // Tanpa login pun cukup NIP (tidak lagi meminta No. HP): langsung tampilkan paket & QRIS.
  if(hpBox) hpBox.style.display = 'none';
  muatInfoBayar_();
}
var bayarHariAwal = 0;
function lanjutBayarHp_(){
  var hi = document.getElementById('bayarHp'), hpErr = document.getElementById('bayarHpErr');
  var hp = (hi && hi.value || '').replace(/[^\d+]/g, '');
  if(hp.replace(/\D/g, '').length < 9){ if(hpErr) hpErr.textContent = 'Isi No. HP dengan benar (minimal 9 angka).'; return; }
  if(!bayarKonteks) return;
  bayarKonteks.hp = hp;
  if(hpErr) hpErr.textContent = '';
  muatInfoBayar_();
}
function muatInfoBayar_(){
  var hariAwal = bayarHariAwal;
  var sub = document.getElementById('bayarSub'); sub.textContent = 'Memuat...';
  var hpBox = document.getElementById('bayarHpBox');
  panggilAPI('infoBayar', bayarKonteks).then(function(r){
    if(r.status !== 'success' && hpBox && hpBox.style.display === 'block'){
      sub.textContent = 'Masukkan No. HP yang kamu daftarkan di e-Suanggi.';
      var he = document.getElementById('bayarHpErr'); if(he) he.textContent = r.message || 'Gagal memuat.';
      return;
    }
    if(hpBox) hpBox.style.display = 'none';
    if(r.status !== 'success'){ sub.textContent = r.message || 'Gagal memuat.'; return; }
    if(!r.aktif){ sub.textContent = 'Traktir Ngopi lewat aplikasi belum dibuka. Hubungi admin lewat bot Telegram.'; return; }
    bayarData = r;
    sub.textContent = 'Terima kasih sudah mau traktir ngopi, ' + (r.nama || '') + '! Hari yang kamu beli ditambahkan di atas sisa akses.';
    var wadah = document.getElementById('bayarPaket'); wadah.innerHTML = '';
    r.paket.forEach(function(p){
      var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'bayar-opsi'; tb.setAttribute('data-hari', p.hari);
      var b1 = document.createElement('b'); b1.textContent = p.hari + ' hari';
      var s1 = document.createElement('span'); s1.textContent = rupiahJS_(p.nominal);
      tb.appendChild(b1); tb.appendChild(s1);
      if(p.hargaNormal){ var s2 = document.createElement('span'); s2.className = 'bayar-hemat'; s2.textContent = 'Hemat ' + rupiahJS_(p.hargaNormal - p.harga) + ' (normal ' + rupiahJS_(p.hargaNormal) + ')'; tb.appendChild(s2); }
      tb.addEventListener('click', function(){ pilihPaketBayar_(p.hari); });
      wadah.appendChild(tb);
    });
    document.getElementById('bayarInfo').textContent = r.info || '';
    if(r.bot) document.getElementById('bayarBotLink').href = r.bot;
    document.getElementById('bayarNominal').innerHTML = 'Pilih paket dulu';
    var st = document.getElementById('bayarStatus'); st.textContent = ''; st.className = 'bayar-status';
    perbaruiTombolKirim_();
    document.getElementById('bayarIsi').style.display = 'block';
    if(hariAwal && r.paket.some(function(p){ return p.hari === hariAwal; })) pilihPaketBayar_(hariAwal);
  }).catch(function(err){ sub.textContent = 'Gagal terhubung ke server: ' + err.message; });
}
function pilihPaketBayar_(hari){
  bayarPilih = hari;
  Array.prototype.forEach.call(document.querySelectorAll('#bayarPaket .bayar-opsi'), function(el){
    el.classList.toggle('pilih', Number(el.getAttribute('data-hari')) === hari);
  });
  var p = bayarData.paket.filter(function(x){ return x.hari === hari; })[0];
  document.getElementById('bayarNominal').innerHTML = 'Traktir tepat <b>' + rupiahJS_(p.nominal) + '</b> (3 angka terakhir = kode unikmu)';
  perbaruiTombolKirim_();
}
/* Tombol kirim aktif hanya bila paket sudah dipilih DAN foto bukti sudah dilampirkan */
function perbaruiTombolKirim_(){
  var btn = document.getElementById('bayarBtn'), syarat = document.getElementById('bayarSyarat');
  var siap = !!(bayarPilih && bayarFotoData);
  if(btn) btn.disabled = !siap;
  if(syarat){
    syarat.style.display = siap ? 'none' : '';
    syarat.textContent = !bayarPilih && !bayarFotoData ? 'Pilih paket dan lampirkan foto bukti dulu, lalu tombol ini aktif.'
      : (!bayarPilih ? 'Pilih paket (7, 30, atau 90 hari) dulu.' : 'Lampirkan foto bukti transfer dulu.');
  }
}
function resetFotoBukti_(){
  bayarFotoData = null;
  var inp = document.getElementById('bayarFoto'); if(inp) inp.value = '';
  var w = document.getElementById('bayarFotoWrap'); if(w) w.style.display = 'none';
  var fb = document.getElementById('bayarFotoBtn'); if(fb) fb.style.display = '';
}
/* Foto dikecilkan di HP user: sisi terpanjang maks 1280 px, JPEG ~<420 KB, supaya cepat terkirim walau sinyal lemah */
function kecilkanFoto_(file, selesai, gagal){
  var url = null;
  try { url = (window.URL || window.webkitURL).createObjectURL(file); } catch(e){ gagal('Foto tidak bisa dibaca.'); return; }
  var img = new Image();
  img.onerror = function(){ try{ URL.revokeObjectURL(url); }catch(e){} gagal('Foto tidak bisa dibuka. Coba pakai tangkapan layar (screenshot) bukti transfer.'); };
  img.onload = function(){
    try{
      var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      if(!w || !h){ gagal('Foto tidak valid.'); return; }
      var skala = Math.min(1, BUKTI_SISI_MAKS / Math.max(w, h));
      var cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * skala)); cv.height = Math.max(1, Math.round(h * skala));
      var cx = cv.getContext('2d'); cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
      var q = 0.82, out = cv.toDataURL('image/jpeg', q);
      while(out.length * 0.75 > BUKTI_BYTE_TARGET && q > 0.4){ q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
      if(out.length * 0.75 > 650 * 1024){ gagal('Foto terlalu besar. Coba tangkapan layar yang lebih kecil.'); return; }
      try{ URL.revokeObjectURL(url); }catch(e){}
      selesai(out);
    } catch(err){ gagal('Foto tidak bisa diproses: ' + err.message); }
  };
  img.src = url;
}
function pilihFotoBukti(input){
  var f = input.files && input.files[0]; var st = document.getElementById('bayarStatus');
  if(!f) return;
  st.className = 'bayar-status'; st.textContent = '';
  if(!/^image\//.test(f.type || '')){ bayarFotoData = null; st.className = 'bayar-status err'; st.textContent = 'Pilih berkas foto (JPG atau PNG).'; perbaruiTombolKirim_(); return; }
  if(f.size > 25 * 1024 * 1024){ bayarFotoData = null; st.className = 'bayar-status err'; st.textContent = 'Foto terlalu besar. Pilih tangkapan layar yang lebih kecil.'; perbaruiTombolKirim_(); return; }
  st.textContent = 'Memproses foto...';
  kecilkanFoto_(f, function(dataUrl){
    bayarFotoData = dataUrl; st.textContent = '';
    document.getElementById('bayarFotoPrev').src = dataUrl;
    document.getElementById('bayarFotoInfo').textContent = 'Foto siap (' + Math.round(dataUrl.length * 0.75 / 1024) + ' KB)';
    document.getElementById('bayarFotoWrap').style.display = 'block';
    document.getElementById('bayarFotoBtn').style.display = 'none';
    perbaruiTombolKirim_();
  }, function(pesan){
    bayarFotoData = null; st.className = 'bayar-status err'; st.textContent = pesan; perbaruiTombolKirim_();
  });
}
function kirimSudahBayar(){
  if(!bayarKonteks || !bayarPilih || !bayarFotoData) return;
  var btn = document.getElementById('bayarBtn'), st = document.getElementById('bayarStatus');
  btn.disabled = true; st.className = 'bayar-status'; st.textContent = 'Mengirim foto bukti...';
  panggilAPI('sudahBayar', { nip: bayarKonteks.nip, token: bayarKonteks.token, hp: bayarKonteks.hp || '', hari: bayarPilih, foto: bayarFotoData }).then(function(r){
    if(r.status === 'success'){
      st.className = 'bayar-status ok'; st.textContent = r.message; btn.style.display = 'none';
      var syarat = document.getElementById('bayarSyarat'); if(syarat) syarat.style.display = 'none';
      var fb = document.getElementById('bayarFotoBtn'); if(fb) fb.style.display = 'none';
      var w = document.getElementById('bayarFotoWrap'); if(w) w.style.display = 'none';
      bayarFotoData = null;
    }
    else { st.className = 'bayar-status err'; st.textContent = r.message || 'Gagal mengirim.'; btn.disabled = false; }
  }).catch(function(err){ st.className = 'bayar-status err'; st.textContent = 'Gagal terhubung ke server: ' + err.message; btn.disabled = false; });
}

/* =================== SIMPAN PDF KE GOOGLE DRIVE PENGGUNA (opsional) ===================
   - Izin hanya `drive.file`: aplikasi hanya melihat folder/file yang DIA buat sendiri.
   - Yang disimpan hanya PDF laporan jadi. Foto/dokumen lain tidak diunggah.
   - Struktur dibuat saat dibutuhkan: SKP <tahun> / <NN Bulan> / RHK <no> - <nama>.
   - Fitur nonaktif otomatis bila GOOGLE_CLIENT_ID kosong. */
var GOOGLE_CLIENT_ID = '818649839809-4p7idl193pplc3tpnv7418oo3m1fjqk4.apps.googleusercontent.com';   // <-- isi dengan OAuth Client ID (lihat PANDUAN-GOOGLE-DRIVE.md). Bukan rahasia.
var DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
var DRIVE_BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
var driveTokenVal_ = null, driveTokenExp_ = 0, driveTokenClient_ = null, driveGisMuat_ = null;

/* Masa uji coba: isi NIP yang boleh melihat opsi Drive. Kosongkan ([]) bila sudah dipublikasikan untuk semua pengguna. */
var DRIVE_HANYA_NIP = ['198210102025211081'];   // sebelum tanggal mulai: hanya NIP ini
var DRIVE_MULAI_SEMUA = Date.parse('2027-01-01T00:00:00+07:00');   // 1 Jan 2027 00:00 WIB
function driveTersedia_(){
  if(!GOOGLE_CLIENT_ID) return false;
  if(!DRIVE_HANYA_NIP.length) return true;
  if(Date.now() >= DRIVE_MULAI_SEMUA) return true;   // mulai 1 Januari 2027 untuk semua pengguna
  return !!(currentUser && DRIVE_HANYA_NIP.indexOf(String(currentUser.nip)) >= 0);
}
function driveDalamAplikasi_(){ return /FBAN|FBAV|Instagram|Line\/|MicroMessenger|WhatsApp|Telegram|; wv\)|\bwv\b/i.test(navigator.userAgent || ''); }
function driveMuatGis_(){
  if(window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
  if(!driveGisMuat_) driveGisMuat_ = __loadScriptOnce('https://accounts.google.com/gsi/client', 9000).catch(function(e){ driveGisMuat_ = null; throw e; });
  return driveGisMuat_;
}
/* Dipanggil langsung dari klik pengguna supaya jendela izin tidak diblokir browser. */
function driveMintaToken_(opsi){
  opsi = opsi || {};
  if(!opsi.pilih && driveTokenVal_ && Date.now() < driveTokenExp_ - 60000) return Promise.resolve(driveTokenVal_);
  var minta = function(){
    return new Promise(function(resolve, reject){
      try{
        if(!driveTokenClient_){
          driveTokenClient_ = google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_CLIENT_ID, scope: DRIVE_SCOPE, callback: function(){} });
        }
        driveTokenClient_.callback = function(r){
          if(r && r.access_token){ driveTokenVal_ = r.access_token; driveTokenExp_ = Date.now() + (Number(r.expires_in) || 3600) * 1000; resolve(driveTokenVal_); }
          else reject(new Error('izin ditolak'));
        };
        driveTokenClient_.error_callback = function(e){ reject(new Error((e && e.type) === 'popup_closed' ? 'jendela izin ditutup' : 'izin gagal')); };
        var hint = opsi.hint !== undefined ? opsi.hint : driveHint_();
        var po = { prompt: opsi.pilih ? 'select_account' : '' };
        if(hint) po.hint = hint;
        driveTokenClient_.requestAccessToken(po);
      }catch(e){ reject(e); }
    });
  };
  // Pustaka sudah dimuat (dimuat lebih awal) -> minta izin SINKRON di dalam klik
  if(window.google && google.accounts && google.accounts.oauth2) return minta();
  return driveMuatGis_().then(minta);
}
function driveApi_(url, opsi){
  opsi = opsi || {}; opsi.headers = Object.assign({ Authorization: 'Bearer ' + driveTokenVal_ }, opsi.headers || {});
  return fetch(url, opsi).then(function(r){
    if(r.status === 401){ driveTokenVal_ = null; throw new Error('izin kedaluwarsa, coba lagi'); }
    if(!r.ok) return r.text().then(function(t){ throw new Error('Drive ' + r.status + (t ? ': ' + t.slice(0, 120) : '')); });
    return r.json();
  });
}
function driveQ_(s){ return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }
function driveBersih_(t){
  return String(t || '').replace(/[\/\\:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').replace(/^[\s.]+|[\s.]+$/g, '');
}
function drivePendek_(t, maks){
  t = driveBersih_(t); if(t.length <= maks) return t;
  var p = t.slice(0, maks), sp = p.lastIndexOf(' ');
  return (sp > maks * 0.6 ? p.slice(0, sp) : p).replace(/[\s.,;:\-–]+$/g, '') + '…';
}
function driveKodeHuruf_(n){      // 0 -> '', 1 -> 'b', 2 -> 'c', ... 26 -> 'aa'
  if(n <= 0) return '';
  var k = n + 1, s = '';
  while(k > 0){ var m = (k - 1) % 26; s = String.fromCharCode(97 + m) + s; k = Math.floor((k - 1) / 26); }
  return ' ' + s;
}
function driveRencanaNama_(){
  sinkronBulanTahun();
  var item = getSelectedRhk(), aksi = getSelectedAksiText();
  var bln = Math.max(0, DRIVE_BULAN.indexOf(state.bulan)), nn = ('0' + (bln + 1)).slice(-2);
  var tahun = String(state.tahun || new Date().getFullYear()).replace(/\D/g, '').slice(0, 4) || String(new Date().getFullYear());
  var rhkNo = item ? item.no : '', rhkNama = item ? drivePendek_(item.rhk, 40) : '';
  var folderRhk = 'RHK ' + rhkNo + (rhkNama ? ' - ' + rhkNama : '');
  var dasar = namaFilePdf().replace(/\.pdf$/i, '');   // nama file Drive = nama file unduhan
  return { folderTahun: 'SKP ' + tahun, folderBulan: nn + ' ' + (DRIVE_BULAN[bln] || ''), folderRhk: folderRhk, dasar: dasar.slice(0, 180) };
}
function driveFolder_(nama, induk){
  var q = "name='" + driveQ_(nama) + "' and mimeType='application/vnd.google-apps.folder' and '" + induk + "' in parents and trashed=false";
  return driveApi_('https://www.googleapis.com/drive/v3/files?fields=files(id)&pageSize=1&q=' + encodeURIComponent(q)).then(function(r){
    if(r.files && r.files.length) return r.files[0].id;
    return driveApi_('https://www.googleapis.com/drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nama, mimeType: 'application/vnd.google-apps.folder', parents: [induk] }) }).then(function(c){ return c.id; });
  });
}
function driveTanyaDuplikat_(nama){
  return new Promise(function(resolve){
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    ov.innerHTML = '<div style="background:#fff;color:#1f2937;max-width:380px;width:100%;border-radius:14px;padding:18px;font:14px/1.5 system-ui,sans-serif;">' +
      '<b style="font-size:16px;">Laporan ini sudah pernah disimpan</b><p style="margin:8px 0 14px;"></p>' +
      '<button type="button" data-p="baru" style="width:100%;padding:11px;border:0;border-radius:10px;background:#fcd34d !important;color:#1f2937 !important;font:700 15px system-ui,sans-serif;margin-bottom:8px;cursor:pointer;text-shadow:none;">Simpan sebagai baru</button>' +
      '<button type="button" data-p="ganti" style="width:100%;padding:11px;border:1.5px solid #6b7280;border-radius:10px;background:#fff !important;color:#1f2937 !important;font:600 15px system-ui,sans-serif;margin-bottom:8px;cursor:pointer;text-shadow:none;">Ganti yang lama</button>' +
      '<button type="button" data-p="batal" style="width:100%;padding:9px;border:0;background:transparent !important;color:#4b5563 !important;font:500 14px system-ui,sans-serif;cursor:pointer;">Lewati simpan ke Drive</button></div>';
    ov.querySelector('p').textContent = nama + '. “Ganti yang lama” memperbarui file itu (versi sebelumnya tetap ada di riwayat versi Google Drive).';
    ov.addEventListener('click', function(e){ var p = e.target && e.target.getAttribute && e.target.getAttribute('data-p'); if(p){ ov.remove(); resolve(p); } });
    document.body.appendChild(ov);
  });
}
function driveUnggahXhr_(url, metode, header, body){
  return new Promise(function(resolve, reject){
    var x = new XMLHttpRequest();
    x.open(metode, url);
    x.setRequestHeader('Authorization', 'Bearer ' + driveTokenVal_);
    Object.keys(header || {}).forEach(function(k){ x.setRequestHeader(k, header[k]); });
    x.upload.onprogress = function(e){ if(e.lengthComputable){ try{ gerbangPersen_(76 + 23 * (e.loaded / e.total)); }catch(eG){} } };
    x.onload = function(){
      if(x.status === 401){ driveTokenVal_ = null; reject(new Error('izin kedaluwarsa, coba lagi')); return; }
      if(x.status < 200 || x.status >= 300){ reject(new Error('Drive ' + x.status + (x.responseText ? ': ' + x.responseText.slice(0, 120) : ''))); return; }
      try{ resolve(JSON.parse(x.responseText)); }catch(e){ reject(new Error('jawaban Drive tidak terbaca')); }
    };
    x.onerror = function(){ reject(new Error('koneksi terputus')); };
    x.send(body);
  });
}
/* Siapkan (cari/buat) folder SKP > Bulan > RHK dan kembalikan ID-nya. */
function driveSiapkanFolder_(rencana){
  var idTahun, idBulan;
  return driveFolder_(rencana.folderTahun, 'root').then(function(id){ idTahun = id; return driveFolder_(rencana.folderBulan, idTahun); })
  .then(function(id){ idBulan = id; return driveFolder_(rencana.folderRhk, idBulan); })
  .then(function(id){ return { idTahun: idTahun, idBulan: idBulan, idRhk: id }; });
}
function driveSimpan_(blob, rencana, pra){
  var idTahun, idBulan, idRhk;
  try{ gerbangTahap_(3, 55, 74); }catch(eG){}
  var awal = pra ? Promise.resolve(pra.idRhk).then(function(id){ idTahun = pra.idTahun; idBulan = pra.idBulan; return id; })
    : driveFolder_(rencana.folderTahun, 'root').then(function(id){ idTahun = id; try{ gerbangPersen_(62); }catch(eG){} return driveFolder_(rencana.folderBulan, idTahun); })
      .then(function(id){ idBulan = id; try{ gerbangPersen_(68); }catch(eG){} return driveFolder_(rencana.folderRhk, idBulan); });
  return awal
  .then(function(id){
    idRhk = id; try{ gerbangPersen_(74); }catch(eG){}
    var q = "'" + idRhk + "' in parents and trashed=false and mimeType='application/pdf'";
    return driveApi_('https://www.googleapis.com/drive/v3/files?fields=files(id,name)&pageSize=200&q=' + encodeURIComponent(q));
  }).then(function(r){
    var ada = {}; (r.files || []).forEach(function(f){ ada[f.name] = f.id; });
    var asli = rencana.dasar + '.pdf';
    var jalur = rencana.folderTahun + ' / ' + rencana.folderBulan + ' / ' + rencana.folderRhk;
    var unggah = function(nama, idLama){
      try{ gerbangTahap_(4, 76, 99); }catch(eG){}
      if(idLama){
        return driveUnggahXhr_('https://www.googleapis.com/upload/drive/v3/files/' + idLama + '?uploadType=media&fields=id,name,webViewLink', 'PATCH', { 'Content-Type': 'application/pdf' }, blob)
          .then(function(f){ return { nama: nama, jalur: jalur, link: f.webViewLink, diganti: true, idRhk: idRhk, idTahun: idTahun }; });
      }
      var batas = 'sg' + Date.now().toString(36);
      var meta = JSON.stringify({ name: nama, parents: [idRhk], mimeType: 'application/pdf' });
      var body = new Blob(['--' + batas + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + batas + '\r\nContent-Type: application/pdf\r\n\r\n', blob, '\r\n--' + batas + '--'], { type: 'multipart/related; boundary=' + batas });
      return driveUnggahXhr_('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', 'POST', { 'Content-Type': 'multipart/related; boundary=' + batas }, body)
        .then(function(f){ return { nama: nama, jalur: jalur, link: f.webViewLink, diganti: false, idRhk: idRhk, idTahun: idTahun }; });
    };
    if(!ada[asli]) return unggah(asli, null);
    return driveTanyaDuplikat_(asli).then(function(p){
      if(p === 'batal') return null;
      if(p === 'ganti') return unggah(asli, ada[asli]);
      var n = 1; while(ada[rencana.dasar + driveKodeHuruf_(n) + '.pdf']) n++;
      return unggah(rencana.dasar + driveKodeHuruf_(n) + '.pdf', null);
    });
  });
}


/* ===== Akun kerja Drive: dikunci ke email profil ===== */
var DRIVE_BUKAN_GOOGLE = /@(yahoo|ymail|rocketmail|outlook|hotmail|live|msn|icloud|me|mac|proton|protonmail|aol)\./i;
var driveAkunToken_ = '', driveAkunGoogle_ = '';
function driveNormEmail_(e){
  e = String(e || '').trim().toLowerCase(); var m = /^([^@]+)@(.+)$/.exec(e); if(!m) return e;
  var u = m[1], d = m[2]; if(d === 'googlemail.com') d = 'gmail.com';
  if(d === 'gmail.com') u = u.split('+')[0].replace(/\./g, '');
  return u + '@' + d;
}
function driveAkunKerja_(){ var e = String((currentUser && currentUser.email) || '').trim(); return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(e) ? e : ''; }
function driveHint_(){ var e = driveAkunKerja_(); return e && !DRIVE_BUKAN_GOOGLE.test(e) ? e : ''; }
function driveEmailBerubah_(){ driveTokenVal_ = null; driveTokenExp_ = 0; driveAkunToken_ = ''; try{ driveTombolHeader_(); var em = document.getElementById('tgBannerEmail'); if(em && currentUser && currentUser.email) em.value = currentUser.email; }catch(e){} }
function driveSimpanEmailKerja_(email){
  return panggilAPI('simpanKontak', { nip: currentUser.nip, token: currentUser.token, email: email }).then(function(r){
    if(!r || r.status !== 'success') throw new Error((r && r.message) || 'gagal menyimpan email');
    currentUser.email = email; driveEmailBerubah_();
  });
}
/* Periksa akun Google yang sedang masuk = akun kerja. Kosong -> tawarkan jadikan akun kerja; berbeda -> beri pilihan. */
function driveAkunPastikan_(dalam){
  if(driveAkunToken_ && driveAkunToken_ === driveTokenVal_) return Promise.resolve(true);
  return driveApi_('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)').then(function(r){ return String((r && r.user && r.user.emailAddress) || '').trim(); }, function(){ return ''; })
  .then(function(g){
    driveAkunGoogle_ = g;
    if(!g){ driveAkunToken_ = driveTokenVal_; return true; }          // alamat tak terbaca: jangan menghalangi
    var kerja = driveAkunKerja_();
    if(kerja && driveNormEmail_(kerja) === driveNormEmail_(g)){ driveAkunToken_ = driveTokenVal_; try{ driveTombolHeader_(); }catch(e){} return true; }
    return driveDialogAkun_(g, kerja).then(function(p){
      if(p === 'jadikan') return driveSimpanEmailKerja_(g).then(function(){ driveAkunToken_ = driveTokenVal_; kopKabar_('Akun kerja Drive: ' + g + ' ✔', false); return true; }, function(er){ kopKabar_('Gagal menyimpan email kerja: ' + String(er.message || er).slice(0, 80), true); return false; });
      if(p === 'pakai' && !dalam){
        driveTokenVal_ = null; driveAkunToken_ = '';
        return driveMintaToken_({ pilih: true, hint: driveHint_() }).then(function(){ return driveAkunPastikan_(true); }, function(){ return false; });
      }
      return false;
    });
  });
}
function driveDialogAkun_(g, kerja){
  return new Promise(function(resolve){
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    var judul = kerja ? 'Akun Google berbeda dari akun kerja' : 'Jadikan akun ini akun kerja?';
    ov.innerHTML = '<div class="drive-dlg" style="background:#fff;color:#1f2937;max-width:400px;width:100%;border-radius:14px;padding:18px;font:14px/1.55 system-ui,sans-serif;">' +
      '<b style="font-size:16px;"></b><p data-i style="margin:10px 0 12px;"></p>' +
      '<button type="button" data-p="jadikan" style="width:100%;padding:11px;border:0;border-radius:10px;background:#fcd34d !important;color:#1f2937 !important;text-shadow:none;font-weight:700;margin-bottom:8px;cursor:pointer;"></button>' +
      (kerja ? '<button type="button" data-p="pakai" style="width:100%;padding:11px;border:1.5px solid #9ca3af;border-radius:10px;background:#fff !important;color:#1f2937 !important;text-shadow:none;font-weight:600;margin-bottom:8px;cursor:pointer;"></button>' : '') +
      '<button type="button" data-p="batal" style="width:100%;padding:9px;border:0;background:transparent;color:#6b7280;cursor:pointer;">Batal (PDF tetap diunduh)</button></div>';
    ov.querySelector('b').textContent = judul;
    ov.querySelector('[data-i]').textContent = kerja
      ? 'Kamu masuk Google sebagai ' + g + ', sedangkan akun kerjamu ' + kerja + '. Agar file tidak tercecer, pilih salah satu. Menjadikan akun ini sebagai akun kerja juga mengganti email profilmu (tujuan token dan notifikasi cadangan).'
      : 'Kamu masuk Google sebagai ' + g + '. Jadikan akun ini tempat semua laporanmu disimpan? Email ini juga menjadi email profilmu (tujuan token dan notifikasi cadangan).';
    ov.querySelector('[data-p=jadikan]').textContent = 'Jadikan ' + g + ' akun kerja';
    var bp = ov.querySelector('[data-p=pakai]'); if(bp) bp.textContent = 'Tetap pakai ' + kerja;
    ov.addEventListener('click', function(e){ var p = e.target && e.target.getAttribute && e.target.getAttribute('data-p'); if(p){ ov.remove(); resolve(p); } });
    document.body.appendChild(ov);
  });
}
/* Pengaturan akun kerja (dibuka dari tulisan kecil di bawah tombol Folder Drive) */
function driveDialogAkunKerja_(){
  var ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
  ov.innerHTML = '<div class="drive-dlg" style="background:#fff;color:#1f2937;max-width:400px;width:100%;border-radius:14px;padding:18px;font:14px/1.55 system-ui,sans-serif;max-height:90vh;overflow:auto;">' +
    '<b style="font-size:16px;">👤 Akun kerja Google Drive</b>' +
    '<p style="margin:10px 0 8px;">Semua laporanmu disimpan ke akun Google ini. Cukup diisi sekali; kamu juga bisa mengubahnya lewat bot Telegram dengan perintah <b>/email</b>.</p>' +
    '<input type="email" data-em placeholder="nama@gmail.com" autocomplete="email" style="width:100%;box-sizing:border-box;padding:10px;border:1.5px solid #9ca3af;border-radius:10px;font-size:14px;margin-bottom:8px;">' +
    '<div data-pesan style="display:none;margin:0 0 8px;padding:8px 10px;border-radius:8px;background:#fef3c7;color:#92400e;font-size:13px;"></div>' +
    '<button type="button" data-p="simpan" style="width:100%;padding:11px;border:0;border-radius:10px;background:#fcd34d !important;color:#1f2937 !important;text-shadow:none;font-weight:700;margin-bottom:8px;cursor:pointer;">Simpan email kerja</button>' +
    '<button type="button" data-p="pilih" style="width:100%;padding:11px;border:1.5px solid #9ca3af;border-radius:10px;background:#fff !important;color:#1f2937 !important;text-shadow:none;font-weight:600;margin-bottom:8px;cursor:pointer;">Pilih akun Google lain…</button>' +
    '<p style="margin:4px 0 10px;font-size:12px;color:#6b7280;">Folder di akun lama tidak dihapus dan tidak dipindah; pindahkan sendiri di Drive bila perlu. Email ini juga tujuan token dan notifikasi cadangan.</p>' +
    '<button type="button" data-p="tutup" style="width:100%;padding:9px;border:0;background:transparent;color:#6b7280;cursor:pointer;">Tutup</button></div>';
  var inp = ov.querySelector('[data-em]'), pesan = ov.querySelector('[data-pesan]');
  inp.value = driveAkunKerja_();
  var info = function(t, ok){ pesan.textContent = t; pesan.style.display = 'block'; pesan.style.background = ok ? '#d1fae5' : '#fef3c7'; pesan.style.color = ok ? '#065f46' : '#92400e'; };
  ov.addEventListener('click', function(e){
    var p = e.target && e.target.getAttribute && e.target.getAttribute('data-p');
    if(e.target === ov || p === 'tutup'){ ov.remove(); return; }
    if(p === 'simpan'){
      var em = (inp.value || '').trim();
      if(!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(em)){ info('Format email belum benar.'); return; }
      driveSimpanEmailKerja_(em).then(function(){ info('Tersimpan. Akun kerja: ' + em, true); }, function(er){ info('Belum berhasil: ' + String(er.message || er).slice(0, 90)); });
    }
    if(p === 'pilih'){
      if(driveDalamAplikasi_()){ info('Buka aplikasi lewat Chrome, Edge, atau Safari dulu ya.'); return; }
      driveMintaToken_({ pilih: true, hint: '' })
        .then(function(){ return driveApi_('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)'); })
        .then(function(r){
          var g = String((r && r.user && r.user.emailAddress) || '').trim(); if(!g) throw new Error('alamat akun tidak terbaca');
          return driveSimpanEmailKerja_(g).then(function(){ driveAkunToken_ = driveTokenVal_; inp.value = g; info('Akun kerja diganti ke ' + g + ' ✔', true); });
        }).catch(function(er){ info('Belum berhasil: ' + String((er && er.message) || 'kendala').slice(0, 90)); });
    }
  });
  document.body.appendChild(ov);
  if(!driveDalamAplikasi_()) driveMuatGis_().catch(function(){});
}



/* =================== KABAR FITUR BARU: GOOGLE DRIVE (sekali per pengguna) =================== */
function fiturBaruDrive_(coba){
  try{
    if(!currentUser || !driveTersedia_()) return;
    var kunci = 'suanggi_kabar_drive_v1_' + String(currentUser.nip);
    if(SafeStorage.get(kunci)) return;
    var wil = document.getElementById('wilayahOverlay');
    if((wil && wil.style.display === 'flex') || document.getElementById('gbOverlay') || document.querySelector('.pr-pop.pr-on')){
      if((coba || 0) < 6) setTimeout(function(){ fiturBaruDrive_((coba || 0) + 1); }, 5000);
      return;
    }
    var ov = document.createElement('div');
    ov.className = 'fb-pop';
    ov.innerHTML = '<div class="fb-kartu"><div class="fb-bdg">BARU</div><h2>☁️ Simpan laporan langsung ke Google Drive</h2>' +
      '<p class="fb-sub">Laporan PDF-mu bisa otomatis tersusun rapi di Drive, dan progresnya bisa dipantau.</p>' +
      '<ol class="fb-l"><li><b>Hubungkan sekali.</b> Klik <b>📁 Folder Drive</b> di bagian atas, pilih akun Google kerjamu, lalu <b>Izinkan</b>.</li>' +
      '<li><b>Simpan.</b> Di Pratinjau klik <b>☁️ Simpan ke Google Drive</b>. Folder <i>SKP › Bulan › RHK</i> dibuat otomatis.</li>' +
      '<li><b>Pantau &amp; bagikan.</b> Klik <b>📊 Progres Laporan</b> untuk melihat target tiap bulan dan <b>Copy link RHK</b> untuk dikirim.</li></ol>' +
      '<div class="fb-cat">Buka lewat Chrome, Edge, atau Safari (bukan dari dalam WhatsApp/Telegram). Tombol <b>⬇️ Unduh PDF</b> tetap ada seperti biasa. Email kerja bisa diganti lewat Telegram: <b>/email</b>.</div>' +
      '<button type="button" class="fb-ok" data-fb="ya">Hubungkan sekarang</button><button type="button" class="fb-nanti" data-fb="nanti">Nanti saja</button></div>';
    ov.addEventListener('click', function(e){
      var f = e.target && e.target.getAttribute && e.target.getAttribute('data-fb');
      if(!f && e.target !== ov) return;
      try{ SafeStorage.set(kunci, '1'); }catch(er){}
      ov.remove();
      if(f === 'ya'){ var bt = document.getElementById('btnDriveFolder'); if(bt) bt.click(); }
    });
    document.body.appendChild(ov);
  }catch(e){}
}


/* =================== TIPS: PALING MAKSIMAL DI LAPTOP (sekali, hanya layar kecil) =================== */
function tipLaptop_(coba){
  try{
    if(!currentUser) return;
    var kecil = (window.innerWidth || 1000) < 820 || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
    if(!kecil || SafeStorage.get('suanggi_tip_laptop_v1')) return;
    if(document.querySelector('.fb-pop') || document.querySelector('.pr-pop.pr-on') || document.getElementById('gbOverlay') || (document.getElementById('wilayahOverlay') && document.getElementById('wilayahOverlay').style.display === 'flex')){
      if((coba || 0) < 8) setTimeout(function(){ tipLaptop_((coba || 0) + 1); }, 5000);
      return;
    }
    var el = document.createElement('div'); el.className = 'tl-tip';
    el.innerHTML = '<div class="tl-i">💻</div><div class="tl-t"><b>Tips:</b> tampilan paling maksimal dan nyaman dibuka lewat <b>laptop/PC</b> (pratinjau PDF lebih lega, isi laporan lebih cepat). Lewat HP tetap bisa dipakai kok 👍</div><button type="button">Mengerti</button>';
    el.querySelector('button').addEventListener('click', function(){ try{ SafeStorage.set('suanggi_tip_laptop_v1', '1'); }catch(e){} el.remove(); });
    document.body.appendChild(el);
  }catch(e){}
}

/* =================== PROGRES LAPORAN DI DRIVE =================== */
var PROGRES_TARGET = { 1: 1, 2: 15, 3: 2, 4: 2, 5: 3, 6: 1, 7: 1, 8: 2, 9: 1 };   // target laporan per RHK tiap bulan
var prog_ = { data: [], tahun: 0, buka: {}, el: null, fol: {} };
function progresEsc_(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(m){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
function progresDaftarRhk_(){
  var l = (typeof JABATAN_DATA !== 'undefined' && state && JABATAN_DATA[state.jabatan]) || [];
  var n = l.map(function(r){ return r.no; }).filter(function(x){ return PROGRES_TARGET[x]; });
  return n.length ? n : [1, 2, 3, 4, 5, 6, 7, 8, 9];
}
function progresLinkFolder_(id){ return 'https://drive.google.com/drive/folders/' + id + '?usp=sharing'; }
function progresLink_(id){ return 'https://drive.google.com/file/d/' + id + '/view?usp=sharing'; }
function progresHalaman_(q, kolom){
  var hasil = [];
  function ambil(tok){
    var u = 'https://www.googleapis.com/drive/v3/files?pageSize=1000&fields=' + encodeURIComponent('nextPageToken,files(' + kolom + ')') + '&q=' + encodeURIComponent(q) + (tok ? '&pageToken=' + encodeURIComponent(tok) : '');
    return driveApi_(u).then(function(r){ hasil = hasil.concat(r.files || []); return r.nextPageToken ? ambil(r.nextPageToken) : hasil; });
  }
  return ambil('');
}
/* Membaca semua folder & PDF buatan aplikasi ini (izin drive.file hanya memperlihatkan file buatan aplikasi), lalu memetakan SKP > bulan > RHK. */
function progresMuat_(){
  return Promise.all([
    progresHalaman_("mimeType='application/vnd.google-apps.folder' and trashed=false", 'id,name,parents,shared'),
    progresHalaman_("mimeType='application/pdf' and trashed=false", 'id,name,parents,createdTime,shared')
  ]).then(function(h){
    var fol = {}; h[0].forEach(function(f){ fol[f.id] = f; });
    var out = [], fm = {};
    h[0].forEach(function(f){
      var mr = /^RHK (\d+)/.exec(f.name), mb = /^(\d{2}) /.exec(f.name), mt = /^SKP (\d{4})$/.exec(f.name);
      var par = fol[(f.parents || [])[0]];
      if(mr && par){ var b2 = /^(\d{2}) /.exec(par.name), t2 = fol[(par.parents || [])[0]], m2 = t2 && /^SKP (\d{4})$/.exec(t2.name); if(b2 && m2) fm[m2[1] + '-' + ((+b2[1]) - 1) + '-' + mr[1]] = { id: f.id, pub: !!f.shared }; }
      else if(mb && par){ var m3 = /^SKP (\d{4})$/.exec(par.name); if(m3) fm[m3[1] + '-' + ((+mb[1]) - 1)] = { id: f.id, pub: !!f.shared }; }
    });
    prog_.fol = fm;
    h[1].forEach(function(p){
      var rhk = fol[(p.parents || [])[0]]; if(!rhk) return;
      var mr = /^RHK (\d+)/.exec(rhk.name); if(!mr) return;
      var bul = fol[(rhk.parents || [])[0]]; if(!bul) return;
      var mb = /^(\d{2}) /.exec(bul.name); if(!mb) return;
      var th = fol[(bul.parents || [])[0]]; if(!th) return;
      var mt = /^SKP (\d{4})$/.exec(th.name); if(!mt) return;
      out.push({ id: p.id, nama: p.name, tahun: +mt[1], bulan: (+mb[1]) - 1, rhk: +mr[1], tgl: p.createdTime || '', pub: !!p.shared });
    });
    out.sort(function(a, b){ return a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : 0; });
    return out;
  });
}
function progresKlik_(){
  if(!driveTersedia_()) return;
  if(driveDalamAplikasi_()){ kopKabar_('Buka aplikasi lewat Chrome, Edge, atau Safari dulu (bukan dari dalam WhatsApp/Telegram).', true); return; }
  var tokenP = driveMintaToken_(); tokenP.catch(function(){});     // izin diminta langsung dari klik
  gerbangBuka_('progres'); gerbangTahap_(0, 0, 25);
  tokenP.then(function(){ gerbangTahap_(1, 25, 40); return driveAkunPastikan_(); })
  .then(function(ok){ if(!ok) throw new Error('akun Google belum sesuai akun kerja'); gerbangTahap_(2, 40, 96); return progresMuat_(); })
  .then(function(d){ prog_.data = d; if(!prog_.tahun) prog_.tahun = new Date().getFullYear(); gerbangTutup_(); progresBuka_(); })
  .catch(function(er){
    var m = String((er && er.message) || 'kendala');
    if(/popup|access_denied|izin|ditolak|closed|blocked/i.test(m)) m = 'Izin Google belum diberikan. Pastikan jendela izin tidak diblokir, lalu coba lagi.';
    gerbangGagal_(m.slice(0, 140), progresKlik_);
  });
}
function progresMuatUlang_(){
  var tokenP = driveMintaToken_(); tokenP.catch(function(){});
  var tb = prog_.el && prog_.el.querySelector('[data-pa=ulang]'); if(tb){ tb.disabled = true; tb.textContent = 'Memuat…'; }
  tokenP.then(function(){ return progresMuat_(); }).then(function(d){ prog_.data = d; progresGambar_(); kopKabar_('Progres diperbarui ✔', false); })
  .catch(function(er){ if(tb){ tb.disabled = false; tb.textContent = '🔄 Muat ulang'; } kopKabar_('Gagal memuat ulang: ' + String((er && er.message) || '').slice(0, 80), true); });
}
function progresBuka_(){
  if(!prog_.el){
    var el = document.createElement('div'); el.className = 'pr-pop';
    el.innerHTML = '<div class="pr-kartu"><div class="pr-kh"><h2>📊 Progres Laporan di Drive</h2><div class="pr-thn"><button type="button" data-pa="mundur">◀</button><b data-pt></b><button type="button" data-pa="maju">▶</button></div><button type="button" class="pr-ul" data-pa="ulang">🔄 Muat ulang</button><button type="button" class="pr-x" data-pa="tutup" aria-label="Tutup">✕</button></div><div class="pr-kb"></div><div class="pr-cat"></div></div>';
    document.body.appendChild(el); prog_.el = el;
    el.addEventListener('click', progresKlikIsi_);
  }
  prog_.el.classList.add('pr-on'); document.body.classList.add('pr-terbuka'); progresGambar_();
}
function progresTutup_(){ if(prog_.el) prog_.el.classList.remove('pr-on'); document.body.classList.remove('pr-terbuka'); }
function progresGambar_(){
  var el = prog_.el; if(!el) return;
  var th = prog_.tahun, nos = progresDaftarRhk_(), now = new Date(), nY = now.getFullYear(), nM = now.getMonth();
  var F = prog_.data.filter(function(f){ return f.tahun === th; });
  var tot = nos.reduce(function(a, r){ return a + PROGRES_TARGET[r]; }, 0);
  var batas = th < nY ? 11 : th > nY ? -1 : nM, wj = (batas + 1) * tot, ada = 0, lengkap = 0;
  var hit = function(m, r){ return F.filter(function(f){ return f.bulan === m && f.rhk === r; }); };
  for(var m = 0; m <= batas; m++){ var t = 0; nos.forEach(function(r){ t += Math.min(PROGRES_TARGET[r], hit(m, r).length); }); ada += t; if(t === tot) lengkap++; }
  var pr = wj ? Math.round(ada / wj * 100) : 0, kur = Math.max(0, wj - ada);
  var h = '<div class="pr-ring"><div class="pr-sm"><small>Laporan sesuai target</small><b>' + ada + ' <span>/ ' + wj + '</span></b></div><div class="pr-sm"><small>Bulan lengkap</small><b>' + lengkap + ' <span>/ ' + (batas + 1) + '</span></b></div><div class="pr-sm"><small>Masih kurang</small><b>' + kur + ' <span>laporan</span></b></div></div>';
  h += '<div class="pr-bar"><div style="width:' + pr + '%"></div></div><div class="pr-bar2">' + pr + '% target terpenuhi sampai bulan ini</div>';
  if(!F.length) h += '<div class="pr-kosong">' + (th > nY ? 'Belum ada laporan untuk tahun ' + th + '. Folder dibuat otomatis saat laporan pertama disimpan.' : 'Belum ada laporan tersimpan untuk tahun ' + th + '.') + '</div>';
  for(var mm = 0; mm < 12; mm++){
    var lewat = (th < nY || (th === nY && mm <= nM)), kini = (th === nY && mm === nM), fm = F.filter(function(f){ return f.bulan === mm; });
    var jum = 0, cp = '';
    nos.forEach(function(r){ var n = hit(mm, r).length; jum += Math.min(PROGRES_TARGET[r], n); cp += '<i class="' + (n >= PROGRES_TARGET[r] ? 'f' : n > 0 ? 'p' : '') + '" title="RHK ' + r + ': ' + n + ' dari ' + PROGRES_TARGET[r] + '"><small>RHK ' + r + '</small><b>' + n + '/' + PROGRES_TARGET[r] + '</b></i>'; });
    var st = !lewat ? '<span class="pr-st blm">—</span>' : jum === tot ? '<span class="pr-st ok">✓ Lengkap ' + jum + '/' + tot + '</span>' : jum > 0 ? '<span class="pr-st sb">Sebagian ' + jum + '/' + tot + '</span>' : '<span class="pr-st ' + (kini ? 'kini' : 'blm') + '">' + (kini ? 'Bulan ini · ' : '') + 'Belum 0/' + tot + '</span>';
    var kb = th + '-' + mm;
    h += '<div class="pr-bln' + (prog_.buka[kb] ? ' pr-buka' : '') + '" data-k="' + kb + '"><div class="pr-bh"><span class="pr-nm">' + DRIVE_BULAN[mm] + '</span>' + st + (lewat ? '<span class="pr-cp" style="--k:' + nos.length + '">' + cp + '</span>' : '') + '</div><div class="pr-bd">';
    if(!lewat) h += '<div class="pr-kosong">Bulan ini belum tiba.</div>';
    else {
      nos.forEach(function(r){
        var fr = hit(mm, r), n = fr.length, cc = n >= PROGRES_TARGET[r] ? 'f' : n > 0 ? 'p' : 'k', kr = kb + '-' + r;
        h += '<div class="pr-rh' + (prog_.buka[kr] ? ' pr-buka' : '') + '" data-k="' + kr + '"><div class="pr-rt"><b>RHK ' + r + '</b><span class="pr-c ' + cc + '">' + n + ' / ' + PROGRES_TARGET[r] + '</span>' + (n < PROGRES_TARGET[r] ? '<span class="pr-kur">kurang ' + (PROGRES_TARGET[r] - n) + ' laporan</span>' : '<span class="pr-kur pr-hj">✓ terpenuhi</span>') + (prog_.fol[th + '-' + mm + '-' + r] ? '<button type="button" class="pr-sa" data-pa="semuarhk" data-m="' + mm + '" data-r="' + r + '">🔗 Copy link RHK</button>' + (prog_.fol[th + '-' + mm + '-' + r].pub ? '<button type="button" class="pr-sa pr-kn" data-pa="kuncirhk" data-m="' + mm + '" data-r="' + r + '">Kunci</button>' : '') : '') + '</div><div class="pr-rb">';
        fr.forEach(function(f){
          var d = f.tgl ? new Date(f.tgl) : null;
          h += '<div class="pr-fl"><div class="pr-ket"><b>' + progresEsc_(f.nama) + '</b><span>' + (d ? 'Disimpan ' + d.getDate() + ' ' + DRIVE_BULAN[d.getMonth()] + ' ' + d.getFullYear() : '') + '<span class="pr-lbl ' + (f.pub ? 'pub' : 'pri') + '">' + (f.pub ? '🔓 Siapa saja dengan link' : '🔒 Pribadi') + '</span></span></div><div class="pr-ab"><button type="button" data-pa="bukafile" data-i="' + progresEsc_(f.id) + '">Buka</button><button type="button" class="k" data-pa="salin" data-i="' + progresEsc_(f.id) + '">🔗 Salin link</button>' + (f.pub ? '<button type="button" data-pa="kunci" data-i="' + progresEsc_(f.id) + '">Kunci</button>' : '') + '</div></div>';
        });
        if(!n) h += '<div class="pr-kosong">Belum ada laporan untuk RHK ini.</div>';
        h += '</div></div>';
      });
      if(prog_.fol[th + '-' + mm]) h += '<div class="pr-semua"><button type="button" data-pa="semuabln" data-m="' + mm + '">🔗 Copy link folder bulan ini</button>' + (prog_.fol[th + '-' + mm] && prog_.fol[th + '-' + mm].pub ? ' <button type="button" data-pa="kuncibln" data-m="' + mm + '">Kunci</button>' : '') + '</div>';
    }
    h += '</div></div>';
  }
  el.querySelector('.pr-kb').innerHTML = h;
  el.querySelector('[data-pt]').textContent = th;
  var tbl = el.querySelector('[data-pa=ulang]'); tbl.disabled = false; tbl.textContent = '🔄 Muat ulang';
  el.querySelector('.pr-cat').textContent = 'Target tiap bulan: ' + nos.map(function(r){ return 'RHK' + r + '=' + PROGRES_TARGET[r]; }).join(' · ') + ' (total ' + tot + '). Hanya laporan yang disimpan lewat aplikasi ini yang dihitung.';
}
function progresCari_(id){ return prog_.data.filter(function(f){ return f.id === id; })[0]; }
function progresDaftar_(m, r){ return prog_.data.filter(function(f){ return f.tahun === prog_.tahun && f.bulan === m && (r == null || f.rhk === r); }); }
function progresKonfirmasi_(jumlah){
  return new Promise(function(resolve){
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    ov.innerHTML = '<div class="drive-dlg" style="background:#fff;color:#1f2937;max-width:400px;width:100%;border-radius:14px;padding:18px;font:14px/1.55 system-ui,sans-serif;"><b style="font-size:16px;">Buat link bisa dibuka siapa saja?</b>' +
      '<p style="margin:8px 0 0;" data-i></p><div style="background:#fef3c7;color:#92400e;border-radius:8px;padding:8px 10px;margin:10px 0;font-size:13px;">Laporan mungkin memuat data warga. Jangan bagikan link kepada pihak yang tidak berhak. Kamu bisa menguncinya kembali kapan saja lewat tombol Kunci.</div>' +
      '<button type="button" data-p="y" style="width:100%;padding:11px;border:0;border-radius:10px;background:#fcd34d !important;color:#1f2937 !important;text-shadow:none;font-weight:700;margin-bottom:8px;cursor:pointer;">Ya, buat link terbuka</button><button type="button" data-p="n" style="width:100%;padding:9px;border:0;background:transparent;color:#6b7280;cursor:pointer;">Batal</button></div>';
    ov.querySelector('[data-i]').textContent = 'Folder/file ini akan diatur menjadi "siapa saja yang memiliki link dapat melihat" (isi folder ikut terbuka).';
    ov.addEventListener('click', function(e){ var p = e.target && e.target.getAttribute && e.target.getAttribute('data-p'); if(p || e.target === ov){ ov.remove(); resolve(p === 'y'); } });
    document.body.appendChild(ov);
  });
}
function progresBagikan_(list){
  var pri = list.filter(function(f){ return !f.pub; });
  if(!pri.length) return Promise.resolve(true);
  return progresKonfirmasi_(pri.length).then(function(y){
    if(!y) return false;
    kopKabar_('Mengatur akses link…', false);
    var i = 0;
    function jalan(){
      var grup = pri.slice(i, i + 4); i += 4; if(!grup.length) return Promise.resolve(true);
      return Promise.all(grup.map(function(f){
        return driveApi_('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '/permissions?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'reader', type: 'anyone' }) }).then(function(){ f.pub = true; });
      })).then(jalan);
    }
    return jalan().catch(function(er){
      var m = String((er && er.message) || '');
      kopKabar_(/403|forbidden|sharing|cannotShare/i.test(m) ? 'Akun Google-mu melarang berbagi link ke luar (kebijakan organisasi). Hubungi admin akunmu.' : 'Gagal mengatur akses link: ' + m.slice(0, 80), true);
      return false;
    });
  });
}
function progresKunci_(f){
  return driveApi_('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '/permissions?fields=permissions(id,type)').then(function(r){
    var hapus = (r.permissions || []).filter(function(p){ return p.type === 'anyone'; });
    return Promise.all(hapus.map(function(p){
      return fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '/permissions/' + encodeURIComponent(p.id), { method: 'DELETE', headers: { Authorization: 'Bearer ' + driveTokenVal_ } })
        .then(function(x){ if(!x.ok && x.status !== 404) throw new Error('Drive ' + x.status); });
    }));
  }).then(function(){ f.pub = false; });
}
function progresSalin_(teks, jumlah){
  var ok = function(){ kopKabar_('Link disalin' + ' ✔ (dapat dibuka siapa saja)', false); };
  var ulang = function(){
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    ov.innerHTML = '<div class="drive-dlg" style="background:#fff;color:#1f2937;max-width:420px;width:100%;border-radius:14px;padding:18px;font:14px/1.55 system-ui,sans-serif;"><b style="font-size:16px;">Salin link</b><p style="margin:6px 0 8px;">Browser tidak mengizinkan salin otomatis. Tekan lama / blok teks di bawah lalu salin.</p><textarea readonly style="width:100%;height:140px;box-sizing:border-box;border:1.5px solid #9ca3af;border-radius:10px;padding:8px;font-size:12.5px;"></textarea><button type="button" style="width:100%;padding:10px;border:0;border-radius:10px;background:#fcd34d;font-weight:700;margin-top:8px;cursor:pointer;">Tutup</button></div>';
    var ta = ov.querySelector('textarea'); ta.value = teks;
    ov.querySelector('button').addEventListener('click', function(){ ov.remove(); });
    document.body.appendChild(ov); ta.focus(); ta.select();
  };
  try{ navigator.clipboard.writeText(teks).then(ok, ulang); }catch(e){ ulang(); }
}
function progresKlikIsi_(e){
  var t = e.target, b = t.closest && t.closest('[data-pa]');
  if(b){
    var a = b.getAttribute('data-pa');
    if(a === 'tutup'){ progresTutup_(); return; }
    if(a === 'mundur'){ prog_.tahun--; progresGambar_(); return; }
    if(a === 'maju'){ prog_.tahun++; progresGambar_(); return; }
    if(a === 'ulang'){ progresMuatUlang_(); return; }
    var f = progresCari_(b.getAttribute('data-i'));
    if(a === 'bukafile' && f){ window.open(progresLink_(f.id), '_blank', 'noopener'); }
    if(a === 'salin' && f){ progresBagikan_([f]).then(function(ok){ if(ok){ progresSalin_(progresLink_(f.id), 1); progresGambar_(); } }); }
    if(a === 'kunci' && f){ progresKunci_(f).then(function(){ kopKabar_('Dikunci kembali: hanya kamu yang bisa membuka', false); progresGambar_(); }, function(er){ kopKabar_('Gagal mengunci: ' + String((er && er.message) || '').slice(0, 80), true); }); }
    if(a === 'semuarhk' || a === 'semuabln' || a === 'kuncirhk' || a === 'kuncibln'){
      var kf = prog_.tahun + '-' + (+b.getAttribute('data-m')) + (a === 'semuarhk' || a === 'kuncirhk' ? '-' + (+b.getAttribute('data-r')) : ''), fo = prog_.fol[kf];
      if(fo && (a === 'kuncirhk' || a === 'kuncibln')){ progresKunci_(fo).then(function(){ qrCatatFolderPublik_(fo.id, false); kopKabar_('Folder dikunci kembali: hanya kamu yang bisa membuka', false); progresGambar_(); }, function(er){ kopKabar_('Gagal mengunci: ' + String((er && er.message) || '').slice(0, 80), true); }); }
      else if(fo){ progresBagikan_([fo]).then(function(ok){ if(ok){ qrCatatFolderPublik_(fo.id, true); progresSalin_(progresLinkFolder_(fo.id), 1); progresGambar_(); } }); }
    }
    e.stopPropagation(); return;
  }
  var rh = t.closest && t.closest('.pr-rh'); if(rh){ var k = rh.getAttribute('data-k'); prog_.buka[k] = !prog_.buka[k]; rh.classList.toggle('pr-buka'); return; }
  var bl = t.closest && t.closest('.pr-bln'); if(bl){ var k2 = bl.getAttribute('data-k'); prog_.buka[k2] = !prog_.buka[k2]; bl.classList.toggle('pr-buka'); return; }
  if(t === prog_.el) progresTutup_();
}

/* Tombol buka folder Drive */
function driveUrlFolder_(id){ return 'https://drive.google.com/drive/folders/' + encodeURIComponent(id); }
function driveTahunIni_(){ return String((typeof state !== 'undefined' && state.tahun) || new Date().getFullYear()).replace(/\D/g, '').slice(0, 4) || String(new Date().getFullYear()); }
function driveKunciFolder_(){ return 'suanggi_drive_tahun_' + String((currentUser && currentUser.nip) || '') + '_' + (driveNormEmail_(driveAkunKerja_()) || 'x') + '_' + driveTahunIni_(); }
function driveIngatFolder_(idTahun){ try{ if(idTahun) SafeStorage.set(driveKunciFolder_(), idTahun); }catch(e){} }
function driveBukaFolder_(id){ window.open(driveUrlFolder_(id), '_blank', 'noopener'); }
function driveKabarBuka_(teks, idFolder){
  var el = document.getElementById('driveToastBuka');
  if(!el){
    el = document.createElement('div'); el.id = 'driveToastBuka';
    el.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;max-width:92vw;padding:12px 16px;border-radius:12px;font:600 13px/1.4 Inter,system-ui,sans-serif;color:#fff;background:#065f46;box-shadow:0 6px 24px rgba(0,0,0,.35);text-align:center;';
    document.body.appendChild(el);
  }
  el.innerHTML = '<div class="dt-teks"></div><button type="button" style="margin-top:8px;padding:8px 14px;border:0;border-radius:9px;background:#fcd34d;color:#1f2937;font:700 13px system-ui;cursor:pointer;">📂 Buka folder</button>';
  el.firstChild.textContent = teks;
  el.lastChild.onclick = function(){ driveBukaFolder_(idFolder); el.style.display = 'none'; };
  el.style.display = 'block';
  clearTimeout(el.__t); el.__t = setTimeout(function(){ el.style.display = 'none'; }, 15000);
}
function driveIdFolderTersimpan_(){ var id = ''; try{ id = SafeStorage.get(driveKunciFolder_()) || ''; }catch(e){} return id; }
/* Tombol "Folder Drive" di header: tampil hanya jika fitur Drive tersedia untuk akun ini */
function driveTombolHeader_(){
  var b = document.getElementById('btnDriveFolder'); if(!b) return;
  b.style.display = driveTersedia_() ? '' : 'none';
  if(!b.__terpasang){ b.__terpasang = true; b.addEventListener('click', driveKlikHeader_); }
  var pb = document.getElementById('btnProgres');
  if(pb){ pb.style.display = driveTersedia_() ? '' : 'none'; if(!pb.__terpasang){ pb.__terpasang = true; pb.addEventListener('click', progresKlik_); } }
  var l = document.getElementById('driveAkunLabel');
  if(l){
    l.style.display = driveTersedia_() ? '' : 'none';
    var k = driveAkunKerja_(); l.textContent = k ? '👤 ' + k + ' · ubah' : '👤 Atur akun Drive';
    l.title = k ? 'Akun kerja Drive: ' + k : 'Belum ada akun kerja Drive';
    if(!l.__terpasang){ l.__terpasang = true; l.addEventListener('click', driveDialogAkunKerja_); }
  }
}
function driveKlikHeader_(){
  if(!driveTersedia_()) return;
  var id = driveIdFolderTersimpan_();
  if(id){ driveBukaFolder_(id); return; }      // sudah pernah dibuat di perangkat ini
  driveDialogFolder_();
}
/* Cari folder "SKP <tahun>"; belum ada -> buat bersama folder bulan berjalan. Mengembalikan id folder tahun. */
function driveSiapkanFolderTahun_(){
  var tahun = driveTahunIni_(), nama = 'SKP ' + tahun, idTahun;
  return driveFolder_(nama, 'root').then(function(id){
    idTahun = id;
    var m = new Date().getMonth();
    return driveFolder_(('0' + (m + 1)).slice(-2) + ' ' + DRIVE_BULAN[m], idTahun);
  }).then(function(){ driveIngatFolder_(idTahun); return idTahun; });
}
function driveDialogFolder_(){
  var ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
  ov.innerHTML = '<div class="drive-dlg" style="background:#fff;color:#1f2937;max-width:400px;width:100%;border-radius:14px;padding:18px;font:14px/1.55 system-ui,sans-serif;max-height:90vh;overflow:auto;">' +
    '<b style="font-size:16px;">📁 Folder laporan di Google Drive</b>' +
    '<p style="margin:10px 0 6px;"><b>Fungsinya:</b> laporan PDF yang sudah jadi bisa tersimpan rapi di Google Drive milikmu sendiri, tersusun per tahun, bulan, dan RHK.</p>' +
    '<p style="margin:6px 0;"><b>Yang dibuat sekarang:</b> folder <b>SKP <span data-t></span></b> dan folder bulan berjalan. Folder RHK dibuat otomatis saat laporan pertama disimpan. Jika folder sudah ada, langsung dibuka.</p>' +
    '<p style="margin:6px 0 12px;"><b>Aman:</b> aplikasi hanya bisa melihat folder dan file yang ia buat sendiri, tidak bisa membuka isi Drive lainnya.</p>' +
    '<div data-pesan style="display:none;margin:0 0 10px;padding:8px 10px;border-radius:8px;background:#fef3c7;color:#92400e;font-size:13px;"></div>' +
    '<button type="button" data-p="ya" style="width:100%;padding:11px;border:0;border-radius:10px;background:#fcd34d !important;color:#1f2937 !important;text-shadow:none;font-weight:700;margin-bottom:8px;cursor:pointer;">Hubungkan Google &amp; buka folder</button>' +
    '<button type="button" data-p="batal" style="width:100%;padding:9px;border:0;background:transparent;color:#6b7280;cursor:pointer;">Nanti saja</button></div>';
  ov.querySelector('[data-t]').textContent = driveTahunIni_();
  var pesan = ov.querySelector('[data-pesan]'), tombol = ov.querySelector('[data-p=ya]');
  var info = function(t){ pesan.textContent = t; pesan.style.display = 'block'; };
  if(driveDalamAplikasi_()){ info('⚠️ Buka aplikasi lewat Chrome, Edge, atau Safari (bukan dari dalam WhatsApp/Telegram) agar login Google bisa dipakai.'); }
  else { driveMuatGis_().catch(function(){}); }
  ov.addEventListener('click', function(e){
    var p = e.target && e.target.getAttribute && e.target.getAttribute('data-p');
    if(e.target === ov || p === 'batal'){ ov.remove(); return; }
    if(p !== 'ya' || tombol.disabled) return;
    if(driveDalamAplikasi_()){ info('Buka lewat Chrome, Edge, atau Safari dulu ya.'); return; }
    tombol.disabled = true; tombol.textContent = 'Menghubungkan…';
    driveMintaToken_().then(function(){ return driveAkunPastikan_(); }).then(function(ok){ if(!ok) throw new Error('akun Google belum sesuai akun kerja'); tombol.textContent = 'Menyiapkan folder…'; return driveSiapkanFolderTahun_(); })
    .then(function(id){ ov.remove(); kopKabar_('☁️ Folder SKP ' + driveTahunIni_() + ' siap di Drive', false); driveBukaFolder_(id); })
    .catch(function(er){
      tombol.disabled = false; tombol.textContent = 'Coba lagi';
      info('Belum berhasil: ' + String((er && er.message) || 'kendala').slice(0, 100) + '. Pastikan jendela izin Google tidak diblokir.');
    });
  });
  document.body.appendChild(ov);
}
/* Opsi di jendela pratinjau */
function driveSiapkanOpsi_(){
  var kotak = document.getElementById('driveOpsi'), tombol = document.getElementById('btnSimpanDrive');
  var ada = driveTersedia_();
  if(kotak) kotak.style.display = ada ? 'block' : 'none';
  if(tombol) tombol.style.display = ada ? '' : 'none';
  if(!ada) return;
  var ket = document.getElementById('driveKet'), k = driveAkunKerja_();
  if(ket){
    if(driveDalamAplikasi_()) ket.textContent = '⚠️ Untuk simpan ke Drive, buka aplikasi lewat Chrome, Edge, atau Safari (bukan dari dalam WhatsApp/Telegram).';
    else if(k) ket.textContent = 'Simpan ke Drive: hanya PDF laporan, ke akun kerja ' + k + '.';
    else ket.textContent = 'Akun Drive belum diatur. Setelah login Google, kamu akan ditanya apakah akun itu dijadikan akun kerja.';
  }
  if(!driveDalamAplikasi_()) driveMuatGis_().catch(function(){});
}

/* =================== HEADER: RINGKAS / TAMPILKAN =================== */
(function(){
  var KUNCI = 'suanggi_header_ringkas';
  function terapkan(ringkas){
    document.body.classList.toggle('header-ringkas', !!ringkas);
    var b = document.getElementById('btnHeaderToggle'); if(!b) return;
    b.setAttribute('aria-expanded', ringkas ? 'false' : 'true');
    b.querySelector('.t-ikon').textContent = ringkas ? '▼' : '▲';
    b.querySelector('.t-teks').textContent = ringkas ? ' Tampilkan' : ' Sembunyikan';
  }
  var b = document.getElementById('btnHeaderToggle'); if(!b) return;
  var awal = false; try{ awal = SafeStorage.get(KUNCI) === '1'; }catch(e){}
  terapkan(awal);
  b.addEventListener('click', function(){
    var ringkas = !document.body.classList.contains('header-ringkas');
    terapkan(ringkas);
    try{ SafeStorage.set(KUNCI, ringkas ? '1' : '0'); }catch(e){}
  });
})();
