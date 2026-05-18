// =============================================
// SITTA - script.js
// =============================================


// ============================================
// BAGIAN 1: FUNGSI MODAL (POP-UP)
// ============================================

// Membuka modal: tambahkan class "aktif" ke overlay
function bukaModal(idModal) {
  var modal = document.getElementById(idModal);
  modal.classList.add('aktif');
}

// Menutup modal: hapus class "aktif"
function tutupModal(idModal) {
  var modal = document.getElementById(idModal);
  modal.classList.remove('aktif');
}

// Tutup modal kalau klik di luar kotak (klik overlay-nya langsung)
document.addEventListener('click', function(event) {
  // Cek apakah yang diklik adalah overlay-nya sendiri (bukan isi modalnya)
  if (event.target.classList.contains('modal-overlay')) {
    event.target.classList.remove('aktif');
  }
});


// ============================================
// BAGIAN 2: LOGIN
// ============================================

// Cari elemen form login, tambahkan event saat di-submit
var formLogin = document.getElementById('formLogin');

if (formLogin) {
  formLogin.addEventListener('submit', function(event) {
    
    // Cegah form reload halaman (perilaku default browser)
    event.preventDefault();

    // Ambil nilai yang diketik user
    var emailInput = document.getElementById('inputEmail').value.trim();
    var passwordInput = document.getElementById('inputPassword').value;

    // Cari di dataPengguna apakah ada yang cocok
    // Metode .find() — mencari elemen pertama yang memenuhi kondisi
    var userDitemukan = null;
    for (var i = 0; i < dataPengguna.length; i++) {
      if (dataPengguna[i].email === emailInput && dataPengguna[i].password === passwordInput) {
        userDitemukan = dataPengguna[i];
        break; // sudah ketemu, berhenti cari
      }
    }

    var kotakError = document.getElementById('pesanError');

    if (userDitemukan) {
      // Login berhasil

      // Simpan data user ke sessionStorage
      // sessionStorage: data hilang kalau browser ditutup (aman untuk login)
      sessionStorage.setItem('sitta_nama', userDitemukan.nama);
      sessionStorage.setItem('sitta_email', userDitemukan.email);
      sessionStorage.setItem('sitta_role', userDitemukan.role);
      sessionStorage.setItem('sitta_lokasi', userDitemukan.lokasi);

      // Sembunyikan pesan error kalau sebelumnya muncul
      kotakError.style.display = 'none';

      // Pindah ke halaman dashboard
      window.location.href = 'dashboard.html';

    } else {
      // Login gagal - tampilkan pesan error
      kotakError.style.display = 'block';
    }

  });
}


// ============================================
// BAGIAN 3: LUPA PASSWORD
// ============================================

function kirimReset() {
  var email = document.getElementById('emailReset').value.trim();

  if (!email) {
    alert('Masukkan email kamu terlebih dahulu!');
    return;
  }

  // Cari apakah email terdaftar
  var adaDiData = false;
  for (var i = 0; i < dataPengguna.length; i++) {
    if (dataPengguna[i].email === email) {
      adaDiData = true;
      break;
    }
  }

  if (adaDiData) {
    tutupModal('modalLupaPassword');
    alert('✅ Tautan reset password sudah dikirim ke ' + email);
  } else {
    alert('❌ Email tidak ditemukan dalam sistem.');
  }
}


// ============================================
// BAGIAN 4: GREETING BERDASARKAN WAKTU
// ============================================

function getGreeting() {
  var jam = new Date().getHours(); // ambil jam saat ini (0-23)

  if (jam >= 5 && jam < 11) {
    return 'Selamat Pagi ☀️';
  } else if (jam >= 11 && jam < 15) {
    return 'Selamat Siang 🌤️';
  } else if (jam >= 15 && jam < 19) {
    return 'Selamat Sore 🌅';
  } else {
    return 'Selamat Malam 🌙';
  }
}


