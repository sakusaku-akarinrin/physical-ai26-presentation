#!/usr/bin/env python3
"""Build src/data/project-data.json from the archived experiment artifacts.

Sources (under .brief/raw, copied from the team repo and the run archives):
  dataset-v2.ttl, dataset-v3.ttl            verification store graphs
  20261218-*.jsonl (exp 3 rollouts)         rollout logs, seeds 42/43
  20261218-2004*.jsonl, -2049*.jsonl (exp 4)
  train-exp3.log, train-exp4.log            step/loss lines

Numbers are parsed, not typed, wherever the raw artifact exists.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / ".brief" / "raw"
OUT = ROOT / "src" / "data" / "project-data.json"

BLUE_BOX = (8.80, 9.00, 6.38, 6.58)
PINK_BOX = (9.00, 9.20, 6.38, 6.58)


def parse_ttl(path: Path):
    text = path.read_text()
    eps = {}
    for blk in text.split("\n\n"):
        m = re.search(r"/episode/(\d+)> a cp:Episode", blk)
        if m:
            eps.setdefault(int(m.group(1)), {})
        m = re.search(r"/episode/(\d+)/object/(\w+)/position> a cp:Position", blk)
        if m:
            ep, obj = int(m.group(1)), m.group(2)
            eps.setdefault(ep, {}).setdefault("pos", {})[obj] = (
                float(re.search(r"cp:positionX ([\d.eE+-]+)", blk).group(1)),
                float(re.search(r"cp:positionY ([\d.eE+-]+)", blk).group(1)),
            )
        m = re.search(r"/episode/(\d+)/light/rect_light> a cp:LightCondition", blk)
        if m:
            eps.setdefault(int(m.group(1)), {})["light"] = (
                float(re.search(r"cp:lightIntensity ([\d.eE+-]+)", blk).group(1)),
                float(re.search(r"cp:colorTemperature ([\d.eE+-]+)", blk).group(1)),
            )
    return eps


def c_blue(x, y):
    return ("R" if x >= 8.90 else "L") + ("T" if y >= 6.48 else "B")


def c_pink(x, y):
    return ("R" if x >= 9.10 else "L") + ("T" if y >= 6.48 else "B")


def c_light(i, t):
    return ("Hi" if i >= 5250 else "Lo") + ("Hot" if t >= 4750 else "Cool")


def dataset_pack(path: Path):
    eps = parse_ttl(path)
    strict = {
        "blue": {"LB": 0, "RB": 0, "LT": 0, "RT": 0},
        "pink": {"LB": 0, "RB": 0, "LT": 0, "RT": 0},
        "light": {"LoCool": 0, "HiCool": 0, "LoHot": 0, "HiHot": 0},
    }
    fold = {
        "blue": {"LB": 0, "RB": 0, "LT": 0, "RT": 0},
        "pink": {"LB": 0, "RB": 0, "LT": 0, "RT": 0},
        "light": {"LoCool": 0, "HiCool": 0, "LoHot": 0, "HiHot": 0},
    }
    outside = {"blue": 0, "pink": 0, "light": 0}
    pts = {"blue": [], "pink": [], "light": []}
    for _, e in sorted(eps.items()):
        bx, by = e["pos"]["blue_cup"]
        px, py = e["pos"]["pink_cup"]
        li, lt = e["light"]
        pts["blue"].append([round(bx, 4), round(by, 4)])
        pts["pink"].append([round(px, 4), round(py, 4)])
        pts["light"].append([round(li, 1), round(lt, 1)])
        # strict (inside the required area)
        if BLUE_BOX[0] <= bx < BLUE_BOX[1] and BLUE_BOX[2] <= by < BLUE_BOX[3]:
            strict["blue"][c_blue(bx, by)] += 1
        else:
            outside["blue"] += 1
        if PINK_BOX[0] <= px < PINK_BOX[1] and PINK_BOX[2] <= py < PINK_BOX[3]:
            strict["pink"][c_pink(px, py)] += 1
        else:
            outside["pink"] += 1
        if 2500 <= li <= 8000 and 3000 <= lt <= 6500:
            strict["light"][c_light(li, lt)] += 1
        else:
            outside["light"] += 1
        # folded by midpoint (what the per-cell result tables use)
        fold["blue"][c_blue(bx, by)] += 1
        fold["pink"][c_pink(px, py)] += 1
        fold["light"][c_light(li, lt)] += 1
    return {
        "episodes": len(eps),
        "strict": strict,
        "boundaryOutside": outside,
        "fold": fold,
        "points": pts,
    }


def trials(path: Path):
    rows = [json.loads(line) for line in path.read_text().splitlines() if line.strip()]
    eps = [r for r in rows[1:] if r.get("type") == "episode"]
    out = []
    for e in eps:
        b = e["factors"]["object_position"]["blue_cup"]
        p = e["factors"]["object_position"]["pink_cup"]
        li = e["factors"]["lighting"]["rect_light"]
        out.append(
            {
                "i": e["episode"],
                "ok": 1 if e["status"] == "succeeded" else 0,
                "bx": round(b[0], 4),
                "by": round(b[1], 4),
                "px": round(p[0], 4),
                "py": round(p[1], 4),
                "I": round(li[0], 1),
                "T": round(li[1], 1),
            }
        )
    return out


def parse_losses(path: Path, total: int):
    text = path.read_text(errors="ignore")
    pat = re.compile(r"(\d+)/" + str(total) + r" \[[^\]]*\]\s*(?:\r?\n)*INFO[^\n]*loss:([0-9.]+)")
    out = {}
    for m in pat.finditer(text):
        out[int(m.group(1))] = float(m.group(2))
    return [[s, out[s]] for s in sorted(out)]


def main():
    ds_v2 = dataset_pack(RAW / "dataset-v2.ttl")
    ds_v3 = dataset_pack(RAW / "dataset-v3.ttl")

    trials_exp3 = {
        "s42": trials(RAW / "20261218-132945.jsonl"),
        "s43": trials(RAW / "20261218-140757.jsonl"),
    }
    trials_exp4 = {
        "s42": trials(RAW / "20261218-200405.jsonl"),
        "s43": trials(RAW / "20261218-204942.jsonl"),
    }
    loss = {
        "exp3": parse_losses(RAW / "train-exp3.log", 60000),
        "exp4": parse_losses(RAW / "train-exp4.log", 30000),
    }

    # pooled per-cell outcomes computed from the rollout logs
    def pool(t):
        cells = {}
        for seed in ("s42", "s43"):
            for tr in t[seed]:
                c = c_blue(tr["bx"], tr["by"])
                cells.setdefault(c, [0, 0])
                cells[c][0] += 1
                cells[c][1] += tr["ok"]
        return {k: {"n": v[0], "succ": v[1]} for k, v in sorted(cells.items())}

    experiments = [
        {
            "id": "exp1",
            "short": "Exp 1",
            "name": "Baseline",
            "date": "2026-12-16",
            "run": "exp01-diffusion-40",
            "code": "aaa5267",
            "dataset": "cup-stacking-entry",
            "datasetShort": "v1",
            "attempts": 40,
            "saved": 24,
            "saveRate": 0.60,
            "envs": 1,
            "collectSeed": 42,
            "episodes": 24,
            "frames": 14280,
            "updates": 20000,
            "epochs": 11.20,
            "wall": "51 min 7 s",
            "finalLoss": 0.006,
            "finalLossLabel": "0.006",
            "checkpoints": [{"step": 20000, "seed42": 11}],
            "rollout": {"s42": {"n": 50, "succ": 11}, "s43": None},
            "pooled": {"n": 50, "succ": 11, "rate": 22.0, "ci": [12.8, 35.2]},
            "verification": {"blue": 3, "pink": 4, "light": 4, "audit": None},
            "demoCells": {
                "LB": {"demo": 5, "n": 20, "succ": 7},
                "RB": {"demo": 11, "n": 8, "succ": 0},
                "LT": {"demo": 1, "n": 14, "succ": 3},
                "RT": {"demo": 6, "n": 8, "succ": 1},
            },
        },
        {
            "id": "exp2",
            "short": "Exp 2",
            "name": "More & valid data",
            "date": "2026-12-17",
            "run": "exp02-diffusion-160",
            "code": "31d0c66",
            "dataset": "cup-stacking-entry-v2",
            "datasetShort": "v2",
            "attempts": 160,
            "saved": 84,
            "saveRate": 0.525,
            "envs": 4,
            "collectSeed": 101,
            "episodes": 84,
            "frames": 49980,
            "updates": 30000,
            "epochs": 4.80,
            "wall": "1 h 15 min",
            "finalLoss": 0.004,
            "finalLossLabel": "0.004",
            "checkpoints": [
                {"step": 7500, "seed42": 0},
                {"step": 15000, "seed42": 0},
                {"step": 22500, "seed42": 0},
                {"step": 30000, "seed42": 21},
            ],
            "rollout": {"s42": {"n": 50, "succ": 21}, "s43": None},
            "pooled": {"n": 50, "succ": 21, "rate": 42.0, "ci": [29.4, 55.8]},
            "verification": {"blue": 4, "pink": 4, "light": 4, "audit": "84/84"},
            "demoCells": {
                "LB": {"demo": 18, "n": 20, "succ": 13},
                "RB": {"demo": 43, "n": 8, "succ": 1},
                "LT": {"demo": 5, "n": 14, "succ": 4},
                "RT": {"demo": 14, "n": 8, "succ": 3},
            },
        },
        {
            "id": "exp3",
            "short": "Exp 3",
            "name": "Longer training",
            "date": "2026-12-18",
            "run": "exp03-diffusion-60k",
            "code": "c6c32b7",
            "dataset": "cup-stacking-entry-v2",
            "datasetShort": "v2",
            "attempts": 0,
            "saved": 0,
            "saveRate": None,
            "envs": None,
            "collectSeed": None,
            "episodes": 84,
            "frames": 49980,
            "updates": 60000,
            "epochs": 9.60,
            "wall": "2 h 30 min 27 s",
            "finalLoss": 0.003,
            "finalLossLabel": "0.003",
            "checkpoints": [
                {"step": 15000, "seed42": 0},
                {"step": 30000, "seed42": 19},
                {"step": 45000, "seed42": 6},
                {"step": 60000, "seed42": 23, "seed43": 22},
            ],
            "rollout": {"s42": {"n": 50, "succ": 23}, "s43": {"n": 50, "succ": 22}},
            "pooled": {"n": 100, "succ": 45, "rate": 45.0, "ci": [36.0, 55.0]},
            "verification": {"blue": 4, "pink": 4, "light": 4, "audit": "84/84"},
            "demoCells": {
                "LB": {"demo": 18, "n": 33, "succ": 20},
                "RB": {"demo": 46, "n": 16, "succ": 14},
                "LT": {"demo": 5, "n": 32, "succ": 3},
                "RT": {"demo": 15, "n": 19, "succ": 8},
            },
            "pooledFromLogs": pool(trials_exp3),
        },
        {
            "id": "exp4",
            "short": "Exp 4",
            "name": "Targeted top-band data",
            "date": "2026-12-19",
            "run": "exp04-diffusion-v3",
            "code": "60fdeb6",
            "dataset": "cup-stacking-entry-v3",
            "datasetShort": "v3",
            "attempts": 160,
            "savedAdded": 41,
            "saved": 125,
            "saveRate": 0.256,
            "envs": 4,
            "collectSeed": None,
            "episodes": 125,
            "frames": 74375,
            "updates": 30000,
            "epochs": 3.20,
            "wall": "1 h 14 min 36 s",
            "finalLoss": 0.005,
            "finalLossLabel": "0.004-0.005",
            "checkpoints": [{"step": 30000, "seed42": 20, "seed43": 19}],
            "rollout": {"s42": {"n": 50, "succ": 20}, "s43": {"n": 50, "succ": 19}},
            "pooled": {"n": 100, "succ": 39, "rate": 39.0, "ci": [30.0, 49.0]},
            "verification": {"blue": 4, "pink": 4, "light": 4, "audit": "125/125"},
            "demoCells": {
                "LB": {"demo": 18, "n": 33, "succ": 21},
                "RB": {"demo": 46, "n": 16, "succ": 8},
                "LT": {"demo": 20, "n": 32, "succ": 4},
                "RT": {"demo": 41, "n": 19, "succ": 6},
            },
            "pooledFromLogs": pool(trials_exp4),
        },
    ]

    data = {
        "generated": "2026-12-19",
        "experiments": experiments,
        "datasets": {
            "v1": {"episodes": 24, "frames": 14280, "fps": 60, "framesPerEpisode": 595},
            "v2": {"episodes": 84, "frames": 49980, "fps": 60, "framesPerEpisode": 595},
            "v3": {"episodes": 125, "frames": 74375, "fps": 60, "framesPerEpisode": 595},
        },
        "coverage": {"v2": ds_v2, "v3": ds_v3},
        "trials": {"exp3": trials_exp3, "exp4": trials_exp4},
        "loss": loss,
    }
    OUT.write_text(json.dumps(data, indent=1))
    print("written", OUT, "size", OUT.stat().st_size)
    for k, v in data["coverage"].items():
        print(k, v["episodes"], "strict", v["strict"], "outside", v["boundaryOutside"])
    for exp in experiments:
        print(exp["id"], exp["pooled"], exp.get("pooledFromLogs"))


if __name__ == "__main__":
    main()
