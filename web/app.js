let allPlayers = [];
let chartInstance = null;

// ==========================================
// 4 ALGORITMA UTAMA (Sesuai Pseudocode Tubes)
// ==========================================
function combinationIterative(n, r) {
  let steps = 1;
  if (r < 0 || r > n) return { result: 0n, steps };
  if (r === 0 || r === n) return { result: 1n, steps };

  if (r > n - r) {
    r = n - r;
    steps++;
  }

  let result = 1n;
  for (let i = 1; i <= r; i++) {
    steps++;
    result = (result * BigInt(n - i + 1)) / BigInt(i);
  }
  return { result, steps };
}

function combinationRecursive(n, r) {
  let steps = 0;
  function solve(currN, currR) {
    steps++;
    if (currR < 0 || currR > currN) return 0n;
    if (currR === 0 || currR === currN) return 1n;
    return solve(currN - 1, currR - 1) + solve(currN - 1, currR);
  }
  return { result: solve(n, r), steps };
}

function permutationIterative(n, r) {
  let steps = 1;
  if (r < 0 || r > n) return { result: 0n, steps };

  let result = 1n;
  for (let i = 0; i <= r - 1; i++) {
    steps++;
    result = result * BigInt(n - i);
  }
  return { result, steps };
}

function permutationRecursive(n, r) {
  let steps = 0;
  function solve(currN, currR) {
    steps++;
    if (currR < 0 || currR > currN) return 0n;
    if (currR === 0) return 1n;
    return BigInt(currN) * solve(currN - 1, currR - 1);
  }
  return { result: solve(n, r), steps };
}

// ==========================================
// PARSER & PENGOLAHAN DATA SKUAD FIFA
// ==========================================
function parseCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]);

  return lines.slice(1).map((line) => {
    const values = parseCSVLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = values[idx] || "";
    });
    return obj;
  });
}

async function loadSquadData() {
  const statusEl = document.getElementById("datasetStatus");
  const clubListEl = document.getElementById("clubList");

  try {
    const res = await fetch("../data_pemain/skuad_fifa.csv");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const csvText = await res.text();
    const raw = parseCSV(csvText);

    allPlayers = raw.map((row) => ({
      name: row.Name || row.name || row.player_name || "-",
      pos: row.Position || row.position || row.player_positions || "-",
      club: row.Club || row.club || row.club_name || "Tanpa Klub",
      ovr: parseInt(row.Overall || row.overall || row.overall_rating || "0", 10) || 0,
    }));

    // Isi <datalist> agar user bisa ketik maupun klik panah dropdown
    const clubs = [...new Set(allPlayers.map((p) => p.club))].sort((a, b) =>
      a.localeCompare(b)
    );
    clubListEl.innerHTML = clubs
      .map((club) => {
        const count = allPlayers.filter((p) => p.club === club).length;
        return `<option value="${club}">${count} pemain</option>`;
      })
      .join("");

    statusEl.textContent = `Total ${allPlayers.length.toLocaleString("id-ID")} pemain dimuat dari skuad_fifa.csv`;
    applyClubFilterAndSort(true);
  } catch (err) {
    statusEl.textContent =
      "Gagal membaca ../data_pemain/skuad_fifa.csv (Pastikan file ada & buka via Live Server)";
    console.error(err);
    runAnalysis();
  }
}

