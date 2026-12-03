
function noveID() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

let merania = JSON.parse(localStorage.getItem("mojTlak")) || [];
let upravujem = null;

// Doplnenie ID starším meraniam bez vymazania údajov
let trebaUlozit = false;

merania.forEach(m => {
  if (!m.id) {
    m.id = noveID();
    trebaUlozit = true;
  }
});

if (trebaUlozit) {
  localStorage.setItem("mojTlak", JSON.stringify(merania));
}

function nastavDatumCas() {
  const teraz = new Date();
  const miestnyCas = new Date(teraz.getTime() - teraz.getTimezoneOffset() * 60000);

  document.getElementById("datum").value =
    miestnyCas.toISOString().slice(0, 10);

  document.getElementById("cas").value =
    teraz.toTimeString().slice(0, 5);
}

function uloz() {
  const datum = document.getElementById("datum").value;
  const cas = document.getElementById("cas").value;
  const horny = Number(document.getElementById("horny").value);
  const dolny = Number(document.getElementById("dolny").value);
  const pulz = Number(document.getElementById("pulz").value);
  const poznamka = document.getElementById("poznamka").value.trim();

  if (!datum || !cas || !horny || !dolny || !pulz) {
    alert("Vyplň dátum, čas, SYS, DIA a pulz.");
    return;
  }

  if (
    horny < 50 || horny > 260 ||
    dolny < 30 || dolny > 160 ||
    pulz < 25 || pulz > 250
  ) {
    alert("Skontroluj zadané hodnoty.");
    return;
  }

  const zaznam = {
    id: upravujem || noveID(),
    datum,
    cas,
    horny,
    dolny,
    pulz,
    poznamka
  };

  if (upravujem === null) {
    merania.push(zaznam);
  } else {
    const index = merania.findIndex(m => m.id === upravujem);

    if (index === -1) {
      alert("Meranie sa nenašlo. Skús obnoviť aplikáciu.");
      return;
    }

    merania[index] = zaznam;
    upravujem = null;
  }

  localStorage.setItem("mojTlak", JSON.stringify(merania));

  document.getElementById("horny").value = "";
  document.getElementById("dolny").value = "";
  document.getElementById("pulz").value = "";
  document.getElementById("poznamka").value = "";

  nastavDatumCas();
  zobrazHistoriu();

  document.querySelector(".karta button").textContent = "Uložiť meranie";
}