// ============================================
// BAGIAN 5: CEK SESSION (proteksi halaman)
// ============================================

function cekSession() {
  var nama = sessionStorage.getItem('sitta_nama');
  
  // Kalau tidak ada data login, kembali ke halaman login
  if (!nama) {
    window.location.href = 'index.html';
  }
}

function logout() {
  // Hapus semua data session
  sessionStorage.clear();
  // Kembali ke login
  window.location.href = 'index.html';
}

// ============================================
// BAGIAN 6: INISIALISASI DASHBOARD
// ============================================

function initDashboard() {

  // 1. Cek session — kalau belum login, balik ke login
  cekSession();

  // 2. Tampilkan greeting
  var elGreeting = document.getElementById('teksGreeting');
  if (elGreeting) {
    var nama = sessionStorage.getItem('sitta_nama');
    elGreeting.textContent = getGreeting() + ', ' + nama + '!';
  }

  // 3. Tampilkan nama & role di topbar
  var elNama = document.getElementById('userNama');
  var elRole = document.getElementById('userRole');
  var elAvatar = document.getElementById('avatarInisial');

  if (elNama) elNama.textContent = sessionStorage.getItem('sitta_nama');
  if (elRole) elRole.textContent = sessionStorage.getItem('sitta_role');
  if (elAvatar) {
    // Ambil huruf pertama nama
    var nama = sessionStorage.getItem('sitta_nama') || 'A';
    elAvatar.textContent = nama.charAt(0).toUpperCase();
  }

  // 4. Isi kartu statistik dari dataBahanAjar
  var totalStok = 0;
  var stokCukup = 0;
  var stokRendah = 0;

  for (var i = 0; i < dataBahanAjar.length; i++) {
    totalStok += dataBahanAjar[i].stok;

    if (dataBahanAjar[i].stok > 200) {
      stokCukup++;
    } else {
      stokRendah++;
    }
  }

  // Masukkan nilai ke elemen HTML
  var elStok   = document.getElementById('statStok');
  var elJudul  = document.getElementById('statJudul');
  var elCukup  = document.getElementById('statCukup');
  var elRendah = document.getElementById('statRendah');

  if (elStok)   elStok.textContent   = totalStok.toLocaleString('id-ID');
  if (elJudul)  elJudul.textContent  = dataBahanAjar.length + ' judul';
  if (elCukup)  elCukup.textContent  = stokCukup + ' judul';
  if (elRendah) elRendah.textContent = stokRendah + ' judul';

  // 5. Render tabel stok di dashboard
  renderTabelStokDashboard();
}


// Render tabel stok (versi ringkas untuk dashboard)
function renderTabelStokDashboard() {
  var tbody = document.getElementById('tabelStokDashboard');
  if (!tbody) return;

  tbody.innerHTML = ''; // kosongkan dulu sebelum diisi

  for (var i = 0; i < dataBahanAjar.length; i++) {
    var item = dataBahanAjar[i];

    // Tentukan badge status stok
    var badgeClass, badgeTeks;
    if (item.stok > 300) {
      badgeClass = 'badge-hijau';
      badgeTeks  = 'Cukup';
    } else if (item.stok > 150) {
      badgeClass = 'badge-kuning';
      badgeTeks  = 'Sedang';
    } else {
      badgeClass = 'badge-merah';
      badgeTeks  = 'Rendah';
    }

    // Buat baris tabel baru dengan DOM
    var tr = document.createElement('tr');

    // innerHTML: cara cepat isi HTML ke dalam elemen
    tr.innerHTML = 
      '<td><strong>' + item.kodeBarang + '</strong></td>' +
      '<td>' + item.namaBarang + '</td>' +
      '<td>' + item.jenisBarang + '</td>' +
      '<td>' + item.stok.toLocaleString('id-ID') + '</td>' +
      '<td><span class="badge ' + badgeClass + '">' + badgeTeks + '</span></td>';

    tbody.appendChild(tr); // tambahkan baris ke tabel
  }
}


