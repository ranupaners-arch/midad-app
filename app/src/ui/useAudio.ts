import { useCallback, useEffect, useRef, useState } from 'react';
// Efek suara jawaban (CC0): benar dari Kenney Interface Sounds (confirmation_004), salah dari Freesound (Qvantor, 8-Bit Error Buzz); keduanya dikeraskan maksimal; lihat public/licenses/.
import correctSrc from '../assets/sfx/jawaban-benar.mp3?url';
import incorrectSrc from '../assets/sfx/jawaban-salah.mp3?url';
import { pickArabicVoice } from '../domain/speech';
import { speechErrorKey } from '../domain/speechError';
import { registerBusy, registerMic } from '../updateGuard';
import { slowRecordingFor } from './audioAssets';
import type { SpeechErrorKey } from '../domain/speechError';

export function useAudio(recordingUrl?: string) {
  const [voiceAvailable, setVoiceAvailable] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string>();
  const failures = useRef(new Map<string, number>());   // gagal berturut-turut per klip; baru diganti suara perangkat setelah 2 kali
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false); playingRef.current = playing;
  useEffect(() => registerBusy(() => playingRef.current), []);   // audio yang diputar menunda pembaruan otomatis
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const recording = useRef<HTMLAudioElement | null>(null);

  const release = useCallback(() => {
    const clip = recording.current;
    if (clip) {
      recording.current = null;
      clip.onended = null;
      clip.onerror = null;
      clip.pause();
    }
    const u = utterance.current;
    if (u) {
      utterance.current = null;
      u.onend = null;
      u.onerror = null;
      speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const load = () => setVoiceAvailable(!!pickArabicVoice(speechSynthesis.getVoices(), navigator.onLine));
    load();
    speechSynthesis.addEventListener('voiceschanged', load);
    window.addEventListener('online', load);
    window.addEventListener('offline', load);
    return () => {
      speechSynthesis.removeEventListener('voiceschanged', load);
      window.removeEventListener('online', load);
      window.removeEventListener('offline', load);
    };
  }, []);

  useEffect(() => release, [release, recordingUrl]);

  const stop = useCallback(() => { release(); setPlaying(false); }, [release]);
  const speakSynthetic = useCallback((text: string, rate: number) => {
    if (!('speechSynthesis' in window)) return false;
    const voice = pickArabicVoice(speechSynthesis.getVoices(), navigator.onLine);
    if (!voice) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice.lang;
    u.voice = voice;
    u.rate = rate;
    const finish = () => {
      if (utterance.current !== u) return;
      utterance.current = null;
      setPlaying(false);
    };
    u.onend = finish;
    u.onerror = finish;
    utterance.current = u;
    setPlaying(true);
    speechSynthesis.speak(u);
    return true;
  }, []);

  const hasRecording = !!recordingUrl && failedUrl !== recordingUrl;
  const speak = useCallback((text: string, slow = false) => {
    stop();
    const rate = slow ? 0.75 : 1;
    if (!hasRecording || !recordingUrl) return speakSynthetic(text, rate);

    const slowUrl = slow ? slowRecordingFor(recordingUrl) : undefined;
    const clip = new Audio(slowUrl ?? recordingUrl);
    recording.current = clip;
    clip.playbackRate = slowUrl ? 1 : rate;   // versi lambat sudah 0,75×; playbackRate hanya cadangan bila filenya tidak ada
    clip.onended = () => {
      if (recording.current !== clip) return;
      failures.current.delete(recordingUrl);
      stop();
    };
    // Gagal sekali (mis. jaringan sesaat): putar suara perangkat untuk kali ini saja, rekaman dicoba lagi pada ketukan berikutnya.
    const failed = () => {
      if (recording.current !== clip) return;
      stop();
      const count = (failures.current.get(recordingUrl) ?? 0) + 1;
      failures.current.set(recordingUrl, count);
      if (count >= 2) setFailedUrl(recordingUrl);
      speakSynthetic(text, rate);
    };
    clip.onerror = failed;
    setPlaying(true);
    void clip.play().catch(failed);
    return true;
  }, [hasRecording, recordingUrl, speakSynthetic, stop]);

  return { available: hasRecording || voiceAvailable, recording: hasRecording, playing, speak, stop };
}

