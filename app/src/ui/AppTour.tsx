import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useProfile } from '../store';
import type { Language } from '../domain/types';
import '../appTour.css';

/**
 * Tur penggunaan untuk pengguna baru, tampil sekali di beranda setelah slide Welcome (atau tes penempatan).
 * Setiap langkah menyorot elemen bertanda `data-tour`; bila elemennya tidak terlihat, kartu tampil di tengah layar.
 * Teks memakai bahasa terjemahan pengguna supaya pemula langsung paham.
 */
type Step = { target?: string; title: Record<Language, string>; body: Record<Language, string> };
const STEPS: Step[] = [
  { title: { id: 'Selamat datang di Midad!', en: 'Welcome to Midad!' },
    body: { id: 'Kita lihat sebentar cara memakai aplikasi ini. Cuma beberapa langkah, kurang dari satu menit.', en: 'Let’s take a quick look at how this app works. Just a few steps, under a minute.' } },
  { target: 'start', title: { id: 'Mulai belajar di sini', en: 'Start learning here' },
    body: { id: 'Ini wahdah (unit) pertamamu. Ketuk tombol ini untuk membuka daftar pelajarannya: kosakata, susun kalimat, percakapan, bacaan, lalu kuis.', en: 'This is your first unit (wahdah). Tap this button to open its lessons: vocabulary, sentence building, dialogue, reading, then a quiz.' } },
  { target: 'translation', title: { id: 'Tombol terjemahan', en: 'Translation button' },
    body: { id: 'Tulisan di aplikasi memakai bahasa Arab. Nyalakan tombol ini agar artinya muncul di bawah teks Arab. Kamu bisa mematikannya kapan saja.', en: 'The app is written in Arabic. Turn this on to show the meaning under the Arabic text. You can turn it off any time.' } },
  { target: 'map', title: { id: 'Peta perjalanan', en: 'Journey map' },
    body: { id: 'Belajarmu adalah pelayaran dari Nusantara ke Oman. Setiap wahdah yang lulus membuka pelabuhan berikutnya di peta.', en: 'Your learning is a voyage from Indonesia to Oman. Each unit you pass opens the next port on the map.' } },
  { target: 'stats', title: { id: 'Hadiah belajarmu', en: 'Your rewards' },
    body: { id: 'Lentera menyala bila kamu belajar hari ini, kurma didapat dari kuis, dan bintang adalah poin pengalaman. Ketuk ikonnya untuk penjelasan.', en: 'The lantern lights up when you study today, dates come from quizzes, and stars are experience points. Tap an icon to learn more.' } },
  { target: 'nav-journey', title: { id: 'Perjalananku', en: 'My journey' },
    body: { id: 'Ini halaman utamamu. Ketuk menu ini kapan saja untuk kembali ke daftar wahdah dan melanjutkan belajar.', en: 'This is your home page. Tap this menu any time to return to your units and keep learning.' } },
  { target: 'nav-wardrobe', title: { id: 'Teman belajarmu', en: 'Your companion' },
    body: { id: 'Di sini kamu bisa mendandani Hudhud atau memilih teman lain dengan hadiah yang kamu kumpulkan.', en: 'Here you can dress up Hudhud or pick another companion with the rewards you collect.' } },
  { target: 'nav-profile', title: { id: 'Profil dan pengaturan', en: 'Profile and settings' },
    body: { id: 'Ganti bahasa terjemahan, simpan cadangan progres, atau buka tutorial ini lagi dari sini.', en: 'Change the translation language, back up your progress, or reopen this tutorial from here.' } },
  { title: { id: 'Siap berlayar!', en: 'Ready to sail!' },
    body: { id: 'Progresmu tersimpan otomatis di perangkat ini. Mulailah dari wahdah pertama. Selamat belajar!', en: 'Your progress is saved automatically on this device. Start with the first unit. Enjoy learning!' } },
];
const LABELS = {
  id: { next: 'Lanjut', back: 'Kembali', skip: 'Lewati', done: 'Mulai belajar', of: 'dari', dialog: 'Tutorial penggunaan' },
  en: { next: 'Next', back: 'Back', skip: 'Skip', done: 'Start learning', of: 'of', dialog: 'How to use the app' },
};

/** Elemen pertama bertanda `data-tour` yang benar-benar terlihat (beranda punya versi HP dan desktop). */
function findTarget(name?: string): HTMLElement | null {
  if (!name) return null;
  return [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].find(el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  }) ?? null;
}

const GAP = 12, PAD = 6;
type Box = { top: number; left: number; width: number; height: number };

export default function AppTour() {
  const { profile, update } = useProfile();
  const lang = profile.language, t = LABELS[lang];
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [card, setCard] = useState<{ top: number; left: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const step = STEPS[index], last = index === STEPS.length - 1;
  const finish = useCallback(() => update(p => ({ ...p, tourDone: true })), [update]);

  // Cari target (peta di beranda dimuat lambat, jadi coba beberapa kali), gulirkan ke layar, lalu ukur posisinya.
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
      el?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
      measure();
    };
    setBox(null); setCard(null); locate();
    addEventListener('resize', measure); addEventListener('scroll', measure, true);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', measure); removeEventListener('scroll', measure, true); };
  }, [step.target]);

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
      if (e.key === 'Escape') finish();
      if (e.key !== 'Tab' || !cardRef.current) return;   // fokus tetap di dalam kartu tur
      const items = [...cardRef.current.querySelectorAll<HTMLElement>('button')];
      const first = items[0], end = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === cardRef.current)) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    };
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
  }, [finish]);

  return <div className="app-tour" lang={lang} dir="ltr">
    {box ? <div className="app-tour-spot" style={box} aria-hidden="true" /> : <div className="app-tour-dim" aria-hidden="true" />}
    <div ref={cardRef} className="app-tour-card" role="dialog" aria-modal="true" aria-label={t.dialog} aria-describedby="app-tour-body" tabIndex={-1} style={card ?? { visibility: 'hidden' }}>
      <span className="app-tour-count">{index + 1} {t.of} {STEPS.length}</span>
      <h2>{step.title[lang]}</h2>
      <p id="app-tour-body">{step.body[lang]}</p>
      <div className="app-tour-actions">
        {!last && <button type="button" className="text-button" onClick={finish}>{t.skip}</button>}
        <span className="app-tour-spacer" />
        {index > 0 && <button type="button" className="md-btn md-btn--secondary" onClick={() => setIndex(i => i - 1)}>{t.back}</button>}
        <button type="button" className="md-btn" onClick={() => last ? finish() : setIndex(i => i + 1)}>{last ? t.done : t.next}</button>
      </div>
    </div>
  </div>;
}