// ============================================
// BAGIAN 7: DROPDOWN SIDEBAR
// ============================================

function toggleDropdown(idMenu) {
  var submenu = document.getElementById('submenu' + 
    idMenu.replace('menu', ''));
  var arrow = document.getElementById('arrow' + 
    idMenu.replace('menu', ''));

  // Toggle class 'terbuka' pada submenu dan arrow
  submenu.classList.toggle('terbuka');
  arrow.classList.toggle('terbuka');
}


// ============================================
// BAGIAN 8: KONTEN DINAMIS (Laporan & Histori)
// Render langsung ke #areaKonten tanpa pindah halaman
// ============================================

function tampilMonitoring() {
  var area = document.getElementById('areaKonten');
  if (!area) return;

  // innerHTML: ganti seluruh isi areaKonten dengan HTML baru
  area.innerHTML =
    '<div class="page-title">📈 Monitoring Progress DO Bahan Ajar</div>' +
    '<p class="page-subtitle">Pantau status pengiriman Delivery Order.</p>' +
    '<div class="card">' +
      '<div class="table-wrap">' +
        '<table>' +
          '<thead>' +
            '<tr>' +
              '<th>No. DO</th>' +
              '<th>Nama Penerima</th>' +
              '<th>Ekspedisi</th>' +
              '<th>Status</th>' +
              '<th>Total</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody id="tabelMonitoring"></tbody>' +
        '</table>' +
      '</div>' +
    '</div>';

  // Setelah HTML dibuat, isi tabelnya
  var tbody = document.getElementById('tabelMonitoring');

  // Loop dataTracking — ini objek, bukan array, jadi pakai for...in
  for (var noDO in dataTracking) {
    var item = dataTracking[noDO];

    var badgeClass;
    if (item.status === 'Dikirim') {
      badgeClass = 'badge-hijau';
    } else if (item.status === 'Dalam Perjalanan') {
      badgeClass = 'badge-kuning';
    } else {
      badgeClass = 'badge-merah';
    }

    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><strong>' + item.nomorDO + '</strong></td>' +
      '<td>' + item.nama + '</td>' +
      '<td>' + item.ekspedisi + '</td>' +
      '<td><span class="badge ' + badgeClass + '">' + item.status + '</span></td>' +
      '<td>' + item.total + '</td>';

    tbody.appendChild(tr);
  }
}


function tampilRekap() {
  var area = document.getElementById('areaKonten');
  if (!area) return;

  // Hitung rekapitulasi dari dataBahanAjar
  var totalStok  = 0;
  var totalJudul = dataBahanAjar.length;

  for (var i = 0; i < dataBahanAjar.length; i++) {
    totalStok += dataBahanAjar[i].stok;
  }

  area.innerHTML =
    '<div class="page-title">📋 Rekap Bahan Ajar</div>' +
    '<p class="page-subtitle">Ringkasan data bahan ajar dalam sistem.</p>' +
    '<div class="stats-grid">' +
      '<div class="stat-card">' +
        '<div class="stat-icon">📚</div>' +
        '<div>' +
          '<div class="stat-label">Total Judul</div>' +
          '<div class="stat-nilai">' + totalJudul + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div class="stat-icon">📦</div>' +
        '<div>' +
          '<div class="stat-label">Total Stok</div>' +
          '<div class="stat-nilai">' + totalStok.toLocaleString('id-ID') + '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-header">' +
        '<span class="card-judul">Detail Per Bahan Ajar</span>' +
      '</div>' +
      '<div class="table-wrap">' +
        '<table>' +
          '<thead>' +
            '<tr>' +
              '<th>Kode</th><th>Nama Barang</th>' +
              '<th>Jenis</th><th>Edisi</th><th>Stok</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody id="tabelRekap"></tbody>' +
        '</table>' +
      '</div>' +
    '</div>';

  var tbody = document.getElementById('tabelRekap');
  for (var i = 0; i < dataBahanAjar.length; i++) {
    var item = dataBahanAjar[i];
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><strong>' + item.kodeBarang + '</strong></td>' +
      '<td>' + item.namaBarang + '</td>' +
      '<td>' + item.jenisBarang + '</td>' +
      '<td>' + item.edisi + '</td>' +
      '<td>' + item.stok.toLocaleString('id-ID') + '</td>';
    tbody.appendChild(tr);
  }
}


