from pathlib import Path
import pandas as pd

work_dir = Path(__file__).resolve().parent

csv_files = [
    f for f in sorted(work_dir.glob("*.csv"))
    if f.name != "skuad_fifa.csv"
]

if not csv_files:
    raise FileNotFoundError(f"Tidak ada file CSV sumber di {work_dir}")

target = next((f for f in csv_files if "23" in f.stem.lower()), csv_files[0])
df = pd.read_csv(target)

name_col = next((c for c in ["Name", "name", "player_name"] if c in df.columns), None)
pos_col = next((c for c in ["Position", "position", "player_positions"] if c in df.columns), None)
club_col = next((c for c in ["Club", "club", "club_name"] if c in df.columns), None)
ovr_col = next((c for c in ["Overall", "overall", "overall_rating"] if c in df.columns), None)

if not name_col:
    raise ValueError(f"Kolom nama pemain tidak ditemukan di {target.name}. Kolom tersedia: {list(df.columns)}")

selected_cols = [c for c in [name_col, pos_col, club_col, ovr_col] if c is not None]
df_clean = df[selected_cols].dropna(subset=[name_col]).drop_duplicates().copy()

out_file = work_dir / "skuad_fifa.csv"
df_clean.to_csv(out_file, index=False)
print(f"Sumber: {target.name} -> Tersimpan {len(df_clean)} baris ke: {out_file}")