function applyClubFilterAndSort(isInitial = false) {
  const rawQuery = document.getElementById("clubInput").value.trim();
  const queryLower = rawQuery.toLowerCase();
  const sortMode = document.getElementById("sortSelect").value;

  // Cek apakah input cocok persis dengan nama klub atau pencarian parsial saat mengetik
  const exactClubPlayers = allPlayers.filter(
    (p) => p.club.toLowerCase() === queryLower
  );

  let filtered;
  if (!rawQuery) {
    filtered = [...allPlayers];
  } else if (exactClubPlayers.length > 0) {
    filtered = exactClubPlayers;
  } else {
    filtered = allPlayers.filter((p) =>
      p.club.toLowerCase().includes(queryLower)
    );
  }

  if (sortMode === "OVR_DESC") {
    filtered.sort((a, b) => b.ovr - a.ovr || a.name.localeCompare(b.name));
  } else if (sortMode === "NAME_ASC") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortMode === "POS_ASC") {
    filtered.sort((a, b) => a.pos.localeCompare(b.pos) || b.ovr - a.ovr);
  }

  const nInput = document.getElementById("nInput");
  const clubSizeNote = document.getElementById("clubSizeNote");

  if (!rawQuery) {
    if (!isInitial) nInput.value = 25;
    clubSizeNote.textContent = `Mode Semua Klub (Total ${filtered.length.toLocaleString("id-ID")} pemain tersedia)`;
  } else if (filtered.length > 0) {
    nInput.value = filtered.length;
    const labelKlub =
      exactClubPlayers.length > 0 ? exactClubPlayers[0].club : `Filter "${rawQuery}"`;
    clubSizeNote.textContent = `${labelKlub}: n otomatis diatur ke ${filtered.length} pemain`;
  } else {
    clubSizeNote.textContent = `Klub "${rawQuery}" tidak ditemukan`;
  }

  const tbody = document.getElementById("squadTableBody");
  const shownList = !rawQuery ? filtered.slice(0, 100) : filtered.slice(0, 200);
  document.getElementById("squadCount").textContent = !rawQuery
    ? `${shownList.length} dari ${filtered.length.toLocaleString("id-ID")}`
    : filtered.length;

  tbody.innerHTML =
    shownList.length > 0
      ? shownList
          .map(
            (p, i) => `
          <tr>
            <td>${i + 1}</td>
            <td><strong>${p.name}</strong></td>
            <td>${p.pos}</td>
            <td>${p.club}</td>
            <td>${p.ovr}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="5" style="text-align:center;color:#a69fb5;">Tidak ada pemain untuk kata kunci "${rawQuery}"</td></tr>`;

  runAnalysis();
}

// ==========================================
// BENCHMARK RUNNING TIME & GRAFIK
// ==========================================
function formatBigInt(val) {
  const str = val.toString();
  if (str.length <= 22) return BigInt(str).toLocaleString("id-ID");
  return `${str.slice(0, 10)}... (${str.length} digit)`;
}

function measureExecution(fn, n, r) {
  const sample = fn(n, r);
  const loops = sample.steps < 5000 ? 50 : 1;

  const t0 = performance.now();
  for (let i = 0; i < loops; i++) {
    fn(n, r);
  }
  const t1 = performance.now();

  return {
    result: sample.result,
    steps: sample.steps,
    timeMs: (t1 - t0) / loops,
  };
}

