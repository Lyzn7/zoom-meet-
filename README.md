# Website Redirect Meeting Zoom

Website statis untuk GitHub Pages. Sebelum waktu target, halaman menampilkan hitung mundur dan pesan belum tersedia. Saat target tercapai, halaman menampilkan tombol untuk masuk ke Zoom dan menyalin link.

## Konfigurasi

Edit `config.js` langsung dari GitHub:

```js
window.MEETING_CONFIG = {
  target: "2026-12-20T08:00:00+07:00",
  zoomUrl: "https://zoom.us/",
  beforeTitle: "Meeting Zoom belum tersedia",
  beforeMessage: "Link akan tersedia pada waktu yang telah ditentukan.",
  availableTitle: "Meeting Zoom sudah tersedia",
  availableMessage: "Silakan akses link Zoom di bawah ini.",
};
```

- `target` menggunakan format ISO 8601 dengan zona WIB: `+07:00`.
- `zoomUrl` adalah tautan room meeting Zoom.
- `beforeTitle` dan `beforeMessage` muncul sebelum waktu target.
- `availableTitle` dan `availableMessage` muncul saat atau sesudah waktu target.

## Dashboard admin

1. Setiap admin membuat fine-grained personal access token untuk repository ini dengan izin **Contents: Read and write**.
2. Buka halaman `/admin.html`, masukkan token pada kolom **Token GitHub**, lalu ubah jadwal atau link.
3. Pilih **Simpan perubahan**. Token hanya digunakan dari tab aktif dan tidak disimpan ke repository atau penyimpanan browser.
4. Dashboard membaca SHA terkini `config.js`, lalu mengirim update dan commit ke branch `main`. GitHub Pages menerbitkan perubahan dari branch tersebut.

Dashboard hanya menyediakan form untuk mengubah `config.js`. Izin token berlaku untuk isi repository, bukan dibatasi ke satu file. GitHub Pages bersifat publik meski source repository privat; token yang dimasukkan tetap dapat terlihat di browser admin tersebut selama digunakan.

## Deploy ke GitHub Pages

Di pengaturan repository, buka **Settings → Pages**, pilih branch `main` dan folder root sebagai publishing source. Push ke branch tersebut akan memicu pembaruan Pages.