function tampilHistori() {
  var area = document.getElementById('areaKonten');
  if (!area) return;

  area.innerHTML =
    '<div class="page-title">🧾 Histori Transaksi Bahan Ajar</div>' +
    '<p class="page-subtitle">Riwayat seluruh transaksi pengiriman.</p>' +
    '<div class="card">' +
      '<div class="table-wrap">' +
        '<table>' +
          '<thead>' +
            '<tr>' +
              '<th>No. DO</th><th>Nama</th>' +
              '<th>Ekspedisi</th><th>Tgl Kirim</th>' +
              '<th>Total</th><th>Status</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody id="tabelHistori"></tbody>' +
        '</table>' +
      '</div>' +
    '</div>';

  var tbody = document.getElementById('tabelHistori');
  for (var noDO in dataTracking) {
    var item = dataTracking[noDO];

    var badgeClass = item.status === 'Dikirim' ? 'badge-hijau' : 'badge-kuning';

    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><strong>' + item.nomorDO + '</strong></td>' +
      '<td>' + item.nama + '</td>' +
      '<td>' + item.ekspedisi + '</td>' +
      '<td>' + item.tanggalKirim + '</td>' +
      '<td>' + item.total + '</td>' +
      '<td><span class="badge ' + badgeClass + '">' + item.status + '</span></td>';

    tbody.appendChild(tr);
  }
}


// ============================================
// JALANKAN: Deteksi halaman mana yang aktif
// dan panggil fungsi init yang sesuai
// ============================================

// Tunggu sampai seluruh HTML selesai dimuat
window.addEventListener('load', function() {
  var halamanAktif = window.location.pathname.split('/').pop();

  if (halamanAktif === 'dashboard.html') {
    initDashboard();
    isiTopbar();
  }

  if (halamanAktif === 'tracking.html') {
    initTracking();
  }

  if (halamanAktif === 'stok.html') {
    initStok();
  }
});

// ============================================
// BAGIAN 9: TRACKING PENGIRIMAN
// ============================================

function initTracking() {

  // 1. Cek session
  cekSession();

  // 2. Isi greeting & topbar
  isiTopbar();

  // 3. Siapkan event Enter pada input
  var input = document.getElementById('inputNoDO');
  if (input) {
    input.addEventListener('keydown', function(event) {
      // Kalau tombol yang ditekan adalah Enter
      if (event.key === 'Enter') {
        cariTracking();
      }
    });
  }
}


// Fungsi isi topbar — dipakai di semua halaman
function isiTopbar() {
  var elGreeting = document.getElementById('teksGreeting');
  var elNama     = document.getElementById('userNama');
  var elRole     = document.getElementById('userRole');
  var elAvatar   = document.getElementById('avatarInisial');

  var nama  = sessionStorage.getItem('sitta_nama') || 'Admin';
  var role  = sessionStorage.getItem('sitta_role') || '–';

  if (elGreeting) elGreeting.textContent = getGreeting() + ', ' + nama + '!';
  if (elNama)     elNama.textContent = nama;
  if (elRole)     elRole.textContent = role;
  if (elAvatar)   elAvatar.textContent = nama.charAt(0).toUpperCase();
}


// Klik chip contoh nomor DO → isi input lalu langsung cari
function isiDanCari(noDO) {
  document.getElementById('inputNoDO').value = noDO;
  cariTracking();
}


