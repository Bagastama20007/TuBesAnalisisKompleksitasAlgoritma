# Tugas Besar Analisis Kompleksitas Algoritma (AKA) — Kombinasi & Permutasi Starting Lineup FIFA

Aplikasi web interaktif untuk menganalisis dan membandingkan kompleksitas waktu (*running time*) antara algoritma **Iteratif** dan **Rekursif** dalam menghitung banyaknya kemungkinan susunan *starting lineup* sepak bola ($C(n, r)$ dan $P(n, r)$) menggunakan dataset **FIFA/Football Players Stats Dataset** (`bryanb/fifa-player-stats-database` — Kaggle).

## Anggota Kelompok YRM
* **Bagas Pratama | 103012500404**
* **Brillian Anugrah Pratama | 103012530019**
* **Haziq Muhammad Wirdas | 103012500033**

## Struktur Direktori
```text
tuBes_AKA/
├── algoritma/                  # Implementasi kode sumber algoritma dalam C++
│   ├── combination_iterative.cpp
│   ├── combination_recursive.cpp
│   ├── permutation_iterative.cpp
│   └── permutation_recursive.cpp
├── data_pemain/                # Dataset mentah FIFA & skrip pembersihan data
│   ├── ambil_skuad_fifa.py
│   ├── FIFA17_official_data.csv ... FIFA23_official_data.csv
│   ├── requirements.txt
│   └── skuad_fifa.csv
├── web/                        # Antarmuka web analisis & visualisasi grafik
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .gitignore
└── README.md