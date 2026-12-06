const form = document.getElementById("form-prediksi");
const tombol = document.getElementById("tombol");
const kotakHasil = document.getElementById("hasil");
const kotakError = document.getElementById("error");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  kotakHasil.hidden = true;
  kotakError.hidden = true;
  tombol.disabled = true;
  tombol.textContent = "Memproses...";

  try {
    // Mengirim data form ke backend (Express)
    const data = Object.fromEntries(new FormData(form));
    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Terjadi kesalahan.");

    const angka = json.prediksi.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    kotakHasil.innerHTML = `Prediksi Total Konsumsi Listrik<b>${angka}</b>`;
    kotakHasil.hidden = false;
  } catch (err) {
    kotakError.textContent = err.message;
    kotakError.hidden = false;
  } finally {
    tombol.disabled = false;
    tombol.textContent = "Prediksi";
  }
});
