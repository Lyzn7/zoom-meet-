# Website Redirect Meeting Zoom

Website statis tanpa database. Sebelum waktu target, halaman menampilkan hitung mundur dan pesan belum tersedia. Setelah waktu target, halaman menampilkan pesan akses meeting dan tombol menuju room Zoom.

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

## Deploy ke Vercel

1. Unggah folder proyek ke repository GitHub.
2. Masuk ke Vercel dan pilih **Add New Project**.
3. Pilih repository tersebut.
4. Karena ini website statis, gunakan pengaturan framework **Other**.
5. Deploy. Setiap perubahan pada `config.js` yang di-push ke branch utama akan otomatis redeploy.
