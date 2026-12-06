// Logika model: memuat Random Forest dari JSON dan melakukan prediksi
const fs = require("fs");
const path = require("path");

const MODEL_PATH = path.join(__dirname, "..", "model", "model_rf.json");
const SCALER_PATH = path.join(__dirname, "..", "model", "scaler.json");

let forest = null;
let scaler = null;

function muatModel() {
  if (!fs.existsSync(MODEL_PATH) || !fs.existsSync(SCALER_PATH)) {
    throw new Error(
      "File model tidak ditemukan. Letakkan model_rf.json dan scaler.json (hasil export Google Colab) di folder 'model'."
    );
  }
  forest = JSON.parse(fs.readFileSync(MODEL_PATH, "utf-8"));
  scaler = JSON.parse(fs.readFileSync(SCALER_PATH, "utf-8"));
  console.log(`Model dimuat: ${forest.n_trees} pohon, ${scaler.feature_names.length} fitur`);
}

// Mengubah input pengguna menjadi fitur (sama persis dengan Feature Engineering di notebook)
function buatFitur(input) {
  const angka = (nilai, nama) => {
    const n = Number(nilai);
    if (nilai === "" || nilai === null || nilai === undefined || !Number.isFinite(n)) {
      throw new Error(`Kolom ${nama} harus berupa angka.`);
    }
    return n;
  };

  // Format waktu dari <input type="datetime-local">: "YYYY-MM-DDTHH:mm"
  const cocok = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(input.waktu || "");
  if (!cocok) throw new Error("Tanggal dan jam tidak valid.");
  const [, tahun, bulan, tanggal, jam] = cocok.map(Number);

  // getUTCDay(): 0 = Minggu. Diubah agar 0 = Senin (sama seperti pandas)
  const dayofweek = (new Date(Date.UTC(tahun, bulan - 1, tanggal)).getUTCDay() + 6) % 7;

  return {
    Temperature: angka(input.temperature, "Temperature"),
    Humidity: angka(input.humidity, "Humidity"),
    WindSpeed: angka(input.windspeed, "Wind Speed"),
    GeneralDiffuseFlows: angka(input.general_diffuse, "General Diffuse Flows"),
    DiffuseFlows: angka(input.diffuse, "Diffuse Flows"),
    dayofweek,
    month: bulan,
    is_weekend: dayofweek >= 5 ? 1 : 0,
    hour_sin: Math.sin((2 * Math.PI * jam) / 24),
    hour_cos: Math.cos((2 * Math.PI * jam) / 24),
  };
}

// MinMaxScaler: x_scaled = x * scale + min
function skalakan(fitur) {
  return scaler.feature_names.map((nama, i) => fitur[nama] * scaler.scale[i] + scaler.min[i]);
}

// Prediksi satu pohon: telusuri dari akar sampai daun
function prediksiPohon(pohon, x) {
  let node = 0;
  while (pohon.left[node] !== -1) {
    node = x[pohon.feature[node]] <= pohon.threshold[node] ? pohon.left[node] : pohon.right[node];
  }
  return pohon.value[node];
}

// Random Forest = rata-rata prediksi semua pohon
function prediksi(input) {
  const fitur = buatFitur(input);
  // scikit-learn memakai float32 saat membandingkan nilai dengan threshold
  const x = skalakan(fitur).map(Math.fround);
  let total = 0;
  for (const pohon of forest.trees) total += prediksiPohon(pohon, x);
  return { prediksi: total / forest.n_trees, fitur };
}

module.exports = { muatModel, prediksi };
