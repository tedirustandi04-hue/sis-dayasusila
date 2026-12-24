const $ = (id) => document.getElementById(id);
const ROLE_LABELS = {
  SUPER_ADMIN:"Super Admin", KEPALA_SEKOLAH:"Kepala Sekolah", OPERATOR:"Operator Sekolah",
  GURU:"Guru", BENDAHARA:"Bendahara", ORANG_TUA:"Orang Tua", SISWA:"Siswa"
};
const MODULES = {
  siswa:["Data Siswa","Pengelolaan identitas, data keluarga, dan status peserta didik."],
  guru:["Data Guru & Staf","Pengelolaan data pendidik dan tenaga kependidikan."],
  kelas:["Kelas & Rombel","Pengaturan tahun ajaran, kelas, wali kelas, dan rombongan belajar."],
  presensi:["Presensi","Pencatatan dan rekap kehadiran siswa serta guru."],
  akademik:["Akademik & Rapor","Kurikulum, capaian pembelajaran, tujuan pembelajaran, asesmen, dan rapor."],
  keuangan:["Keuangan","Pencatatan transaksi dan laporan keuangan sesuai kewenangan."],
  ppdb:["PPDB Online","Pendaftaran, verifikasi berkas, dan proses penerimaan siswa baru."],
  laporan:["Laporan","Rekapitulasi data dan laporan manajemen sekolah."],
  pengguna:["Manajemen Pengguna","Pembuatan akun, penetapan peran, dan pengelolaan akses."]
};
let currentUser = null;
let sessionToken = null;

function apiRequest(action, payload={}) {
  const url = window.SIS_CONFIG.API_URL;
  if (!url) return Promise.reject(new Error("URL Apps Script belum diatur. Ikuti README untuk konfigurasi backend."));
  // text/plain menghindari preflight OPTIONS pada sebagian konfigurasi browser.
  return fetch(url, {
    method:"POST",
    redirect:"follow",
    headers:{"Content-Type":"text/plain;charset=utf-8"},
    body:JSON.stringify({action, ...payload})
  }).then(async response => {
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.message || "Permintaan gagal.");
    return data;
  });
}

function showLogin() {
  $("loginView").classList.remove("hidden");
  $("appView").classList.add("hidden");
}
function showApp(user) {
  currentUser = user;
  $("loginView").classList.add("hidden");
  $("appView").classList.remove("hidden");
  $("sideUser").textContent = user.name;
  $("topUser").textContent = user.name;
  $("sideRole").textContent = ROLE_LABELS[user.role] || user.role;
  $("userInitial").textContent = (user.name || "U").charAt(0).toUpperCase();
  document.querySelectorAll(".nav-item[data-roles]").forEach(item => {
    const allowed = item.dataset.roles.split(",");
    item.classList.toggle("hidden", !allowed.includes(user.role));
  });
  $("todayDate").textContent = new Intl.DateTimeFormat("id-ID",{dateStyle:"full"}).format(new Date());
  navigate("dashboard");
  loadDashboard();
}
function navigate(page) {
  const isDashboard = page === "dashboard";
  $("dashboardPage").classList.toggle("hidden", !isDashboard);
  $("modulePage").classList.toggle("hidden", isDashboard);
  document.querySelectorAll("[data-page]").forEach(el => el.classList.toggle("active", el.dataset.page === page && el.classList.contains("nav-item")));
  if (!isDashboard) {
    const info = MODULES[page] || ["Halaman",""];
    $("moduleTitle").textContent = info[0];
    $("moduleDescription").textContent = info[1];
    $("pageHeading").textContent = info[0];
  } else $("pageHeading").textContent = "Dashboard";
  $("sidebar").classList.remove("open");
}
async function loadDashboard() {
  try {
    const result = await apiRequest("dashboard",{token:sessionToken});
    $("studentCount").textContent = result.data.students ?? 0;
    $("teacherCount").textContent = result.data.teachers ?? 0;
    $("classCount").textContent = result.data.classes ?? 0;
    $("attendanceRate").textContent = result.data.attendanceRate ?? "—";
  } catch (err) {
    // Dashboard tetap dapat dibuka saat backend belum dikonfigurasi.
    console.info("Dashboard belum terhubung:", err.message);
  }
}
$("loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("loginButton"), message = $("loginMessage");
  button.disabled = true; button.textContent = "Memeriksa...";
  message.textContent = "";
  try {
    const result = await apiRequest("login",{
      username:$("username").value.trim(),
      password:$("password").value
    });
    sessionToken = result.token;
    sessionStorage.setItem("sis_session",sessionToken);
    showApp(result.user);
  } catch (err) {
    message.textContent = err.message;
  } finally {
    button.disabled = false; button.textContent = "Masuk";
  }
});
$("logoutButton").addEventListener("click", async () => {
  try { if (sessionToken) await apiRequest("logout",{token:sessionToken}); } catch(e) {}
  sessionToken = null; currentUser = null; sessionStorage.removeItem("sis_session"); showLogin();
});
document.addEventListener("click", event => {
  const target = event.target.closest("[data-page]");
  if (target) navigate(target.dataset.page);
});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
showLogin();
