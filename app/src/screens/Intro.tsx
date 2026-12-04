import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { l } from '../domain/content';
import type { Localized } from '../domain/types';
import { useProfile } from '../store';
import '../intro.css';

/** Aset onboarding (design-system/assets/onboarding/README.md), dibundel Vite dan ikut precache PWA. */
const assets = import.meta.glob<string>('../../../design-system/assets/onboarding/*.svg', { eager: true, import: 'default', query: '?url' });
const asset = (name: string) => assets[`../../../design-system/assets/onboarding/${name}.svg`];

type Slide = {
  key: string;
  /** Warna slide: menentukan latar, warna teks, tombol, dan indikator. */
  tone: 'teal' | 'cream' | 'gold';
  art: string;
  /** Teks lebih dulu, ilustrasi di bawahnya (slide 2); selain itu ilustrasi lebih dulu. */
  textFirst: boolean;
  title: Localized[];
  subtitle: Localized;
};

const SLIDES: Slide[] = [
  {
    key: 'welcome', tone: 'teal', art: asset('02-slide1-ilustrasi-hudhud-alas-isometrik'), textFirst: false,
    title: [l('مِدَاد', 'Midad', 'Midad')],
    subtitle: l('أَبْحِرْ مَعَ الْهُدْهُدِ', 'Berlayarlah bersama Hudhud', 'Sail with the Hoopoe'),
  },
  {
    key: 'method', tone: 'cream', art: asset('04-slide2-ilustrasi-metode-isometrik'), textFirst: true,
    title: [l('اُنْظُرْ وَاسْتَمِعْ وَأَعِدْ', 'Lihat, dengar, dan ulangi', 'Look, listen, and repeat')],
    subtitle: l('اسْتَمِعْ إِلَى الْجُمْلَةِ، ثُمَّ أَعِدْهَا بِصَوْتِكَ.', 'Dengarkan kalimatnya, lalu ulangi dengan suaramu.', 'Listen to the sentence, then repeat it in your own voice.'),
  },
  {
    key: 'journey', tone: 'gold', art: asset('09-slide3-ilustrasi-perjalanan-isometrik'), textFirst: false,
    title: [l('كُلُّ وَحْدَةٍ', 'Setiap wahdah', 'Every unit'), l('مِينَاءٌ جَدِيدٌ', 'adalah pelabuhan baru', 'is a new port')],
    subtitle: l('تَجْمَعُ نِقَاطَ الْخِبْرَةِ وَالتَّمْرَ، وَيُفْتَحُ الْمِينَاءُ التَّالِي بَعْدَ كُلِّ وَحْدَةٍ.', 'Kumpulkan XP dan kurma. Pelabuhan berikutnya terbuka setelah setiap wahdah.', 'Collect XP and dates. The next port opens after every unit.'),
  },
];

/** Tombol squircle dan indikator per warna slide (nomor berkas di README aset). */
const CONTROLS = {
  teal: { next: '13-tombol-squircle-krem-panah-teal', done: '15-tombol-squircle-krem-centang-teal-kontur', dots: ['17', '18', '19'].map(n => `${n}-indikator-halaman-${Number(n) - 16}-krem`) },
  cream: { next: '14-tombol-squircle-teal-panah-krem', done: '16-tombol-squircle-teal-centang-krem', dots: ['20', '21', '22'].map(n => `${n}-indikator-halaman-${Number(n) - 19}-teal`) },
  gold: { next: '13-tombol-squircle-krem-panah-teal', done: '15-tombol-squircle-krem-centang-teal-kontur', dots: ['23', '24', '25'].map(n => `${n}-indikator-halaman-${Number(n) - 22}-teal-tua`) },
} as const;
const WEB_DOTS = ['35-indikator-web-halaman-1-teal-24x6', '36-indikator-web-halaman-2-teal-24x6', '37-indikator-web-halaman-3-teal-24x6'];

const LABELS = {
  skip: l('تَخَطَّ', 'Lewati', 'Skip'),
  next: l('مُتَابَعَة', 'Lanjut', 'Next'),
  start: l('اِبْدَأْ', 'Mulai', 'Start'),
};

/**
 * Tiga slide pengenalan sebelum langkah onboarding (bahasa, warna Hudhud, cara mulai).
 * Arah kanan ke kiri: geser ke kanan atau tombol panah kiri untuk lanjut.
 */
export default function Intro({ onDone }: { onDone: () => void }) {
  const { profile } = useProfile();
  const lang = profile.language;
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index], last = index === SLIDES.length - 1, controls = CONTROLS[slide.tone];
  const start = useRef<number | null>(null);
  useEffect(() => { document.getElementById('main-title')?.focus({ preventScroll: true }); }, [index]);

  const next = () => { if (last) onDone(); else setIndex(i => i + 1); };
  const prev = () => setIndex(i => Math.max(0, i - 1));
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); next(); }
    if (event.key === 'ArrowRight') { event.preventDefault(); prev(); }
  };
  const onPointerDown = (event: PointerEvent) => { start.current = event.clientX; };
  const onPointerUp = (event: PointerEvent) => {
    if (start.current === null) return;
    const dx = event.clientX - start.current; start.current = null;
    if (dx > 60) next(); else if (dx < -60) prev();   // kanan ke kiri: geser ke kanan = slide berikutnya
  };
  const tr = (text: Localized) => text[lang];

  return <main className="intro" data-tone={slide.tone} onKeyDown={onKeyDown}>
    <div className="intro-card" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { start.current = null; }}>
      <section className={`intro-slide ${slide.textFirst ? 'text-first' : ''}`} key={slide.key} aria-roledescription="slide" aria-label={`${index + 1} / ${SLIDES.length}`}>
        <div className="intro-art"><img src={slide.art} alt="" draggable={false} /></div>
        <div className="intro-copy">
          <h1 id="main-title" tabIndex={-1}>
            {slide.title.map(line => <span className="intro-title-line" lang="ar" key={line.ar}>{line.ar}</span>)}
            <span className="intro-tr" lang={lang} dir="ltr">{slide.title.map(tr).join(' ')}</span>
          </h1>
          <p className="intro-subtitle"><span lang="ar">{slide.subtitle.ar}</span><span className="intro-tr" lang={lang} dir="ltr">{tr(slide.subtitle)}</span></p>
        </div>
      </section>
      <footer className="intro-controls">
        <button type="button" className="intro-skip" onClick={onDone}><span lang="ar">{LABELS.skip.ar}</span><span className="intro-tr" lang={lang} dir="ltr">{tr(LABELS.skip)}</span></button>
        <button type="button" className="intro-next" onClick={next} aria-label={`${(last ? LABELS.start : LABELS.next).ar} · ${tr(last ? LABELS.start : LABELS.next)}`}>
          <img src={asset(last ? controls.done : controls.next)} alt="" draggable={false} />
        </button>
        <span className="intro-dots" role="img" aria-label={`${index + 1} / ${SLIDES.length}`}>
          <img className="dots-phone" src={asset(controls.dots[index])} alt="" />
          <img className="dots-web" src={asset(WEB_DOTS[index])} alt="" />
        </span>
      </footer>
    </div>
  </main>;
}
