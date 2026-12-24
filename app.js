const $ = (id) => document.getElementById(id);
const ROLE_LABELS = {
  SUPER_ADMIN:"Super Admin", KEPALA_SEKOLAH:"Kepala Sekolah", OPERATOR:"Operator Sekolah",
  GURU:"Guru", BENDAHARA:"Bendahara", ORANG_TUA:"Orang Tua", SISWA:"Siswa"
};
const MODULES = {
  siswa:{title:"Data Siswa",desc:"Kelola identitas, data keluarga, status, dan riwayat peserta didik.",icon:"♙",stats:["Total siswa","Siswa aktif","Laki-laki","Perempuan"],columns:["No.","NISN","Nama siswa","L/P","Kelas","Status","Aksi"],entity:"siswa"},
  guru:{title:"Data Guru & Staf",desc:"Kelola data pendidik dan tenaga kependidikan SD Daya Susila.",icon:"♧",stats:["Total GTK","Guru","Tenaga kependidikan","Aktif"],columns:["No.","NIP","Nama lengkap","Jabatan","Email","Status","Aksi"],entity:"guru / staf"},
  kelas:{title:"Kelas & Rombel",desc:"Atur rombongan belajar, wali kelas, kapasitas, dan tahun ajaran.",icon:"▤",stats:["Total rombel","Kelas 1–3","Kelas 4–6","Tahun ajaran"],columns:["No.","Nama kelas","Tingkat","Wali kelas","Jumlah siswa","Kapasitas","Aksi"],entity:"kelas"},
  presensi:{title:"Presensi",desc:"Pantau kehadiran siswa dan guru serta rekapitulasi harian.",icon:"✓",stats:["Hadir","Izin","Sakit","Alpa"],columns:["No.","Tanggal","Nama siswa","Kelas","Status","Keterangan","Aksi"],entity:"presensi"},
  akademik:{title:"Akademik & Rapor",desc:"Kelola mata pelajaran, asesmen, nilai, dan capaian belajar peserta didik.",icon:"▣",stats:["Mata pelajaran","Data nilai","Semester","Tahun ajaran"],columns:["No.","Nama siswa","Kelas","Mata pelajaran","Asesmen","Nilai","Aksi"],entity:"nilai akademik"},
  keuangan:{title:"Keuangan",desc:"Pantau pencatatan pemasukan, pengeluaran, dan ringkasan keuangan sekolah.",icon:"▤",stats:["Pemasukan","Pengeluaran","Saldo","Transaksi"],columns:["No.","Tanggal","Jenis","Kategori","Keterangan","Nominal","Aksi"],entity:"transaksi"},
  ppdb:{title:"PPDB Online",desc:"Kelola pendaftaran, verifikasi berkas, dan proses penerimaan peserta didik baru.",icon:"＋",stats:["Pendaftar","Menunggu verifikasi","Diterima","Tidak diterima"],columns:["No.","Tanggal daftar","Nama calon siswa","Nama orang tua","Telepon","Status","Aksi"],entity:"pendaftaran"},
  laporan:{title:"Laporan Sekolah",desc:"Pusat rekapitulasi data siswa, GTK, presensi, akademik, dan keuangan.",icon:"▥",stats:["Laporan siswa","Laporan GTK","Laporan presensi","Laporan akademik"],columns:["No.","Jenis laporan","Periode","Terakhir diperbarui","Keterangan","Aksi"],entity:"laporan"},
  pengguna:{title:"Manajemen Pengguna",desc:"Atur akun, peran, status aktif, dan hak akses pengguna aplikasi.",icon:"⚙",stats:["Total akun","Super admin","Guru / staf","Akun aktif"],columns:["No.","Nama pengguna","Nama lengkap","Peran","Status","Dibuat","Aksi"],entity:"pengguna"}
};
let currentUser=null, sessionToken=null, activePage="dashboard";
function apiRequest(action,payload={}){
  const url=window.SIS_CONFIG?.API_URL;
  if(!url) return Promise.reject(new Error("URL Apps Script belum diatur."));
  return fetch(url,{method:"POST",redirect:"follow",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action,...payload})})
    .then(async r=>{const d=await r.json();if(!r.ok||!d.success)throw new Error(d.message||"Permintaan gagal.");return d;});
}
function showLogin(){$("loginView").classList.remove("hidden");$("appView").classList.add("hidden");}
function showApp(user){
  currentUser=user;$("loginView").classList.add("hidden");$("appView").classList.remove("hidden");
  $("sideUser").textContent=user.name;$("topUser").textContent=user.name;$("sideRole").textContent=ROLE_LABELS[user.role]||user.role;
  if($("topRole"))$("topRole").textContent=ROLE_LABELS[user.role]||user.role;
  $("userInitial").textContent=(user.name||"U").charAt(0).toUpperCase();
  document.querySelectorAll(".nav-item[data-roles]").forEach(item=>{const allowed=item.dataset.roles.split(",");item.classList.toggle("hidden",!allowed.includes(user.role));});
  $("todayDate").textContent=new Intl.DateTimeFormat("id-ID",{dateStyle:"full"}).format(new Date());
  navigate("dashboard");loadDashboard();
}
function navigate(page){
  if(page!=="dashboard"&&!MODULES[page])return;
  if(page!=="dashboard"){
    const nav=document.querySelector(`.nav-item[data-page="${page}"]`);
    if(nav?.classList.contains("hidden"))return;
  }
  activePage=page;const dash=page==="dashboard";
  $("dashboardPage").classList.toggle("hidden",!dash);$("modulePage").classList.toggle("hidden",dash);
  document.querySelectorAll(".nav-item[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
  if(!dash){const m=MODULES[page];$("moduleTitle").textContent=m.title;$("moduleDescription").textContent=m.desc;$("pageHeading").textContent=m.title;renderModule(page);}
  else $("pageHeading").textContent="Dashboard";
  $("sidebar").classList.remove("open");
}
function renderModule(key){
  const m=MODULES[key];
  const stats=m.stats.map((s,i)=>`<article class="module-stat"><span>${s}</span><strong>${key==="kelas"&&i===3?"2026/2027":"—"}</strong><small>${i===0?"Ringkasan database":"Menunggu data terhubung"}</small></article>`).join("");
  const cols=m.columns.map(c=>`<th>${c}</th>`).join("");
  $("moduleContent").innerHTML=`
    <section class="module-banner"><div class="module-symbol">${m.icon}</div><div><span class="eyebrow blue">PENGELOLAAN SEKOLAH</span><h2>${m.title}</h2><p>${m.desc}</p></div><span class="module-year">TA 2026/2027</span></section>
    <div class="module-stats">${stats}</div>
    <section class="panel data-panel"><div class="data-toolbar"><div><h3>Daftar ${m.entity}</h3><p class="muted">Data akan ditampilkan setelah modul dihubungkan ke Google Sheets.</p></div><button class="btn secondary" type="button" disabled title="Fitur tambah data akan diaktifkan pada tahap integrasi">＋ Tambah data</button></div>
    <div class="table-tools"><label class="search-box">⌕ <input type="search" placeholder="Cari ${m.entity}..." disabled aria-label="Pencarian ${m.entity}"></label><select disabled aria-label="Filter data"><option>Semua status</option></select><button class="btn secondary" disabled>Ekspor</button></div>
    <div class="table-wrap"><table><thead><tr>${cols}</tr></thead><tbody><tr><td colspan="${m.columns.length}"><div class="table-empty"><span>${m.icon}</span><strong>Belum ada data untuk ditampilkan</strong><small>Struktur tampilan sudah siap. Integrasi baca/tambah/edit/hapus data ${m.entity} akan dilakukan pada tahap berikutnya.</small></div></td></tr></tbody></table></div>
    <div class="table-foot"><span>Menampilkan 0 data</span><span>Halaman 1 dari 1</span></div></section>
    <div class="module-note"><strong>Catatan pengembangan</strong><span>Tampilan modul ini sudah disiapkan. Tombol dan pengolahan data akan diaktifkan setelah endpoint backend serta hak akses tiap modul selesai dibuat.</span></div>`;
}
async function loadDashboard(){try{const r=await apiRequest("dashboard",{token:sessionToken});$("studentCount").textContent=r.data.students??0;$("teacherCount").textContent=r.data.teachers??0;$("classCount").textContent=r.data.classes??0;$("attendanceRate").textContent=r.data.attendanceRate??"—";}catch(e){console.info("Dashboard:",e.message);}}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();const b=$("loginButton"),msg=$("loginMessage");b.disabled=true;b.textContent="Memeriksa...";msg.textContent="";try{const r=await apiRequest("login",{username:$("username").value.trim(),password:$("password").value});sessionToken=r.token;sessionStorage.setItem("sis_session",sessionToken);showApp(r.user);}catch(err){msg.textContent=err.message;}finally{b.disabled=false;b.textContent="Masuk";}});
$("logoutButton").addEventListener("click",async()=>{try{if(sessionToken)await apiRequest("logout",{token:sessionToken});}catch(e){}sessionToken=null;currentUser=null;sessionStorage.removeItem("sis_session");showLogin();});
document.addEventListener("click",e=>{const t=e.target.closest("[data-page]");if(t)navigate(t.dataset.page);});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
showLogin();