function cariTracking() {
  // Ambil nomor DO dari input, hapus spasi
  var noDO = document.getElementById('inputNoDO').value.trim();

  var kotakTidakDitemukan = document.getElementById('kotakTidakDitemukan');
  var hasilTracking       = document.getElementById('hasilTracking');

  // Validasi: input kosong
  if (!noDO) {
    alert('Masukkan nomor DO terlebih dahulu!');
    return;
  }

  // Cari di dataTracking menggunakan noDO sebagai key
  // dataTracking["2023001234"] → langsung dapat datanya
  var data = dataTracking[noDO];

  if (!data) {
    // Tidak ditemukan
    kotakTidakDitemukan.style.display = 'block';
    hasilTracking.style.display       = 'none';
    return;
  }

  // Ditemukan — sembunyikan kotak tidak ditemukan
  kotakTidakDitemukan.style.display = 'none';
  hasilTracking.style.display       = 'block';

  // ---- Isi Header ----
  document.getElementById('trackNama').textContent    = data.nama;
  document.getElementById('trackNoDO').textContent    = 'No. DO: ' + data.nomorDO;
  document.getElementById('trackTanggal').textContent = data.tanggalKirim;

  // Badge status warna berbeda tergantung status
  var badgeEl    = document.getElementById('trackBadgeStatus');
  var badgeClass = data.status === 'Dikirim' ? 'dikirim' : 'perjalanan';
  badgeEl.innerHTML =
    '<span class="badge-tracking ' + badgeClass + '">' + data.status + '</span>';

  // ---- Isi Detail ----
  document.getElementById('trackEkspedisi').textContent = data.ekspedisi;
  document.getElementById('trackPaket').textContent     = data.paket;
  document.getElementById('trackTotal').textContent     = data.total;
  document.getElementById('trackStatus').textContent    = data.status;

  // ---- Buat Timeline ----
  var timeline = document.getElementById('timelineTracking');
  timeline.innerHTML = ''; // kosongkan dulu

  for (var i = 0; i < data.perjalanan.length; i++) {
    var langkah = data.perjalanan[i];

    // Item pertama = paling baru = warna hijau
    // Item terakhir = awal perjalanan = abu-abu
    var dotClass;
    if (i === 0) {
      dotClass = 'selesai';   // hijau
    } else if (i === 1) {
      dotClass = 'proses';    // kuning
    } else {
      dotClass = 'menunggu';  // abu
    }

    var dotIcon = i === 0 ? '✓' : '●';

    // Buat div item timeline
    var div = document.createElement('div');
    div.className = 'timeline-item';

    div.innerHTML =
      '<div class="timeline-dot ' + dotClass + '">' + dotIcon + '</div>' +
      '<div>' +
        '<div class="timeline-keterangan">' + langkah.keterangan + '</div>' +
        '<div class="timeline-waktu">🕐 ' + langkah.waktu + '</div>' +
      '</div>';

    timeline.appendChild(div);
  }
}

// ============================================
// BAGIAN 10: STOK BAHAN AJAR
// ============================================

function initStok() {

  // 1. Cek session & isi topbar
  cekSession();
  isiTopbar();

  // 2. Render semua data
  renderStok(dataBahanAjar);
}


// Render grid kartu + tabel sekaligus
function renderStok(data) {
  renderGridBuku(data);
  renderTabelStok(data);

  // Update info jumlah
  var infoEl = document.getElementById('infoJumlah');
  if (infoEl) {
    infoEl.textContent = 'Menampilkan ' + data.length + ' dari ' +
      dataBahanAjar.length + ' data';
  }
}


