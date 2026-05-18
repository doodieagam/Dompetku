// ================================
// DATA — Load dari Local Storage
// ================================
const dataTersimpan = localStorage.getItem("transaksi");

let transaksi = dataTersimpan
  ? JSON.parse(dataTersimpan)
  : [
      { id: 1, nama: "Top Up BCA",       tanggal: "Hari ini, 08:30",  jumlah: 500000, tipe: "income"  },
      { id: 2, nama: "Transfer ke Rina", tanggal: "Kemarin, 14:15",   jumlah: 200000, tipe: "expense" },
      { id: 3, nama: "Transfer ke Bima", tanggal: "Kemarin, 13:05",   jumlah: 100000, tipe: "expense" },
      { id: 4, nama: "Top Up BCA",       tanggal: "Kemarin, 05:50",   jumlah: 50000,  tipe: "income"  }
    ];

const saldoAwal = 4250000;


// ================================
// FUNGSI — Simpan ke Local Storage
// ================================
function simpanData() {
  localStorage.setItem("transaksi", JSON.stringify(transaksi));
}


// ================================
// FUNGSI — Hitung saldo otomatis
// ================================
function hitungSaldo(daftarTransaksi) {
  let total = saldoAwal;
  for (let tx of daftarTransaksi) {
    if (tx.tipe === "income") {
      total += tx.jumlah;
    } else {
      total -= tx.jumlah;
    }
  }
  return total;
}


// ================================
// FUNGSI — Format angka ke Rupiah
// ================================
function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}


// ================================
// FUNGSI — Tampilkan saldo ke HTML
// ================================
function tampilkanSaldo() {
  const saldo = hitungSaldo(transaksi);
  document.querySelector(".balance-amount").textContent = formatRupiah(saldo);
}


// ================================
// FUNGSI — Tampilkan transaksi
//          di halaman Home (3 terbaru)
// ================================
function tampilkanTransaksi() {
  const container = document.getElementById("home-list");
  container.innerHTML = '<h3 class="section-title">Transaksi Terakhir</h3>';

  // Ambil 3 transaksi terbaru (dari belakang array)
  const terbaru = [...transaksi].reverse().slice(0, 3);

  if (terbaru.length === 0) {
    container.innerHTML += `
      <p style="color:rgba(255,255,255,0.3);font-size:13px;padding:20px 0;text-align:center">
        Belum ada transaksi
      </p>`;
    return;
  }

  terbaru.forEach(tx => {
    const icon  = tx.tipe === "income" ? "↓" : "↑";
    const kelas = tx.tipe === "income" ? "income" : "expense";
    const tanda = tx.tipe === "income" ? "+" : "-";
    container.innerHTML += `
      <div class="tx-item">
        <div class="tx-icon tx-${tx.tipe}">${icon}</div>
        <div class="tx-info">
          <p class="tx-name">${tx.nama}</p>
          <p class="tx-date">${tx.tanggal}</p>
        </div>
        <span class="tx-amount ${kelas}">${tanda}${tx.jumlah.toLocaleString("id-ID")}</span>
      </div>
    `;
  });
}


// ================================
// FUNGSI — Tampilkan riwayat
//          dengan filter
// ================================
function tampilkanRiwayat(filter = "semua") {
  const container = document.getElementById("riwayat-list");

  // Filter data
  const dataFiltered = filter === "semua"
    ? transaksi
    : transaksi.filter(tx => tx.tipe === filter);

  // Hitung ringkasan
  const totalMasuk = transaksi
    .filter(tx => tx.tipe === "income")
    .reduce((total, tx) => total + tx.jumlah, 0);

  const totalKeluar = transaksi
    .filter(tx => tx.tipe === "expense")
    .reduce((total, tx) => total + tx.jumlah, 0);

  document.getElementById("total-masuk").textContent = formatRupiah(totalMasuk);
  document.getElementById("total-keluar").textContent = formatRupiah(totalKeluar);

  // Judul sesuai filter
  const judulFilter = {
    semua: "Semua Transaksi",
    income: "Pemasukan",
    expense: "Pengeluaran"
  };

  container.innerHTML = `<h3 class="section-title">${judulFilter[filter]}</h3>`;

  if (dataFiltered.length === 0) {
    container.innerHTML += `
      <p style="color:rgba(255,255,255,0.3);font-size:13px;padding:20px 0;text-align:center">
        Tidak ada transaksi
      </p>`;
    return;
  }

  // Render pakai map + reverse (terbaru di atas)
  const htmlItems = [...dataFiltered].reverse().map(tx => {
    const icon  = tx.tipe === "income" ? "↓" : "↑";
    const kelas = tx.tipe === "income" ? "income" : "expense";
    const tanda = tx.tipe === "income" ? "+" : "-";
    return `
      <div class="tx-item">
        <div class="tx-icon tx-${tx.tipe}">${icon}</div>
        <div class="tx-info">
          <p class="tx-name">${tx.nama}</p>
          <p class="tx-date">${tx.tanggal}</p>
        </div>
        <span class="tx-amount ${kelas}">${tanda}${tx.jumlah.toLocaleString("id-ID")}</span>
      </div>
    `;
  });

  container.innerHTML += htmlItems.join("");
}


// ================================
// NAVIGASI — Pindah halaman
// ================================
function pindahHalaman(targetId) {
  document.querySelectorAll(".page").forEach(hal => hal.classList.remove("active"));
  document.getElementById(targetId).classList.add("active");

  // Update data riwayat saat buka halaman riwayat
  if (targetId === "page-riwayat") {
    tampilkanRiwayat();
    // Reset filter ke "semua"
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    document.querySelector('[data-filter="semua"]').classList.add("active");
  }
}