function bezpecnyText(text) {
  return String(text ?? "").replace(/[&<>"']/g, znak => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[znak]);
}

function zobrazHistoriu() {
  const historia = document.getElementById("historia");

  if (!historia) return;

  if (!document.getElementById("exportTlacidla")) {
    const exportTlacidla = document.createElement("div");
    exportTlacidla.id = "exportTlacidla";
    exportTlacidla.style.display = "grid";
    exportTlacidla.style.gap = "10px";
    exportTlacidla.style.marginBottom = "20px";

    exportTlacidla.innerHTML = `
      <button type="button" id="pdfTlacidlo">Stiahnuť PDF</button>
      <button type="button" id="excelTlacidlo">Stiahnuť Excel</button>
    `;

    historia.parentElement.insertBefore(exportTlacidla, historia);

    document.getElementById("pdfTlacidlo")
      .addEventListener("click", stiahniPDF);

    document.getElementById("excelTlacidlo")
      .addEventListener("click", stiahniExcel);
  }

  if (merania.length === 0) {
    historia.innerHTML = "<p>Zatiaľ nemáš uložené žiadne merania.</p>";
    return;
  }

  historia.innerHTML = [...merania].reverse().map(m => `
    <div style="background:#fff7f9;padding:15px;margin-bottom:12px;border-radius:12px;">
      <strong>${bezpecnyText(m.datum)} | ${bezpecnyText(m.cas)}</strong>
      <p>SYS: ${bezpecnyText(m.horny)} mmHg</p>
      <p>DIA: ${bezpecnyText(m.dolny)} mmHg</p>
      <p>Pulz: ${bezpecnyText(m.pulz)}/min</p>
      <p>Poznámka: ${bezpecnyText(m.poznamka || "—")}</p>
      <button type="button" data-uprav="${bezpecnyText(m.id)}">Upraviť</button>
      <button type="button" data-vymaz="${bezpecnyText(m.id)}">Vymazať</button>
    </div>
  `).join("");

  historia.querySelectorAll("[data-uprav]").forEach(t => {
    t.addEventListener("click", () => upravZaznam(t.dataset.uprav));
  });

  historia.querySelectorAll("[data-vymaz]").forEach(t => {
    t.addEventListener("click", () => vymazZaznam(t.dataset.vymaz));
  });
}

function upravZaznam(id) {
  const m = merania.find(z => z.id === id);

  if (!m) {
    alert("Meranie sa nenašlo.");
    return;
  }

  document.getElementById("datum").value = m.datum;
  document.getElementById("cas").value = m.cas;
  document.getElementById("horny").value = m.horny;
  document.getElementById("dolny").value = m.dolny;
  document.getElementById("pulz").value = m.pulz;
  document.getElementById("poznamka").value = m.poznamka || "";

  upravujem = id;
  document.querySelector(".karta button").textContent = "Uložiť zmeny";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function vymazZaznam(id) {
  const m = merania.find(z => z.id === id);

  if (!m) {
    alert("Meranie sa nenašlo.");
    return;
  }

  if (!confirm("Naozaj chceš vymazať toto meranie?")) return;

  merania = merania.filter(z => z.id !== id);

  if (upravujem === id) {
    upravujem = null;
    document.querySelector(".karta button").textContent = "Uložiť meranie";
  }

  localStorage.setItem("mojTlak", JSON.stringify(merania));

  zobrazHistoriu();
}

function tabulkaHTML() {
  const riadky = merania.map(m => `
    <tr>
      <td>${bezpecnyText(m.datum)}</td>
      <td>${bezpecnyText(m.cas)}</td>
      <td>${bezpecnyText(m.horny)}</td>
      <td>${bezpecnyText(m.dolny)}</td>
      <td>${bezpecnyText(m.pulz)}</td>
      <td>${bezpecnyText(m.poznamka || "")}</td>
    </tr>
  `).join("");

  return `
    <h2>Prehľad meraní krvného tlaku</h2>
    <table border="1" cellpadding="8" cellspacing="0">
      <tr>
        <th>Dátum</th>
        <th>Čas</th>
        <th>SYS (mmHg)</th>
        <th>DIA (mmHg)</th>
        <th>Pulz</th>
        <th>Poznámka</th>
      </tr>
      ${riadky}
    </table>
  `;
}

function stiahniPDF() {
  if (!merania.length) {
    alert("Zatiaľ nemáš žiadne merania.");
    return;
  }

  const okno = window.open("", "_blank");

  if (!okno) {
    alert("Povoľ v prehliadači otváranie nových okien.");
    return;
  }

  okno.document.write(`
    <!DOCTYPE html>
    <html lang="sk">
    <head>
      <meta charset="UTF-8">
      <title>Moje merania tlaku</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h2 { color: #b76e83; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th { background: #f8e9ed; }
        th, td { padding: 7px; text-align: left; }
        @media print { button { display: none; } }
      </style>
    </head>
    <body>
      ${tabulkaHTML()}
      <p>Vytvorené v aplikácii Môj tlak</p>
      <button onclick="window.print()">Uložiť ako PDF / Tlačiť</button>
    </body>
    </html>
  `);

  okno.document.close();
}

function stiahniExcel() {
  if (!merania.length) {
    alert("Zatiaľ nemáš žiadne merania.");
    return;
  }

  const obsah = `
    <!DOCTYPE html>
    <html lang="sk">
    <head><meta charset="UTF-8"></head>
    <body>${tabulkaHTML()}</body>
    </html>
  `;

  const blob = new Blob(["\ufeff", obsah], {
    type: "application/vnd.ms-excel;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const odkaz = document.createElement("a");

  odkaz.href = url;
  odkaz.download = "moje-merania-tlaku.xls";
  odkaz.click();

  URL.revokeObjectURL(url);
}

nastavDatumCas();
zobrazHistoriu();