// ---- GRID KARTU BUKU ----
function renderGridBuku(data) {
  var grid = document.getElementById('gridBuku');
  if (!grid) return;

  grid.innerHTML = ''; // kosongkan dulu

  for (var i = 0; i < data.length; i++) {
    var item = data[i];

    var card = document.createElement('div');
    card.className = 'buku-card';

    // Cek apakah path cover ada
    // Kalau ada → pakai <img>, kalau tidak → pakai placeholder emoji
    var coverHTML;
    if (item.cover) {
      coverHTML =
        '<img ' +
          'src="' + item.cover + '" ' +
          'alt="' + item.namaBarang + '" ' +
          'class="buku-cover" ' +
          'onerror="this.style.display=\'none\'; ' +
            'this.nextElementSibling.style.display=\'flex\'"' +
        '>' +
        '<div class="buku-cover-placeholder" style="display:none">📚</div>';
    } else {
      coverHTML = '<div class="buku-cover-placeholder">📚</div>';
    }

    // Badge stok
    var badgeClass, badgeTeks;
    if (item.stok > 300) {
      badgeClass = 'badge-hijau';  badgeTeks = 'Cukup';
    } else if (item.stok > 150) {
      badgeClass = 'badge-kuning'; badgeTeks = 'Sedang';
    } else {
      badgeClass = 'badge-merah';  badgeTeks = 'Rendah';
    }

    card.innerHTML =
      coverHTML +
      '<div class="buku-info">' +
        '<div class="buku-nama">' + item.namaBarang + '</div>' +
        '<div class="buku-kode">' + item.kodeBarang + '</div>' +
        '<div class="buku-stok">' +
          '<div>' +
            '<div class="buku-stok-angka">' + item.stok + '</div>' +
            '<div class="buku-stok-label">stok tersedia</div>' +
          '</div>' +
          '<span class="badge ' + badgeClass + '">' + badgeTeks + '</span>' +
        '</div>' +
      '</div>';

    grid.appendChild(card);
  }
}


// ---- TABEL STOK ----
function renderTabelStok(data) {
  var tbody = document.getElementById('tabelStok');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (data.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="9" style="text-align:center; padding:30px; color:#6B7A99">' +
      'Tidak ada data yang cocok.</td></tr>';
    return;
  }

  for (var i = 0; i < data.length; i++) {
    var item = data[i];

    // Gambar mini untuk tabel
    var coverTabel;
    if (item.cover) {
      coverTabel =
        '<img src="' + item.cover + '" ' +
        'class="cover-mini" ' +
        'onerror="this.style.display=\'none\'; ' +
          'this.nextElementSibling.style.display=\'flex\'">' +
        '<div class="cover-mini-placeholder" style="display:none">📚</div>';
    } else {
      coverTabel = '<div class="cover-mini-placeholder">📚</div>';
    }

    var badgeClass, badgeTeks;
    if (item.stok > 300) {
      badgeClass = 'badge-hijau';  badgeTeks = 'Cukup';
    } else if (item.stok > 150) {
      badgeClass = 'badge-kuning'; badgeTeks = 'Sedang';
    } else {
      badgeClass = 'badge-merah';  badgeTeks = 'Rendah';
    }

    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + coverTabel + '</td>' +
      '<td>' + item.kodeLokasi + '</td>' +
      '<td><strong>' + item.kodeBarang + '</strong></td>' +
      '<td>' + item.namaBarang + '</td>' +
      '<td>' + item.jenisBarang + '</td>' +
      '<td style="text-align:center">' + item.edisi + '</td>' +
      '<td style="text-align:center"><strong>' + item.stok + '</strong></td>' +
      '<td><span class="badge ' + badgeClass + '">' + badgeTeks + '</span></td>' +
      '<td>' +
        '<button class="btn-hapus" onclick="hapusStok(' + i + ')">🗑️ Hapus</button>' +
      '</td>';

    tbody.appendChild(tr);
  }
}


// ---- FILTER PENCARIAN ----
function filterStok() {
  var keyword = document.getElementById('inputCariStok').value
    .toLowerCase().trim();

  // Filter array dataBahanAjar
  var hasilFilter = [];
  for (var i = 0; i < dataBahanAjar.length; i++) {
    var item = dataBahanAjar[i];
    var cocok =
      item.namaBarang.toLowerCase().includes(keyword) ||
      item.kodeBarang.toLowerCase().includes(keyword) ||
      item.kodeLokasi.toLowerCase().includes(keyword);

    if (cocok) {
      hasilFilter.push(item);
    }
  }

  renderStok(hasilFilter);
}