// ================================
// PROSES TRANSFER
// ================================
function prosesTransfer() {
  const penerima   = document.getElementById("input-penerima").value.trim();
  const jumlahInput = document.getElementById("input-jumlah").value;
  const jumlah     = parseInt(jumlahInput);
  const elError    = document.getElementById("error-transfer");
  const elSukses   = document.getElementById("sukses-transfer");

  // Reset pesan
  elError.classList.remove("tampil");
  elSukses.classList.remove("tampil");

  // Validasi 1 — penerima kosong
  if (penerima === "") {
    elError.textContent = "Nomor penerima tidak boleh kosong!";
    elError.classList.add("tampil");
    return;
  }

  // Validasi 2 — jumlah tidak valid
  if (isNaN(jumlah) || jumlah <= 0) {
    elError.textContent = "Masukkan jumlah transfer yang valid!";
    elError.classList.add("tampil");
    return;
  }

  // Validasi 3 — saldo tidak cukup
  const saldoSekarang = hitungSaldo(transaksi);
  if (jumlah > saldoSekarang) {
    elError.textContent = `Saldo tidak cukup! Saldo kamu: ${formatRupiah(saldoSekarang)}`;
    elError.classList.add("tampil");
    return;
  }

  // Semua validasi lolos — proses!
  transaksi.push({
    id: transaksi.length + 1,
    nama: "Transfer ke " + penerima,
    tanggal: "Hari ini",
    jumlah: jumlah,
    tipe: "expense"
  });

  simpanData();       // simpan ke Local Storage
  tampilkanSaldo();   // update saldo
  tampilkanTransaksi(); // update daftar home

  elSukses.textContent = `Transfer ${formatRupiah(jumlah)} ke ${penerima} berhasil!`;
  elSukses.classList.add("tampil");

  // Kosongkan input
  document.getElementById("input-penerima").value = "";
  document.getElementById("input-jumlah").value = "";
}


// ================================
// PROSES TOP UP
// ================================
function prosesTopUp() {
  const chipTerpilih = document.querySelector(".topup-chip.selected");
  const elError  = document.getElementById("error-topup");
  const elSukses = document.getElementById("sukses-topup");

  // Reset pesan
  elError.classList.remove("tampil");
  elSukses.classList.remove("tampil");

  // Validasi — belum pilih nominal
  if (!chipTerpilih) {
    elError.textContent = "Pilih nominal top up terlebih dahulu!";
    elError.classList.add("tampil");
    return;
  }

  // Ambil nominal dari teks chip
  // "Rp 100.000" → 100000
  const teksNominal = chipTerpilih.textContent;
  const nominal = parseInt(teksNominal.replace(/[^0-9]/g, ""));

  // Tambah transaksi
  transaksi.push({
    id: transaksi.length + 1,
    nama: "Top Up",
    tanggal: "Hari ini",
    jumlah: nominal,
    tipe: "income"
  });

  simpanData();
  tampilkanSaldo();
  tampilkanTransaksi();

  elSukses.textContent = `Top Up ${formatRupiah(nominal)} berhasil! Saldo telah diperbarui.`;
  elSukses.classList.add("tampil");

  // Reset chip yang dipilih
  document.querySelectorAll(".topup-chip").forEach(c => c.classList.remove("selected"));
}


// ================================
// EVENT LISTENERS
// ================================

// Tombol navigasi aksi cepat
document.querySelectorAll(".action-btn").forEach(tombol => {
  tombol.addEventListener("click", function() {
    pindahHalaman(tombol.getAttribute("data-target"));
  });
});

// Tombol kembali
document.querySelectorAll(".btn-back").forEach(tombol => {
  tombol.addEventListener("click", function() {
    pindahHalaman(tombol.getAttribute("data-target"));
  });
});

// Chip top up
document.querySelectorAll(".topup-chip").forEach(chip => {
  chip.addEventListener("click", function() {
    document.querySelectorAll(".topup-chip").forEach(c => c.classList.remove("selected"));
    chip.classList.add("selected");
  });
});

// Tombol transfer
document.getElementById("btn-transfer").addEventListener("click", prosesTransfer);

// Tombol top up
document.getElementById("btn-topup").addEventListener("click", prosesTopUp);

// Tombol filter riwayat
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", function() {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    tampilkanRiwayat(btn.getAttribute("data-filter"));
  });
});


// ================================
// INIT — Jalankan saat halaman siap
// ================================
tampilkanSaldo();
tampilkanTransaksi();
tampilkanRiwayat();


// ================================
// FUNGSI — Simulasi fetch data
//          dari server dummy
// ================================
async function fetchDataDummy() {
  // Tampilkan loading
  const container = document.getElementById("home-list");
  container.innerHTML = `
    <h3 class="section-title">Transaksi Terakhir</h3>
    <p style="color:rgba(255,255,255,0.3);font-size:13px;padding:20px 0;text-align:center">
      Memuat data...
    </p>`;

  try {
    // Fetch dari JSONPlaceholder — server dummy
    const response = await fetch("https://jsonplaceholder.typicode.com/todos?_limit=3");
    const data = await response.json();

    // Ubah format data dummy ke format transaksi kita
    const transaksiDummy = data.map((item, index) => ({
      id: 99 + index,
      nama: "Transaksi #" + item.id,
      tanggal: "Dari server",
      jumlah: item.id * 10000,
      tipe: item.completed ? "income" : "expense"
    }));

    console.log("Data dari server:", transaksiDummy);
    alert("Berhasil fetch " + transaksiDummy.length + " data dari server!");

  } catch (error) {
    console.log("Gagal fetch:", error);
    alert("Gagal mengambil data dari server!");
  } finally {
    // Ini selalu jalan, berhasil atau tidak
    tampilkanTransaksi(); // kembalikan tampilan normal
  }
}