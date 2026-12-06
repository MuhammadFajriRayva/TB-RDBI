const express = require("express");
const path = require("path");
const { muatModel, prediksi } = require("./lib/predict");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Endpoint prediksi
app.post("/api/predict", (req, res) => {
  try {
    const hasil = prediksi(req.body);
    res.json({ prediksi: hasil.prediksi, fitur: hasil.fitur });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

try {
  muatModel();
  app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
} catch (err) {
  console.error("\n" + err.message + "\n");
  process.exit(1);
}
