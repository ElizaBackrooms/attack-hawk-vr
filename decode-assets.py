#!/usr/bin/env python3
"""Decode assets-b64/*.b64 -> assets/ and screenshots-b64/*.b64 -> screenshots/.
--verify checks SHA-256 against ASSETS-MANIFEST.json."""
import base64, hashlib, json, os, sys

root = os.path.dirname(os.path.abspath(__file__))
for src, dst in [("assets-b64", "assets"), ("screenshots-b64", "screenshots")]:
    s, d = os.path.join(root, src), os.path.join(root, dst)
    if not os.path.isdir(s):
        continue
    os.makedirs(d, exist_ok=True)
    for f in sorted(os.listdir(s)):
        if f.endswith(".b64"):
            data = base64.b64decode(open(os.path.join(s, f), "rb").read())
            open(os.path.join(d, f[:-4]), "wb").write(data)
    print(dst, len(os.listdir(d)), "files")

if "--verify" in sys.argv:
    man = json.load(open(os.path.join(root, "ASSETS-MANIFEST.json")))
    bad = 0
    for a in man["assets"]:
        p = os.path.join(root, "assets", a["asset"])
        ok = os.path.exists(p) and hashlib.sha256(open(p, "rb").read()).hexdigest() == a["sha256"]
        if not ok:
            bad += 1
            print("MISMATCH", a["asset"])
    print("verified", len(man["assets"]) - bad, "/", len(man["assets"]))
    sys.exit(1 if bad else 0)
