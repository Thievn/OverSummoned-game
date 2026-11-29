#!/usr/bin/env python3
"""Turn the ability roster written in markdown into data the game can read.

Source:  docs/ideas/card-abilities-roster.md   (by Grok, from Poppy Rose's design)
Output:  data/card-abilities.json

Nothing here touches data/rules.json. The stats in the roster are a proposal and stay a
proposal until Dean says otherwise, so they are written to a separate file under "proposed".

Run:  python3 tools/build_abilities.py [--check]
      --check validates and prints a report without writing.
"""
import json, re, sys, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "docs/ideas/card-abilities-roster.md")
RULES = os.path.join(ROOT, "data/rules.json")
OUT = os.path.join(ROOT, "data/card-abilities.json")

COST_BY_RARITY = {"common": 2, "uncommon": 3, "rare": 4, "epic": 5,
                  "legendary": 6, "absurd": 7, "unhinged": 8}
RAID_KEYWORDS = ["Breach", "Brace", "Plunder", "Patch", "Second Look"]
LANES = ["Haste", "Fortune", "Inky", "Scholar", "Double Haul"]


def num(v):
    return None if v in ("-", "—", "") else int(v)


def scaled(text):
    """Every number in the roster is written 'level1→level3'. Return them as pairs."""
    return [[int(a), int(b)] for a, b in re.findall(r"(\d+)→(\d+)", text)]


def split_effect(line):
    """'Boomerang. When this card leaves play...' -> title, text"""
    m = re.match(r"\s*([^.]{2,40})\.\s+(.*)", line.strip())
    if m:
        return m.group(1).strip(), m.group(2).strip()
    return None, line.strip()


def parse(md):
    heroes = []
    for block in re.split(r"\n### ", md)[1:]:
        name = block.split("\n", 1)[0].strip()
        meta = re.search(r"\*\*(\w+)\*\* · (\d) ◆ · Traits: (.+)", block)
        stats = re.search(r"\*\*Stats:\*\* ATK (\d+) · DEF (\d+) · HP (\d+) · "
                          r"SPD ([\d-]+) · LCK ([\d-]+) · Power (\d+) \(was (\d+)\)", block)
        rate = re.search(r"\*\*Ratings:\*\* Duel \*\*([SABCD])\*\* · Raid \*\*([SABCD])\*\* · "
                         r"Farm \*\*([SABCD])\*\* · Helper \*\*([SABCD])\*\*", block)
        sig = re.search(r"\*\*Signature: (.+?)\*\*\s*\((\w+)\)", block)
        flavour = re.search(r"\n\*\"(.+?)\"\*\n", block)
        duel = re.search(r"- \*\*Duel:\*\* (.+)", block)
        raid = re.search(r"- \*\*Raid:\*\* (.+)", block)
        farm = re.search(r"- \*\*Farm:\*\* (.+)", block)
        helper = re.search(r"- \*\*Helper \(([^)]+?) lane\):\*\* (.+)", block)
        # kind may carry a cost, e.g. "(Activated, ◆2)"
        lvl7 = re.search(r"\*\*Level 7: (.+?)\*\* \(([^)]+)\)\.?\s*(.*?)(?:\n\n|$)", block, re.S)
        awake = re.search(r"\*\*Level 10, Awakened: (.+?)\*\*\s*(.*?)(?:\n\n|$)", block, re.S)
        gear = re.search(r"\*\*Gear synergy:\*\*\s*(.+?)(?:\n\n|$)", block, re.S)
        if not (meta and stats and rate and sig and duel and raid and farm and helper):
            raise SystemExit(f"could not parse entry: {name}")

        a, d, hp, sp, lk, power, was = stats.groups()
        carried = ["attack", "defense", "health"]
        if num(sp) is not None:
            carried.append("speed")
        if num(lk) is not None:
            carried.append("luck")

        def eff(line):
            t, body = split_effect(line)
            return {"title": t, "text": body, "numbers": scaled(line)}

        heroes.append({
            "name": name,
            "rarity": meta.group(1).lower(),
            "duelCost": int(meta.group(2)),
            "traits": [t.strip() for t in re.split(r"\s*\+\s*", meta.group(3).strip(" *"))],
            "flavour": flavour.group(1) if flavour else None,
            "ratings": dict(zip(("duel", "raid", "farm", "helper"), rate.groups())),
            "carries": carried,
            "proposed": {"attack": int(a), "defense": int(d), "health": int(hp),
                         "speed": num(sp), "luck": num(lk),
                         "power": int(power), "powerWas": int(was)},
            "signature": {
                "name": sig.group(1), "kind": sig.group(2),
                "duel": eff(duel.group(1)), "raid": eff(raid.group(1)),
                "farm": eff(farm.group(1)),
                "helper": dict(eff(helper.group(2)), lane=helper.group(1)),
            },
            "level7": ({"name": lvl7.group(1),
                        "kind": lvl7.group(2).split(",")[0].strip(),
                        "cost": (lambda m: int(m.group(1)) if m else None)(
                            re.search(r"◆(\d+)", lvl7.group(2))),
                        "text": " ".join(lvl7.group(3).split())} if lvl7 else None),
            "awakened": ({"name": awake.group(1).rstrip("."),
                          "text": " ".join(awake.group(2).split())} if awake else None),
            "gear": " ".join(gear.group(1).split()) if gear else None,
        })
    return heroes