function runAnalysis() {
  const methodChoice = document.getElementById("methodSelect").value;
  const algoChoice = document.getElementById("algoTypeSelect").value;
  const n = parseInt(document.getElementById("nInput").value, 10) || 1;
  const r = parseInt(document.getElementById("rInput").value, 10) || 0;
  const safeGuard = document.getElementById("safeGuard").checked;

  document.getElementById("activeConfigBadge").textContent = `Input: n = ${n}, r = ${r}`;

  const rows = [];
  const measuredAtN = {};
  const includeComb = algoChoice === "BOTH" || algoChoice === "COMBINATION";
  const includePerm = algoChoice === "BOTH" || algoChoice === "PERMUTATION";
  const includeIter = methodChoice === "BOTH" || methodChoice === "ITERATIVE";
  const includeRec = methodChoice === "BOTH" || methodChoice === "RECURSIVE";

  if (includeComb && includeIter) {
    const res = measureExecution(combinationIterative, n, r);
    measuredAtN.combIter = res.timeMs;
    rows.push({
      caseName: "Kombinasi C(n, r)",
      method: "Iteratif",
      methodClass: "pill-iter",
      complexity: "O(min(r, n - r))",
      timeText: `${res.timeMs.toFixed(4)} ms`,
      stepsText: res.steps.toLocaleString("id-ID"),
      outputText: formatBigInt(res.result),
      status: "Selesai",
      statusClass: "pill-ok",
    });
  }

  if (includeComb && includeRec) {
    if (safeGuard && n > 28 && r > 0 && r < n) {
      measuredAtN.combRec = null;
      rows.push({
        caseName: "Kombinasi C(n, r)",
        method: "Rekursif",
        methodClass: "pill-rec",
        complexity: "O(2ⁿ)",
        timeText: "Dibatasi (n > 28)",
        stepsText: "> 2^28 panggilan",
        outputText: "-",
        status: "Dilewati (Safe Guard)",
        statusClass: "pill-skip",
      });
    } else {
      const res = measureExecution(combinationRecursive, n, r);
      measuredAtN.combRec = res.timeMs;
      rows.push({
        caseName: "Kombinasi C(n, r)",
        method: "Rekursif",
        methodClass: "pill-rec",
        complexity: "O(2ⁿ)",
        timeText: `${res.timeMs.toFixed(4)} ms`,
        stepsText: res.steps.toLocaleString("id-ID"),
        outputText: formatBigInt(res.result),
        status: "Selesai",
        statusClass: "pill-ok",
      });
    }
  }

  if (includePerm && includeIter) {
    const res = measureExecution(permutationIterative, n, r);
    measuredAtN.permIter = res.timeMs;
    rows.push({
      caseName: "Permutasi P(n, r)",
      method: "Iteratif",
      methodClass: "pill-iter",
      complexity: "O(r)",
      timeText: `${res.timeMs.toFixed(4)} ms`,
      stepsText: res.steps.toLocaleString("id-ID"),
      outputText: formatBigInt(res.result),
      status: "Selesai",
      statusClass: "pill-ok",
    });
  }

  if (includePerm && includeRec) {
    const res = measureExecution(permutationRecursive, n, r);
    measuredAtN.permRec = res.timeMs;
    rows.push({
      caseName: "Permutasi P(n, r)",
      method: "Rekursif",
      methodClass: "pill-rec",
      complexity: "O(r)",
      timeText: `${res.timeMs.toFixed(4)} ms`,
      stepsText: res.steps.toLocaleString("id-ID"),
      outputText: formatBigInt(res.result),
      status: "Selesai",
      statusClass: "pill-ok",
    });
  }

  document.getElementById("comparisonTableBody").innerHTML = rows
    .map(
      (row) => `
      <tr>
        <td><strong>${row.caseName}</strong></td>
        <td><span class="pill ${row.methodClass}">${row.method}</span></td>
        <td><code>${row.complexity}</code></td>
        <td class="time-highlight">${row.timeText}</td>
        <td>${row.stepsText}</td>
        <td>${row.outputText}</td>
        <td><span class="pill ${row.statusClass}">${row.status}</span></td>
      </tr>`
    )
    .join("");

  renderRunningTimeChart(n, r, methodChoice, algoChoice, safeGuard, measuredAtN);
}

