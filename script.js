
let merania = JSON.parse(localStorage.getItem("mojTlak")) || [];
let upravujem = null;

function nastavDatumCas() {
  const teraz = new Date();
  const datum = new Date(teraz.getTime() - teraz.getTimezoneOffset() * 60000);
  document.getElementById("datum").value = datum.toISOString().slice(0, 10);
  document.getElementById("cas").value = teraz.toTimeString().slice(0, 5);
}

function uloz() {
  const datum = document.getElementById("datum").value;
  const cas = document.getElementById("cas").value;
  const horny = Number(document.getElementById("horny").value);
  const dolny = Number(document.getElementById("dolny").value);
  const pulz = Number(document.getElementById("pulz").value);
  const poznamka = document.getElementById("poznamka").value.trim();

  if (!datum || !cas || !horny || !dolny || !pulz) {
    alert("Vyplň, prosím, dátum, čas, oba tlaky a pulz.");
    return;
  }

  if (horny < 50 || horny > 260 || dolny < 30 || dolny > 160 || pulz < 25 || pulz > 250) {