def check(heroes, rules):
    """Everything that must be true before this data is worth shipping."""
    H = {h["id"]: h for h in rules["heroes"]}
    byname = {h["name"]: i for i, h in H.items()}
    moves = rules["duel"]["moves"]
    problems, notes = [], []

    for h in heroes:
        n = h["name"]
        if n not in byname:
            problems.append(f"{n}: no hero with this name in rules.json")
            continue
        hid = byname[n]
        h["id"] = hid
        live = H[hid]
        p = h["proposed"]

        if h["rarity"] != live["rarity"]:
            problems.append(f"{n}: rarity {h['rarity']} but rules.json says {live['rarity']}")
        if h["duelCost"] != COST_BY_RARITY[h["rarity"]]:
            problems.append(f"{n}: duel cost {h['duelCost']} does not match its rarity")
        if p["attack"] + p["defense"] + p["health"] != p["power"]:
            problems.append(f"{n}: Power is not attack+defense+health")
        s = live["stats"]
        if s["attack"] + s["defense"] + s["health"] != p["powerWas"]:
            problems.append(f"{n}: 'was {p['powerWas']}' does not match the live stats")
        if hid not in moves:
            problems.append(f"{n}: no duel move in rules.json")
        elif moves[hid]["name"] != h["signature"]["name"]:
            problems.append(f"{n}: signature '{h['signature']['name']}' != move '{moves[hid]['name']}'")
        if h["signature"]["helper"]["lane"] not in LANES:
            problems.append(f"{n}: unknown helper lane {h['signature']['helper']['lane']}")
        for pair in h["signature"]["duel"]["numbers"]:
            if math.ceil(pair[0] * 1.5) != pair[1]:
                problems.append(f"{n}: {pair[0]}→{pair[1]} is not ceil(n*1.5)")
        if not any(k.lower() in h["signature"]["raid"]["text"].lower()
                   or k.lower() in (h["signature"]["raid"]["title"] or "").lower()
                   for k in RAID_KEYWORDS):
            notes.append(n)

    # her own rule (card-abilities.md): how complex a level 7 may be, by rarity
    allowed = {"common": ({"Passive"}, set()), "uncommon": ({"Passive", "Triggered"}, set()),
               "rare": ({"Passive", "Triggered", "Activated"}, {1, 2}),
               "epic": ({"Passive", "Triggered", "Activated"}, {2, 3}),
               "legendary": ({"Passive", "Triggered", "Activated"}, {3}),
               "absurd": ({"Passive", "Triggered", "Activated"}, {1, 2, 3}),
               "unhinged": ({"Passive", "Triggered", "Activated"}, {1, 2, 3})}
    breaks = []
    for h in heroes:
        l7 = h.get("level7")
        if not l7:
            continue
        kinds, costs = allowed[h["rarity"]]
        if l7["kind"] not in kinds:
            breaks.append(f"{h['name']} ({h['rarity']}): level 7 is {l7['kind']}, "
                          f"rarity allows {'/'.join(sorted(kinds))}")
        elif l7["kind"] == "Activated" and l7.get("cost") not in costs:
            breaks.append(f"{h['name']} ({h['rarity']}): Activated at "
                          f"\u25c6{l7.get('cost')}, rarity allows {sorted(costs)}")

    missing = [h["name"] for h in rules["heroes"] if h["name"] not in {x["name"] for x in heroes}]
    if missing:
        problems.append(f"heroes with no entry: {missing}")
    return problems, notes, breaks


def main():
    md = open(SRC, encoding="utf-8").read()
    rules = json.load(open(RULES, encoding="utf-8"))
    heroes = parse(md)
    problems, bespoke_raid, breaks = check(heroes, rules)

    print(f"parsed {len(heroes)} heroes")
    print(f"problems: {len(problems)}")
    for p in problems:
        print("  !", p)
    print(f"\nraid effects outside the five raid keywords: {len(bespoke_raid)} of {len(heroes)}")
    print("  these need their own engine support; see docs/ideas/card-abilities-review.md")
    print(f"\nlevel 7 abilities that break the rarity complexity rule: {len(breaks)}")
    for b in breaks:
        print("  -", b)

    if problems:
        raise SystemExit("not writing: fix the problems above first")
    if "--check" in sys.argv:
        return

    out = {
        "_comment": "Generated by tools/build_abilities.py from docs/ideas/card-abilities-roster.md. "
                    "Do not edit by hand. 'proposed' stats are a proposal and are NOT what the game "
                    "uses; the live stats remain in data/rules.json.",
        "source": "docs/ideas/card-abilities-roster.md",
        "lanes": LANES,
        "raidKeywords": RAID_KEYWORDS,
        "costByRarity": COST_BY_RARITY,
        "heroes": {h.pop("id"): h for h in heroes},
    }
    json.dump(out, open(OUT, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"\nwrote {OUT} ({os.path.getsize(OUT)//1024} KB)")


if __name__ == "__main__":
    main()
