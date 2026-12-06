# Website Prediksi Konsumsi Listrik (Node.js + Express)

## Struktur
web_prediksi_js/
├── server.js          <- backend (Express, endpoint /api/predict)
├── lib/predict.js     <- logika model Random Forest + feature engineering
├── model/             <- letakkan model_rf.json dan scaler.json di sini
├── public/
│   ├── index.html     <- tampilan
│   ├── style.css
│   └── script.js      <- frontend (mengirim data ke backend)
└── package.json

## Cara menjalankan
1. Jalankan notebook Colab sampai sel "Export untuk Website JavaScript",
   lalu download model_rf.json dan scaler.json.
2. Letakkan keduanya di folder model/.
3. Buka folder proyek di VS Code, lalu di terminal:
   npm install (Download node.js jika belum)
   npm install express
   npm run dev          
5. Buka http://localhost:3000

Membutuhkan Node.js versi 18 atau lebih baru.