type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
export function useRecognition(onResult: (text: string) => void) {
  const [listening, setListening] = useState(false), [errorKey, setErrorKey] = useState<SpeechErrorKey | ''>(''), [errorCount, setErrorCount] = useState(0);
  const [online, setOnline] = useState(navigator.onLine);
  const ref = useRef<Recognition | null>(null), callback = useRef(onResult);
  const listeningRef = useRef(false); listeningRef.current = listening;
  useEffect(() => registerBusy(() => listeningRef.current), []);   // mikrofon aktif menunda pembaruan otomatis
  useEffect(() => registerMic(() => listeningRef.current), []);
  callback.current = onResult;
  const win = window as SpeechWindow;
  const Constructor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  useEffect(() => () => { if (ref.current) { ref.current.onresult = null; ref.current.onerror = null; ref.current.onend = null; ref.current.abort(); } }, []);
  useEffect(() => {
    const connected = () => setOnline(true);
    const disconnected = () => { setOnline(false); ref.current?.abort(); };
    window.addEventListener('online', connected); window.addEventListener('offline', disconnected);
    return () => { window.removeEventListener('online', connected); window.removeEventListener('offline', disconnected); };
  }, []);
  const start = () => {
    if (!Constructor || listeningRef.current || !online) return;
    const r = new Constructor(); ref.current = r; r.lang = 'ar-SA'; r.interimResults = false; r.continuous = false;
    r.onresult = e => { if (ref.current !== r) return; setErrorCount(0); callback.current(e.results[0]?.[0]?.transcript ?? ''); };
    r.onerror = e => { if (ref.current !== r) return;   // kode galat dicatat di console (untuk diagnosis) dan dipetakan ke pesan spesifik; «aborted» (kita yang membatalkan) tidak ditampilkan
      console.warn(`[midad] pengenalan suara: galat «${e.error}»`);
      const key = speechErrorKey(e.error); if (!key) return;
      setErrorKey(key); setErrorCount(n => n + 1);
    };
    r.onend = () => { if (ref.current !== r) return; ref.current = null; listeningRef.current = false; setListening(false); };
    try { setErrorKey(''); listeningRef.current = true; setListening(true); r.start(); } catch (e) { console.warn('[midad] pengenalan suara: start() gagal', e); listeningRef.current = false; setListening(false); setErrorKey('generic'); setErrorCount(n => n + 1); }
  };
  return { supported: !!Constructor && online, listening, errorKey, errorCount, start,
    finish: () => { try { ref.current?.stop(); } catch { ref.current = null; listeningRef.current = false; setListening(false); setErrorKey('generic'); } },
    stop: () => { const r = ref.current; ref.current = null; listeningRef.current = false; if (r) { r.onresult = null; r.onerror = null; r.onend = null; r.abort(); } setListening(false); },
  };
}

let context: AudioContext | undefined;
const clips: Partial<Record<'correct' | 'incorrect', HTMLAudioElement>> = {};

function tone(correct: boolean) {
  if (!('AudioContext' in window)) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(correct ? 660 : 220, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(correct ? 880 : 180, context.currentTime + .12);
    gain.gain.setValueAtTime(.5, context.currentTime); gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .2);
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + .22);
  } catch { /* Visual feedback remains available if the audio device is unavailable. */ }
}

/** Putar efek suara jawaban; nada sintetis dipakai bila klip gagal diputar. */
function playFeedback(correct: boolean) {
  const key = correct ? 'correct' : 'incorrect';
  try {
    const clip = clips[key] ??= Object.assign(new Audio(correct ? correctSrc : incorrectSrc), { preload: 'auto' });
    clip.volume = 1; clip.currentTime = 0;
    void clip.play().catch(() => tone(correct));
    return true;
  } catch {
    return false;
  }
}

export function feedbackSound(correct: boolean) {
  if (!playFeedback(correct)) tone(correct);
}