function renderRunningTimeChart(maxN, targetR, methodChoice, algoChoice, safeGuard, measuredAtN) {
  const scaleType = document.getElementById("scaleSelect")?.value || "logarithmic";

  const capN =
    safeGuard && methodChoice !== "ITERATIVE" && algoChoice !== "PERMUTATION"
      ? Math.min(maxN, 28)
      : Math.min(maxN, 100);

  const startN = Math.max(1, Math.min(targetR, capN));
  const points = [];
  const step = Math.max(1, Math.floor((capN - startN) / 7));

  for (let curr = startN; curr <= capN; curr += step) {
    points.push(curr);
  }
  if (!points.includes(capN)) points.push(capN);

  const includeComb = algoChoice === "BOTH" || algoChoice === "COMBINATION";
  const includePerm = algoChoice === "BOTH" || algoChoice === "PERMUTATION";
  const includeIter = methodChoice === "BOTH" || methodChoice === "ITERATIVE";
  const includeRec = methodChoice === "BOTH" || methodChoice === "RECURSIVE";

  const normalizeVal = (ms) => {
    if (ms === null || ms === undefined) return null;
    return scaleType === "logarithmic" ? Math.max(ms, 0.0001) : ms;
  };

  const datasets = [];

  if (includeComb && includeIter) {
    datasets.push({
      label: "Kombinasi — Iteratif (ms)",
      data: points.map((x) => {
        const val = x === maxN ? measuredAtN.combIter : measureExecution(combinationIterative, x, Math.min(targetR, x)).timeMs;
        return normalizeVal(val);
      }),
      borderColor: "#e0b96d",
      backgroundColor: "#e0b96d",
      borderWidth: 2.5,
      pointRadius: 4,
      tension: 0.25,
    });
  }

  if (includeComb && includeRec) {
    datasets.push({
      label: "Kombinasi — Rekursif (ms)",
      data: points.map((x) => {
        if (safeGuard && x > 28) return null;
        const val = x === maxN ? measuredAtN.combRec : measureExecution(combinationRecursive, x, Math.min(targetR, x)).timeMs;
        return normalizeVal(val);
      }),
      borderColor: "#e57373",
      backgroundColor: "#e57373",
      borderWidth: 2.5,
      pointRadius: 4,
      tension: 0.25,
    });
  }

  if (includePerm && includeIter) {
    datasets.push({
      label: "Permutasi — Iteratif (ms)",
      data: points.map((x) => {
        const val = x === maxN ? measuredAtN.permIter : measureExecution(permutationIterative, x, Math.min(targetR, x)).timeMs;
        return normalizeVal(val);
      }),
      borderColor: "#8e7cc3",
      backgroundColor: "#8e7cc3",
      borderWidth: 2.5,
      pointRadius: 4,
      tension: 0.25,
    });
  }

  if (includePerm && includeRec) {
    datasets.push({
      label: "Permutasi — Rekursif (ms)",
      data: points.map((x) => {
        const val = x === maxN ? measuredAtN.permRec : measureExecution(permutationRecursive, x, Math.min(targetR, x)).timeMs;
        return normalizeVal(val);
      }),
      borderColor: "#64b5f6",
      backgroundColor: "#64b5f6",
      borderDash: [6, 4],
      borderWidth: 2.5,
      pointRadius: 4,
      tension: 0.25,
    });
  }

  const ctx = document.getElementById("runningTimeChart").getContext("2d");
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: points.map((x) => `n = ${x}`),
      datasets,
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      scales: {
        y: {
          type: scaleType,
          beginAtZero: scaleType === "linear",
          title: {
            display: true,
            text:
              scaleType === "logarithmic"
                ? "Running Time (ms) — Skala Logaritmik"
                : "Running Time (ms) — Skala Linear",
            color: "#a69fb5",
          },
          ticks: { color: "#a69fb5" },
          grid: { color: "#363240" },
        },
        x: {
          title: { display: true, text: "Input Size (n)", color: "#a69fb5" },
          ticks: { color: "#a69fb5" },
          grid: { color: "#363240" },
        },
      },
      plugins: {
        legend: { labels: { color: "#f3f1f7" } },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.raw).toFixed(4)} ms`,
          },
        },
      },
    },
  });
}

// Event Listeners
document.getElementById("clubInput").addEventListener("input", () => applyClubFilterAndSort(false));
document.getElementById("clearClubBtn").addEventListener("click", () => {
  document.getElementById("clubInput").value = "";
  applyClubFilterAndSort(false);
});
document.getElementById("sortSelect").addEventListener("change", () => applyClubFilterAndSort(false));
document.getElementById("methodSelect").addEventListener("change", runAnalysis);
document.getElementById("algoTypeSelect").addEventListener("change", runAnalysis);
document.getElementById("nInput").addEventListener("change", runAnalysis);
document.getElementById("rInput").addEventListener("change", runAnalysis);
document.getElementById("safeGuard").addEventListener("change", runAnalysis);
document.getElementById("scaleSelect").addEventListener("change", runAnalysis);
document.getElementById("runBtn").addEventListener("click", runAnalysis);

// Inisialisasi saat halaman dimuat
loadSquadData();