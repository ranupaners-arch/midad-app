import { useCallback, useEffect, useRef, useState } from 'react';
import { isMicActive, registerBusy } from '../updateGuard';

type ReadingAudioState = 'idle' | 'playing' | 'failed';

// Memutar klip bacaan (r01 → r06) berurutan lewat SATU elemen Audio (dibuka oleh ketukan pertama, aman untuk Safari/iOS).
// Berhenti bila satu klip gagal (tanpa jatuh ke suara perangkat), bila diketuk lagi, saat pindah soal/halaman (unmount), saat tab disembunyikan,
// dan tidak mulai bila mikrofon aktif.
export function useReadingAudio(urls: string[]) {
  const [state, setState] = useState<ReadingAudioState>('idle'), [index, setIndex] = useState(-1);
  const stateRef = useRef(state); stateRef.current = state;
  const audio = useRef<HTMLAudioElement | null>(null), run = useRef(0), list = useRef(urls); list.current = urls;
  useEffect(() => registerBusy(() => stateRef.current === 'playing'), []);   // audio yang diputar menunda pembaruan otomatis

  const halt = useCallback((next: ReadingAudioState) => {
    run.current++;
    const a = audio.current;
    if (a) { a.onended = null; a.onerror = null; a.pause(); }
    setIndex(-1); setState(next);
  }, []);
  const playAt = useCallback((i: number, id: number) => {
    if (id !== run.current) return;
    if (i >= list.current.length) { halt('idle'); return; }
    const a = audio.current ?? (audio.current = new Audio());
    a.onended = () => playAt(i + 1, id);
    a.onerror = () => { if (id === run.current) halt('failed'); };
    a.src = list.current[i]; setIndex(i);
    const result = a.play();
    if (result) result.catch(() => { if (id === run.current) halt('failed'); });
  }, [halt]);
  const start = useCallback(() => {
    if (!list.current.length || isMicActive()) return;
    // Semua klip bacaan diunduh lebih dulu (lewat service worker / cache), jadi pergantian kalimat tidak menunggu jaringan.
    for (const url of list.current.slice(1)) void fetch(url).catch(() => { /* offline: diputar dari jaringan saat gilirannya */ });
    run.current++; setState('playing'); playAt(0, run.current);
  }, [playAt]);
  const stop = useCallback(() => halt('idle'), [halt]);
  const toggle = useCallback(() => { if (stateRef.current === 'playing') halt('idle'); else start(); }, [halt, start]);

  useEffect(() => {   // pindah soal/halaman atau daftar klip berubah: berhenti
    return () => { run.current++; const a = audio.current; if (a) { a.onended = null; a.onerror = null; a.pause(); audio.current = null; } };
  }, [urls.join('|')]);
  useEffect(() => {
    const hide = () => { if (document.hidden && stateRef.current === 'playing') halt('idle'); };
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, [halt]);
  return { state, index, toggle, stop };
}
