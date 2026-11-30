#!/usr/bin/env python3
"""Generator TTS + pemotong senyap untuk tugas-TEMAN-wahdah2.csv.

Subcommand:
  pending              daftar baris belum selesai, dikelompokkan per (suara, style)
  dry <voice>:<hash>   cetak gaya dan teks yang akan dikirim
  run <voice>:<hash>   satu permintaan TTS untuk satu grup, potong, simpan MP3
  part <voice>:<hash> <nomor,nomor>  seperti run, hanya baris yang disebut
  one <nomor>          satu klip = satu permintaan
  split <wav> <n>      uji pemotongan pada WAV yang sudah ada
"""
import array, base64, csv, hashlib, json, os, subprocess, sys, time, urllib.error, urllib.request, wave
from collections import defaultdict

ROOT = "/home/ranupanedev/Projects/midad-app"
CSV_PATH = os.path.join(ROOT, "tugas-TEMAN-wahdah2.csv")
COPY_PATH = os.path.join(ROOT, "hasil-teman/tugas-TEMAN-wahdah2-terisi.csv")
OUT_DIR = os.path.join(ROOT, "hasil-teman/audio/w02")
HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(HERE, "wav")
MODEL = "gemini-3.8-flash-tts"
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"

# parameter pemotongan (terkalibrasi pada sesi 2026-11-29/30)
FRAME_MS = 10
SIL_RMS = 420
D_MIN = 0.55
TRIM_RMS = 90
TRIM_HEAD = 0.06
TRIM_TAIL = 0.15
AMBIG_RATIO = 0.70
PAUSE_S = float(os.environ.get("PAUSE_S", "2.2"))


class Quota(Exception):
    pass


def key():
    k = os.environ.get("GEMINI_API_KEY", "")
    if not k:
        sys.exit("GEMINI_API_KEY tidak ada di environment")
    return k


