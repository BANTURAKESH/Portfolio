"""Rebuild the data behind Figure 1 (TDC leaderboards vs. SplitSentinel kNN-5 floors).

Parses the leaderboard table in the SplitSentinel README.

    python figures/make_data.py path/to/SplitSentinel/README.md
"""
import json
import re
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "data"

NAMES = {
    "caco2_wang": "Caco-2 permeability", "hia_hou": "Intestinal absorption (HIA)", "pgp_broccatelli": "P-gp inhibition",
    "lipophilicity_astrazeneca": "Lipophilicity", "solubility_aqsoldb": "Solubility (AqSolDB)", "bbb_martins": "Blood–brain barrier",
    "ppbr_az": "Plasma protein binding", "vdss_lombardo": "Volume of distribution", "cyp2c9_veith": "CYP2C9 inhibition",
    "cyp2d6_veith": "CYP2D6 inhibition", "cyp3a4_veith": "CYP3A4 inhibition", "cyp2c9_substrate_carbonmangels": "CYP2C9 substrate",
    "cyp2d6_substrate_carbonmangels": "CYP2D6 substrate", "cyp3a4_substrate_carbonmangels": "CYP3A4 substrate",
    "half_life_obach": "Half-life", "clearance_hepatocyte_az": "Clearance (hepatocyte)", "clearance_microsome_az": "Clearance (microsome)",
    "ld50_zhu": "Acute toxicity (LD50)", "herg": "hERG blockade", "ames": "Mutagenicity (Ames)", "dili": "Drug-induced liver injury",
}


def tdc(readme):
    s = Path(readme).read_text()
    block = s[s.index("| caco2_wang | mae"):s.index("<!-- leaderboard-table:end -->")]
    rows = []
    for line in block.strip().splitlines():
        c = [x.strip() for x in line.strip("|").split("|")]
        task = c[0].split()[0]
        if task.startswith("bioavailability"):  # its leaderboard page repeats the Pgp entries
            continue
        beat = lambda x: [int(v) for v in re.match(r"(\d+) of (\d+)", x).groups()]
        top = re.match(r"([\d.]+) \((.+)\)", c[9])
        rows.append(dict(id=task, name=NAMES[task], metric=c[1], null=float(c[2].split()[0]),
                         knn=float(c[3].split("±")[0]), knnBeat=beat(c[4]), knnShare=float(c[5]),
                         pc=float(c[6].split("±")[0]), pcBeat=beat(c[7]), pcShare=float(c[8]),
                         top=float(top[1]), topModel=top[2], median=float(c[10])))
    print("boards", len(rows), "entries beaten", sum(r["knnBeat"][0] for r in rows), "of", sum(r["knnBeat"][1] for r in rows))
    (OUT / "tdc.js").write_text(
        "/* TDC ADMET leaderboards vs. SplitSentinel kNN-5 floors (seeds 1-5). Source: github.com/BANTURAKESH/SplitSentinel "
        "README, leaderboard snapshot 2026-10-14. Bioavailability excluded (its page repeats the Pgp entries). */\n"
        "window.TDC=" + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ";\n")


if __name__ == "__main__":
    tdc(sys.argv[1])