// ---- TAMBAH STOK ----
// ---- PREVIEW GAMBAR SAAT DIPILIH ----
function previewCover(event) {
  var file = event.target.files[0]; // ambil file yang dipilih

  // Validasi: harus file gambar
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('File harus berupa gambar (JPG, PNG, dll)');
    return;
  }

  // Validasi ukuran: maksimal 2MB
  // file.size satuannya bytes, jadi 2MB = 2 * 1024 * 1024
  if (file.size > 2 * 1024 * 1024) {
    alert('Ukuran gambar maksimal 2MB!');
    event.target.value = ''; // reset input
    return;
  }

  // FileReader: membaca isi file menjadi URL base64
  // base64 = format teks yang mewakili data biner (gambar, dll)
  var reader = new FileReader();

  // Fungsi ini dipanggil otomatis setelah file selesai dibaca
  reader.onload = function(e) {
    var dataURL = e.target.result;
    // dataURL bentuknya: "data:image/jpeg;base64,/9j/4AAQ..."

    // Tampilkan preview
    var preview = document.getElementById('previewGambar');
    preview.src = dataURL;
    preview.style.display = 'block';

    // Sembunyikan teks petunjuk
    document.getElementById('teksUpload').style.display = 'none';

    // Tampilkan tombol hapus
    document.getElementById('btnHapusGambar').style.display = 'block';
  };

  // Mulai baca file sebagai Data URL
  reader.readAsDataURL(file);
}


// ---- HAPUS GAMBAR YANG SUDAH DIPILIH ----
function hapusGambar() {
  // Reset input file
  document.getElementById('inputGambar').value = '';

  // Sembunyikan preview
  var preview = document.getElementById('previewGambar');
  preview.src = '';
  preview.style.display = 'none';

  // Tampilkan kembali teks petunjuk
  document.getElementById('teksUpload').style.display = 'block';

  // Sembunyikan tombol hapus
  document.getElementById('btnHapusGambar').style.display = 'none';
}


// ---- TAMBAH STOK (versi baru dengan gambar) ----
function submitTambahStok(event) {
  event.preventDefault();

  // Ambil gambar dari preview
  // Kalau ada gambar → pakai src-nya (base64)
  // Kalau tidak ada → string kosong
  var preview = document.getElementById('previewGambar');
  var coverBaru = (preview.style.display !== 'none' && preview.src)
    ? preview.src
    : '';

  var itemBaru = {
    kodeLokasi: document.getElementById('inKodeLokasi').value.trim().toUpperCase(),
    kodeBarang: document.getElementById('inKodeBarang').value.trim().toUpperCase(),
    namaBarang: document.getElementById('inNamaBarang').value.trim(),
    jenisBarang: document.getElementById('inJenis').value,
    edisi: document.getElementById('inEdisi').value,
    stok: parseInt(document.getElementById('inStok').value),
    cover: coverBaru  // base64 atau kosong
  };

  // Tambahkan ke awal array
  dataBahanAjar.unshift(itemBaru);

  // Render ulang
  renderStok(dataBahanAjar);

  // Tutup modal & reset semua
  tutupModal('modalTambahStok');
  document.getElementById('formTambahStok').reset();
  hapusGambar(); // reset area gambar juga

  alert('✅ Stok baru berhasil ditambahkan!');
}


// ---- HAPUS STOK ----
function hapusStok(index) {
  var nama = dataBahanAjar[index].namaBarang;

  // Konfirmasi sebelum hapus
  var yakin = confirm('Hapus "' + nama + '" dari daftar?');
  if (!yakin) return;

  // splice(index, 1) = hapus 1 elemen di posisi index
  dataBahanAjar.splice(index, 1);

  renderStok(dataBahanAjar);
  alert('🗑️ Data berhasil dihapus.');
}