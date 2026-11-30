#!/usr/bin/env python3
"""Verifikasi klip: transkripsi audio lalu bandingkan dengan teks_arab di CSV."""
import base64, csv, json, os, re, subprocess, sys, urllib.error, urllib.request

ROOT = "/home/ranupanedev/Projects/midad-app"
CSV_PATH = os.path.join(ROOT, "tugas-TEMAN-wahdah2.csv")
MODEL = os.environ.get("VERIFY_MODEL", "gemini-3-flash-preview")
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"

DIAC = re.compile(r"[\u064B-\u065F\u0670\u06D6-\u06ED]")


FOLD = str.maketrans({"\u0623": "\u0627", "\u0625": "\u0627", "\u0622": "\u0627", "\u0671": "\u0627",
                      "\u0624": "\u0648", "\u0626": "\u064A", "\u0649": "\u064A"})


def norm(s):
    s = DIAC.sub("", s or "").replace("\u0640", "").translate(FOLD)
    s = re.sub(r"[^\u0621-\u064A\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def transcribe(path):
    pcm = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "1", "-ar", "16000",
                          "-f", "wav", "-"], capture_output=True, check=True).stdout
    body = {
        "contents": [{"parts": [
            {"text": "Transkripsikan audio Arab ini apa adanya, tanpa diakritik, tanpa tambahan."},
            {"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(pcm).decode()}},
        ]}],
        "generationConfig": {"temperature": 0},
    }
    req = urllib.request.Request(URL, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json",
                                          "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
    with urllib.request.urlopen(req, timeout=120) as r:
        j = json.loads(r.read())
    return "".join(p.get("text", "") for p in j["candidates"][0]["content"]["parts"])


def main(nums):
    rows = list(csv.DictReader(open(CSV_PATH, encoding="utf-8-sig")))
    sel = [r for r in rows if r["nomor"] in nums] if nums else [r for r in rows if r["selesai"].strip().lower() == "ya"]
    ok = 0
    for r in sel:
        p = os.path.join(ROOT, "hasil-teman", r["file"])
        if not os.path.exists(p):
            print(f"{r['nomor']:>3} {r['file']:<20} TIDAK ADA FILE")
            continue
        try:
            tr = transcribe(p)
        except urllib.error.HTTPError as e:
            print(f"{r['nomor']:>3} error {e.code}: {e.read().decode()[:150]}")
            continue
        a, b = norm(tr), norm(r["teks_arab"])
        good = a == b
        ok += good
        print(f"{r['nomor']:>3} {'COCOK ' if good else 'BEDA  '} {os.path.basename(r['file']):<16} "
              f"wajib={b!r} dengar={a!r}")
    print(f"\n{ok}/{len(sel)} cocok")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
