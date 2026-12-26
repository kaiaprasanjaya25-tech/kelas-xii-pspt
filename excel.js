// Tombol "Download Excel" (memakai data siswa dari script.js)
(() => {
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.id = "unduh";
  tombol.textContent = "Download Excel";
  document.querySelector("#siswa .scroll").insertAdjacentHTML("afterend", '<div class="row" id="baris-unduh"></div>');
  document.getElementById("baris-unduh").appendChild(tombol);

  // Library Excel baru dimuat saat tombol dipakai
  const muatLibrary = () => new Promise((ok, gagal) => {
    if (window.ExcelJS) return ok();
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js";
    s.onload = ok;
    s.onerror = () => { s.remove(); gagal(); };
    document.head.appendChild(s);
  });

  const warna = (cell, latar) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: latar } };
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
  };

  tombol.onclick = async () => {
    if (!D.length) { tombol.textContent = "Belum ada data siswa"; return; }
    tombol.disabled = true;
    tombol.textContent = "Menyiapkan...";
    try {
      await muatLibrary();
      const buku = new ExcelJS.Workbook();
      const lembar = buku.addWorksheet("Uang Wisuda");
      lembar.columns = [
        { header: "No", key: "no", width: 6 },
        { header: "Nama", key: "nama", width: 36 },
        { header: "Total Dibayar", key: "bayar", width: 20 },
        { header: "Tersisa", key: "sisa", width: 20 },
      ];
      D.forEach((s, i) => {
        const bayar = sum(s);
        const baris = lembar.addRow({ no: i + 1, nama: s.nama, bayar, sisa: bayar >= T ? "Lunas" : T - bayar });
        warna(baris.getCell("bayar"), bayar >= T ? "FF15803D" : "FFDC2626"); // hijau / merah
      });
      const total = D.reduce((a, s) => a + sum(s), 0);
      const akhir = lembar.addRow({ nama: "TOTAL", bayar: total, sisa: Math.max(34, D.length) * T - total });
      akhir.font = { bold: true };
      lembar.getRow(1).font = { bold: true };
      ["bayar", "sisa"].forEach((k) => (lembar.getColumn(k).numFmt = '"Rp"#,##0'));
      lembar.eachRow((r) => r.eachCell({ includeEmpty: true }, (c) => {
        const garis = { style: "thin" };
        c.border = { top: garis, left: garis, bottom: garis, right: garis };
      }));

      const file = new Blob([await buku.xlsx.writeBuffer()], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = "uang-wisuda-kelas-xii-pspt.xlsx";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      tombol.textContent = "Download Excel";
    } catch (e) {
      tombol.textContent = "Gagal, cek internet lalu coba lagi";
    }
    tombol.disabled = false;
  };
})();
