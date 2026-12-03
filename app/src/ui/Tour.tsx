import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useProfile } from '../store';
import { TOURS, TOUR_LABELS } from '../domain/tours';
import type { TourId, TourStep } from '../domain/tours';
import type { Language } from '../domain/types';
import '../appTour.css';

/*
 * Mesin tur penggunaan. Halaman meminta turnya lewat `useTour(id)`; `TourHost` (dipasang sekali di App)
 * menampilkan tur yang diminta satu per satu, sehingga dua tur tidak pernah tampil bertumpuk.
 */
let queue: TourId[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(fn => fn());
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const snapshot = () => queue;

/** Minta tur `id` ditampilkan selama halaman terbuka, bila belum pernah dilihat. */
export function useTour(id: TourId, enabled = true) {
  const { profile } = useProfile();
  const seen = useRef(profile.toursSeen); seen.current = profile.toursSeen;
  // Permintaan hanya bergantung pada id dan `enabled`, bukan pada `toursSeen`: tur yang sedang tampil langsung
  // dicatat dilihat, dan permintaannya harus tetap ada sampai halaman ditutup atau tur selesai.
  useEffect(() => {
    if (!enabled || seen.current.includes(id)) return;
    if (!queue.includes(id)) { queue = [...queue, id]; emit(); }
    return () => { queue = queue.filter(q => q !== id); emit(); };
  }, [id, enabled]);
}

export function TourHost() {
  const { profile, update } = useProfile();
  const requested = useSyncExternalStore(subscribe, snapshot);
  const [current, setCurrent] = useState<TourId | null>(null);
  const next = requested.find(id => !profile.toursSeen.includes(id));
  // Tur dicatat sudah dilihat begitu tampil, bukan saat selesai: muat ulang, tombol Back, atau menutup tab
  // di tengah tur tidak memunculkannya lagi. Tur bisa dibuka ulang dari Profil ("Lihat tutorial lagi").
  useEffect(() => {
    if (current || !next) return;
    setCurrent(next);
    update(p => p.toursSeen.includes(next) ? p : { ...p, toursSeen: [...p.toursSeen, next] });
  }, [current, next, update]);
  // Halaman yang meminta tur ditutup (mis. pindah halaman): tur ikut ditutup.
  useEffect(() => { if (current && !requested.includes(current)) setCurrent(null); }, [current, requested]);
  const done = useCallback(() => {
    if (!current) return;
    queue = queue.filter(q => q !== current); emit();
    setCurrent(null);
  }, [current]);
  if (!current) return null;
  return <TourOverlay key={current} steps={TOURS[current]} lang={profile.language} onDone={done} />;
}

/** Elemen pertama bertanda `data-tour` yang benar-benar terlihat (beberapa halaman punya versi HP dan desktop). */
function findTarget(name?: string): HTMLElement | null {
  if (!name) return null;
  return [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].find(el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  }) ?? null;
}

const GAP = 12, PAD = 6;
type Box = { top: number; left: number; width: number; height: number };

function TourOverlay({ steps, lang, onDone }: { steps: TourStep[]; lang: Language; onDone: () => void }) {
  const t = TOUR_LABELS[lang];
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [card, setCard] = useState<{ top: number; left: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null), direction = useRef(1);
  const step = steps[index], last = index === steps.length - 1;
  const go = (delta: number) => { direction.current = delta; setIndex(i => i + delta); };

  // Cari target (sebagian elemen dimuat lambat, jadi coba beberapa kali), gulirkan ke layar, lalu ukur posisinya.
  useLayoutEffect(() => {
    let frame = 0, tries = 0, el: HTMLElement | null = null;
    const measure = () => {
      if (!el) { setBox(null); return; }
      const r = el.getBoundingClientRect();
      setBox({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
    };
    const locate = () => {
      el = findTarget(step.target);
      if (!el && step.target && tries++ < 30) { frame = requestAnimationFrame(locate); return; }
      if (!el && step.optional) {   // elemennya tidak ada: lanjutkan ke arah yang sama, atau selesai di ujung tur
        const nextIndex = index + direction.current;
        if (nextIndex >= steps.length) onDone(); else setIndex(Math.max(0, nextIndex));
        return;
      }
      el?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
      measure();
    };
    setBox(null); setCard(null); locate();
    addEventListener('resize', measure); addEventListener('scroll', measure, true);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', measure); removeEventListener('scroll', measure, true); };
  }, [step.target, step.optional, index, steps.length, onDone]);

  // Kartu ditempatkan di bawah sorotan, atau di atasnya bila ruang bawah tidak cukup; tanpa sorotan, di tengah.
  useLayoutEffect(() => {
    const c = cardRef.current; if (!c) return;
    const w = c.offsetWidth, h = c.offsetHeight, vw = innerWidth, vh = innerHeight;
    if (!box) { setCard({ top: Math.max(GAP, (vh - h) / 2), left: (vw - w) / 2 }); return; }
    const below = box.top + box.height + GAP, above = box.top - GAP - h;
    const top = below + h <= vh - GAP ? below : above >= GAP ? above : Math.max(GAP, vh - h - GAP);
    const left = Math.min(Math.max(GAP, box.left + box.width / 2 - w / 2), vw - w - GAP);
    setCard({ top, left });
  }, [box, index]);

  useEffect(() => { cardRef.current?.focus({ preventScroll: true }); }, [index]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDone();
      if (e.key !== 'Tab' || !cardRef.current) return;   // fokus tetap di dalam kartu tur
      const items = [...cardRef.current.querySelectorAll<HTMLElement>('button')];
      const first = items[0], end = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === cardRef.current)) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    };
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
  }, [onDone]);

  return <div className="app-tour" lang={lang} dir="ltr">
    {box ? <div className="app-tour-spot" style={box} aria-hidden="true" /> : <div className="app-tour-dim" aria-hidden="true" />}
    <div ref={cardRef} className="app-tour-card" role="dialog" aria-modal="true" aria-label={t.dialog} aria-describedby="app-tour-body" tabIndex={-1} style={card ?? { visibility: 'hidden' }}>
      {steps.length > 1 && <span className="app-tour-count">{index + 1} {t.of} {steps.length}</span>}
      <h2>{step.title[lang]}</h2>
      <p id="app-tour-body">{step.body[lang]}</p>
      <div className="app-tour-actions">
        {!last && <button type="button" className="text-button" onClick={onDone}>{t.skip}</button>}
        <span className="app-tour-spacer" />
        {index > 0 && <button type="button" className="md-btn md-btn--secondary" onClick={() => go(-1)}>{t.back}</button>}
        <button type="button" className="md-btn" onClick={() => last ? onDone() : go(1)}>{last ? t.done : t.next}</button>
      </div>
    </div>
  </div>;
}