def load_rows():
    with open(CSV_PATH, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def pending(rows):
    return [r for r in rows if r["selesai"].strip().lower() != "ya"]


def group_key(r):
    return (r["nama_suara_aistudio"], hashlib.md5(r["style_prompt"].encode()).hexdigest()[:6])


def parse_key(arg):
    voice, _, h = arg.rpartition(":")
    return (voice, h)


def groups(rows):
    g = defaultdict(list)
    for r in pending(rows):
        g[group_key(r)].append(r)
    for v in g.values():
        v.sort(key=lambda r: int(r["nomor"]))
    return dict(sorted(g.items(), key=lambda kv: (len(kv[1]), kv[0])))


def style_with_pause(style, n):
    if n == 1:
        return style
    return style + (
        f" The text contains {n} separate items; read them in the order given, one item at a time, "
        f"and leave a long, clearly audible silence of about {PAUSE_S:.0f} seconds between one item and the next. "
        "Do not read any number, label or punctuation name aloud, and do not join two items into one phrase.")


def call_tts(style, text, voice, tries=3):
    body = {
        "contents": [{"parts": [{"text": style + "\n\n" + text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
        },
    }
    req = urllib.request.Request(URL, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "x-goog-api-key": key()})
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                j = json.loads(r.read())
            parts = j["candidates"][0]["content"]["parts"]
            inline = next(p["inlineData"] for p in parts if "inlineData" in p)
            return base64.b64decode(inline["data"]), inline.get("mimeType", "")
        except urllib.error.HTTPError as e:
            raw = e.read().decode(errors="replace")
            if e.code == 429:
                delay = None
                try:
                    for d in json.loads(raw)["error"].get("details", []):
                        if "retryDelay" in d:
                            delay = d["retryDelay"]
                except Exception:
                    pass
                raise Quota(f"429 kuota habis, retryDelay={delay}")
            if e.code in (500, 503) and attempt + 1 < tries:
                time.sleep(5 * (attempt + 1))
                continue
            raise RuntimeError(f"HTTP {e.code}: {raw[:300]}")
        except (urllib.error.URLError, TimeoutError) as e:
            if attempt + 1 < tries:
                time.sleep(4 * (attempt + 1))
                continue
            raise RuntimeError(f"jaringan: {e}")
    raise RuntimeError("gagal setelah beberapa percobaan")


def save_wav(data, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)
    with wave.open(path, "rb") as w:
        return w.getframerate(), w.getnframes() / w.getframerate()


def read_mono(path):
    pcm = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "1", "-ar", "24000",
                          "-f", "s16le", "-"], capture_output=True, check=True).stdout
    a = array.array("h")
    a.frombytes(pcm)
    return 24000, a


def frames(a, rate, ms=FRAME_MS):
    n = max(1, int(rate * ms / 1000))
    out = []
    for i in range(0, len(a) - n + 1, n):
        seg = a[i:i + n]
        out.append((sum(v * v for v in seg) / n) ** 0.5)
    return out, n


def silence_runs(rms):
    runs, start = [], None
    for i, v in enumerate(rms):
        if v < SIL_RMS:
            if start is None:
                start = i
        else:
            if start is not None:
                runs.append((start, i))
                start = None
    if start is not None:
        runs.append((start, len(rms)))
    return runs


def pick_bounds(runs, n):
    f = FRAME_MS / 1000
    if n == 1:
        return [], None, [(s + (e - s) / 2, (e - s) * f) for s, e in runs]
    cand = [(s + (e - s) / 2, (e - s) * f) for s, e in runs if (e - s) * f >= D_MIN]
    if len(cand) < n - 1:
        return None, f"hanya {len(cand)} senyap >= {D_MIN}s, perlu {n-1}", cand
    chosen = sorted(sorted(cand, key=lambda c: -c[1])[:n - 1])
    smallest = min(c[1] for c in chosen)
    unused = [c for c in cand if c not in chosen and c[1] > AMBIG_RATIO * smallest]
    if unused:
        return None, (f"ambigu: {len(unused)} senyap tak terpakai > {AMBIG_RATIO:.2f}x "
                      f"senyap terpilih terkecil ({smallest:.2f}s)"), cand
    return [c[0] for c in chosen], None, cand


def trim(a, rate, from_frac=0.0, to_frac=1.0):
    n = len(a)
    seg = a[int(n * from_frac):int(n * to_frac)]
    rms, win = frames(seg, rate, 5)
    idx = [i for i, v in enumerate(rms) if v >= TRIM_RMS]
    if not idx:
        return seg
    start = max(0, idx[0] * win - int(rate * TRIM_HEAD))
    end = min(len(seg), (idx[-1] + 1) * win + int(rate * TRIM_TAIL))
    return seg[start:end]


def write_mp3(samples, rate, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".raw.wav"
    with wave.open(tmp, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(array.array("h", samples).tobytes())
    subprocess.run(["ffmpeg", "-v", "quiet", "-y", "-i", tmp, "-ac", "1", "-ar", "24000",
                    "-b:a", "48k", path], check=True)
    os.remove(tmp)
    return probe_dur(path)


def probe_dur(path):
    out = subprocess.run(["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", path],
                         capture_output=True, text=True, check=True).stdout
    return float(json.loads(out)["format"]["duration"])


def record(rows, tag):
    data, mime = call_tts(style_with_pause(rows[0]["style_prompt"], len(rows)),
                          "\n\n".join(r["teks_arab"] for r in rows), rows[0]["nama_suara_aistudio"])
    path = os.path.join(WORK, f"{tag}.wav")
    rate, dur = save_wav(data, path)
    print(f"  wav: {path} ({dur:.2f}s, mime={mime})")
    return path


def split_and_save(wav_path, rows):
    rate, samples = read_mono(wav_path)
    rms, _ = frames(samples, rate)
    bounds, err, cand = pick_bounds(silence_runs(rms), len(rows))
    print(f"  senyap >=0.3s: {[(round(c[0]*FRAME_MS/1000,2), round(c[1],2)) for c in cand if c[1] >= 0.3]}")
    if err:
        print(f"  GAGAL POTONG: {err}")
        return None
    total = len(samples)
    edges = [0] + [int(b * FRAME_MS / 1000 * rate) for b in bounds] + [total]
    done = []
    for i, r in enumerate(rows):
        seg = trim(samples, rate, edges[i] / total, edges[i + 1] / total)
        dest = os.path.join(OUT_DIR, os.path.basename(r["file"]))
        dur = write_mp3(seg, rate, dest)
        done.append((r, dest, dur))
        print(f"  {os.path.basename(dest):<20} {dur:5.2f}s  <- {r['teks_arab']}")
    return done


def mark_done(done, note):
    ids = {r["nomor"]: d for r, _, d in done}
    rows = load_rows()
    for r in rows:
        if r["nomor"] in ids:
            r["selesai"] = "ya"
            r["catatan_pembuat"] = (f"AI TTS {r['nama_suara_aistudio']}, MP3 mono 24 kHz 48 kbps, "
                                    f"{ids[r['nomor']]:.2f}s, {note}")
    fields = list(rows[0].keys())
    for p in (CSV_PATH, COPY_PATH):
        with open(p, "w", encoding="utf-8-sig", newline="") as f:
            w = csv.DictWriter(f, fieldnames=fields, quoting=csv.QUOTE_MINIMAL)
            w.writeheader()
            w.writerows(rows)


def cmd_pending():
    rows = load_rows()
    g = groups(rows)
    print(f"belum selesai: {len(pending(rows))} baris, {len(g)} grup")
    for (voice, h), rs in g.items():
        print(f"\n== {voice}:{h}  n={len(rs)}")
        for r in rs:
            print(f"   {r['nomor']:>3} {os.path.basename(r['file']):<16} {r['batch']:<4} {r['jenis']:<8} {r['teks_arab']}")


def cmd_run(arg, single=None, subset=None):
    rows = load_rows()
    if subset:
        rs = [r for r in rows if r["nomor"] in subset]
    elif single:
        rs = [r for r in rows if r["nomor"] == single]
        if not rs:
            sys.exit(f"nomor {single} tidak ada")
    else:
        rs = groups(rows).get(parse_key(arg))
        if not rs:
            sys.exit(f"grup {arg} tidak ada / sudah selesai")
    tag = single or f"{rs[0]['nama_suara_aistudio']}-{group_key(rs[0])[1]}" + (
        "-" + "-".join(r["nomor"] for r in rs) if subset else "")
    print(f"permintaan: {len(rs)} klip, suara {rs[0]['nama_suara_aistudio']}, tag {tag}")
    wav = record(rs, tag)
    done = split_and_save(wav, rs)
    if done:
        note = "satu permintaan batch, dipotong per senyap" if len(rs) > 1 else "satu permintaan untuk satu klip"
        mark_done(done, note + ", durasi diverifikasi ffprobe")
        print(f"  OK: {len(done)} klip tersimpan")


def cmd_split(wav_path, n):
    rate, samples = read_mono(wav_path)
    rms, _ = frames(samples, rate)
    bounds, err, cand = pick_bounds(silence_runs(rms), n)
    print("kandidat senyap >=0.3s:", [(round(c[0]*FRAME_MS/1000,2), round(c[1],2)) for c in cand if c[1] >= 0.3])
    if err:
        print("hasil:", err)
        return
    print("batas terpilih (detik):", [round(b * FRAME_MS / 1000, 2) for b in bounds])
    total = len(samples)
    edges = [0] + [int(b * FRAME_MS / 1000 * rate) for b in bounds] + [total]
    for i in range(n):
        print(f"  potongan {i+1}: {len(trim(samples, rate, edges[i]/total, edges[i+1]/total))/rate:.2f}s")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "pending"
    os.makedirs(WORK, exist_ok=True)
    if cmd == "pending":
        cmd_pending()
    elif cmd == "dry":
        rows = load_rows()
        rs = groups(rows)[parse_key(sys.argv[2])]
        print(style_with_pause(rs[0]["style_prompt"], len(rs)) + "\n\n" + "\n\n".join(r["teks_arab"] for r in rs))
    elif cmd == "run":
        cmd_run(sys.argv[2])
    elif cmd == "from":
        rows = load_rows()
        want = sys.argv[3].split(",")
        rs = [r for r in rows if r["nomor"] in want]
        done = split_and_save(sys.argv[2], rs)
        if done:
            mark_done(done, "satu permintaan untuk satu klip, dipotong dari wav tersimpan, durasi diverifikasi ffprobe")
            print(f"  OK: {len(done)} klip tersimpan")
    elif cmd == "part":
        cmd_run(sys.argv[2], subset=sys.argv[3].split(","))
    elif cmd == "one":
        cmd_run(None, single=sys.argv[2])
    elif cmd == "split":
        cmd_split(sys.argv[2], int(sys.argv[3]))
    else:
        sys.exit(__doc__)
