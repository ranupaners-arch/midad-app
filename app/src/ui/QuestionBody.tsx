import UiText from './UiText';
import '../question.css';
import jawabanLabels from '../domain/jawabanLabels.json';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { translatedUi } from '../i18n/ui';
import type { Localized, Question } from '../domain/types';
import { l, shuffled } from '../domain/content';
import { matchSpeech } from '../domain/speech';
import { speechMessages } from '../domain/speechError';
import audioLabels from '../domain/audioLabels.json';
import readingLabels from '../domain/readingAudioLabels.json';
import { useReadingAudio } from './useReadingAudio';
import '../ux-audio.css';
import { registerBusy } from '../updateGuard';
import type { SpeechTextKey } from '../domain/speechError';
import { useProfile } from '../store';
import { Button, Mascot, Text, Tr } from './Common';
import StudyPicture from './StudyPicture';
import { Icon } from './Icon';
import { feedbackSound, useAudio, useRecognition } from './useAudio';
import ReadingText from './ReadingText';
import PronunciationPractice from './PronunciationPractice';
import MicrophoneControl from './MicrophoneControl';
import { recordingFor } from './audioAssets';

const SpeechText = ({ k }: { k: SpeechTextKey }) => <Text text={speechMessages[k]} />;   // pesan pengenalan suara (speechErrors.json: teks Arab + terjemahan)

export default function QuestionBody({ question: q, locked, quiz, hinted, onAnswer, onStudy, heading, hint, feedback, onUseHint, hintsLeft = 0 }: { onUseHint?: () => void; hintsLeft?: number; question: Question; locked: boolean; quiz: boolean; hinted: boolean; onAnswer: (correct: boolean, skipped?: boolean) => void; onStudy?: () => void; heading?: ReactNode; hint?: ReactNode; feedback?: ReactNode }) {
  const { profile } = useProfile(), audio = useAudio(recordingFor(q.audioKey ?? q.word?.audioKey));
  const clipUrls = (q.reading && q.readingClips ? q.readingClips.map(recordingFor) : []), readingClips = clipUrls.length > 0 && clipUrls.every(Boolean) ? clipUrls as string[] : [], readingAudio = useReadingAudio(readingClips);
  const [selected, setSelected] = useState<string | null>(null), [ordered, setOrdered] = useState<number[]>([]);
  const content = useRef<HTMLDivElement>(null);
  const lockedRef = useRef(locked); lockedRef.current = locked;
  useEffect(() => registerBusy(() => lockedRef.current), []);   // jawaban yang baru dikunci (umpan balik tampil) menunda pembaruan otomatis
  useEffect(() => {   // petunjuk dipakai: kartu bacaan diciutkan ke 100 px (kutipan di kalimat tanya sudah membawa kalimat kunci) supaya kartu petunjuk, XP, dan Cek utuh tanpa menggulir
    if (!hinted || q.reading || matchMedia('(min-width: 1000px)').matches) return;   // bacaan: petunjuk = terjemahan, kartu tidak diciutkan
    const card = passage.current;
    if (card) {
      card.dataset.pinned = 'true'; card.style.flex = 'none'; card.style.minBlockSize = '56px'; card.style.blockSize = '100px'; content.current?.scrollTo({ top: 0 });
      requestAnimationFrame(() => {   // layar pendek: ciutkan lagi bila isi meluap; bila kartu < 90 px dan kalimat tanya sudah mengutip kalimat kuncinya (tanda «), sembunyikan kartu
        const c = content.current; if (!c || c.scrollHeight <= c.clientHeight) return;
        const target = 100 - (c.scrollHeight - c.clientHeight);
        if (target < 90 && q.prompt.ar.includes('«')) card.style.display = 'none'; else card.style.blockSize = Math.max(56, target) + 'px';
      });
    }
    else content.current?.querySelector('.hint-content')?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [hinted]);   // kartu petunjuk tampil utuh setelah «تَلْمِيحٌ»
  const [contentMore, setContentMore] = useState(false);
  useEffect(() => {   // area soal masih punya isi di bawah (pilihan/umpan balik): pemudaran tepi bawah menandai bahwa ada pilihan berikutnya, bukan pilihan yang terpotong
    const el = content.current; if (!el) return;
    const measure = () => setContentMore(el.scrollHeight > el.clientHeight + 2 && el.scrollTop + el.clientHeight < el.scrollHeight - 2);
    measure(); el.addEventListener('scroll', measure, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined; ro?.observe(el);
    const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(measure) : undefined; mo?.observe(el, { childList: true, subtree: true });
    return () => { el.removeEventListener('scroll', measure); ro?.disconnect(); mo?.disconnect(); };
  }, [q.id]);
  const passage = useRef<HTMLElement>(null), [moreBelow, setMoreBelow] = useState(false);
  useEffect(() => {   // kalimat yang diputar selalu terlihat: gulir HANYA kartu bacaan (bukan dokumen), tanpa gerak bila reduced-motion
    const card = passage.current, line = card?.querySelector<HTMLElement>('.reading-line-active');
    if (!card || !line) return;
    const scrollArea = card;
    const c = scrollArea.getBoundingClientRect(), r = line.getBoundingClientRect(), top = c.top + (card.querySelector<HTMLElement>('.reading-head')?.offsetHeight ?? 0) + 6, bottom = c.bottom - 26;
    const delta = r.top < top ? r.top - top : r.bottom > bottom ? r.bottom - bottom : 0;
    if (delta) scrollArea.scrollBy({ top: delta, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [readingAudio.index]);   // kartu bacaan masih punya isi di bawah (petunjuk gulir)
  useEffect(() => {
    const el = passage.current; if (!el) return;
    let lastHeight = el.offsetHeight;
    const measure = () => { if (!el.dataset.pinned && !el.parentElement?.parentElement?.querySelector('.hint-offer')) lastHeight = el.offsetHeight; setMoreBelow(el.scrollHeight > el.clientHeight + 2 && el.scrollTop + el.clientHeight < el.scrollHeight - 2); };
    measure(); el.addEventListener('scroll', measure, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure); ro?.observe(el); if (el.parentElement) ro?.observe(el.parentElement);
    // Saat tawaran petunjuk muncul, tinggi kartu dikunci pada nilai sekarang (tidak menyusut); isi di bawahnya cukup digulir (ruang tambahan lewat CSS).
    const float = el.parentElement?.parentElement?.querySelector('.hint-float'); let mo: MutationObserver | undefined;
    if (float && typeof MutationObserver !== 'undefined') { mo = new MutationObserver(() => { if (!matchMedia('(min-width: 1000px)').matches && float.querySelector('.hint-offer') && !el.dataset.pinned) { el.dataset.pinned = 'true'; el.style.flex = 'none'; el.style.blockSize = lastHeight + 'px'; } }); mo.observe(float, { childList: true, subtree: true }); }
    return () => { el.removeEventListener('scroll', measure); ro?.disconnect(); mo?.disconnect(); };
  }, [q.id, profile.translation, profile.language, locked]);
  const [practiceListening, setPracticeListening] = useState(false);
  const [attempts, setAttempts] = useState(0), [transcript, setTranscript] = useState(''), [speechMessage, setSpeechMessage] = useState<Localized | null>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const [missed, setMissed] = useState<string[] | null>(null);   // kartu «ulangi» setelah ucapan salah
  const wrongSound = useRef(false);   // efek suara salah diputar setelah mikrofon tertutup; selama mikrofon aktif, peramban (terutama Android) meredam suara keluar
  const recognition = useRecognition(text => {
    const match = matchSpeech(q.text?.ar ?? '', text);
    setTranscript(text);
    if (match.passed) { setMissed(null); onAnswer(true); return; }
    // salah: percobaan ketiga memakai kartu salah pelajaran; sebelumnya kartu merah «ulangi» dengan efek suara salah
    if (attempts + 1 >= 3) { setAttempts(3); setMissed(null); onAnswer(false); return; }
    setAttempts(n => n + 1); setMissed(match.missed); wrongSound.current = profile.sound;
  });
  useEffect(() => { if (!recognition.listening && wrongSound.current) { wrongSound.current = false; feedbackSound(false); } }, [recognition.listening]);
  useEffect(() => {   // layar pendek: pesan digulirkan ke area terlihat; baris tajuk tidak dibiarkan terpotong setengah di tepi atas (disembunyikan penuh bila bisa, selain itu ditampilkan penuh)
    const m = messageRef.current, c = content.current; if (!m || !c) return;
    m.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    const title = c.querySelector<HTMLElement>('.question-title'); if (!title) return;
    const tr = title.getBoundingClientRect(), cr = c.getBoundingClientRect();
    if (tr.top < cr.top - 1 && tr.bottom > cr.top + 1) { const hide = tr.bottom - cr.top + 2, max = c.scrollHeight - c.clientHeight; c.scrollTop = c.scrollTop + hide <= max + 1 ? c.scrollTop + hide : Math.max(0, c.scrollTop - (cr.top - tr.top)); }
  }, [recognition.errorKey, speechMessage]);
  useEffect(() => {   // pemudaran tepi area soal yang bergulir (hanya soal ucap)
    const c = content.current; if (!c || q.kind !== 'speak') return;
    const fade = () => { const top = c.scrollTop > 2, bottom = c.scrollTop + c.clientHeight < c.scrollHeight - 2; if (top && bottom) c.dataset.fade = 'both'; else if (top) c.dataset.fade = 'top'; else if (bottom) c.dataset.fade = 'bottom'; else delete c.dataset.fade; };
    fade(); c.addEventListener('scroll', fade, { passive: true }); const ro = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(fade); ro?.observe(c); const mo = new MutationObserver(fade); mo.observe(c, { childList: true, subtree: true });
    return () => { c.removeEventListener('scroll', fade); ro?.disconnect(); mo.disconnect(); delete c.dataset.fade; };
  }, [q.id, q.kind]);
  const checkOrder = () => {
    const normalize = (sentence: string) => sentence.replace(/[.،؟!?]/g, '');
    const response = ordered.map(i => q.words![i]).join(' ');
    if (!q.orderAlternatives) return response === q.words?.join(' ');
    return [q.words!.join(' '), ...q.orderAlternatives].some(sentence => normalize(sentence) === normalize(response));
  };
  const isListeningQuestion = q.kind === 'listen';
  const mark = (k: 'benar' | 'salah') => { const x = jawabanLabels[k]; return x.ar ? { text: x.ar, lang: 'ar' } : { text: x[profile.language], lang: profile.language }; };
  const hiddenChoice = hinted && !q.reading ? q.choices?.find(c => c.id !== q.answer)?.id : undefined;
  // Bacaan: terjemahan teks disembunyikan sampai soal dijawab, agar jawaban tidak bisa dicocokkan dari terjemahan.
  // Terjemahan bisa dibuka lebih awal dengan satu petunjuk (poin soal jadi setengah).
  const readingTranslation = !quiz && (locked || hinted);
  const effectiveSelection = selected === hiddenChoice ? null : selected;
  const showTranslation = !quiz && !q.meaningTest;
  const indices = shuffled(q.words?.map((_, i) => i) ?? [], q.id.split('').reduce((s, c) => s + c.charCodeAt(0), 0));
  return <div className="question-body" data-question-id={q.id}>
    <div className="question-content" ref={content} data-more={contentMore ? 'true' : undefined}>
    {heading}
    {q.reading && <article data-tour="q-reading" ref={passage} data-more={moreBelow ? "true" : undefined} className="reading-card reading-passage" tabIndex={0} aria-label="نَصُّ الْقِرَاءَةِ"><div className="reading-head"><span className="reading-label"><Icon name="book" /> <UiText text="اِقْرَأْ" /></span>{readingClips.length > 0 && <><button data-tour="q-reading-listen" type="button" disabled={practiceListening} className={`reading-listen ${readingAudio.state === 'playing' ? 'playing' : ''}`} aria-pressed={readingAudio.state === 'playing'} title={(readingAudio.state === 'playing' ? readingLabels.stop : readingLabels.listen)[profile.language]} aria-label={readingAudio.state === 'playing' ? readingLabels.stop.ar : readingLabels.listenAria.ar} onClick={readingAudio.toggle}><Icon name={readingAudio.state === 'playing' ? 'stop' : 'sound'} /><span className="reading-listen-text"><span className="reading-listen-main"><span lang="ar" className={readingAudio.state === 'playing' ? '' : 'on'}><Text text={readingLabels.listen} /></span><span lang="ar" className={readingAudio.state === 'playing' ? 'on' : ''}><Text text={readingLabels.stop} /></span></span></span></button></>}</div>{readingAudio.state === 'failed' && <p className="reading-error" role="status"><Text text={readingLabels.error} /></p>}<ReadingText reading={q.reading} content={q.readingContent} activeIndex={readingAudio.index} clipCount={readingClips.length} showTranslation={readingTranslation} />{!quiz && !readingTranslation && onUseHint && <button type="button" className="text-button reading-reveal" disabled={hintsLeft <= 0} onClick={onUseHint}><Icon name="drop" /><Text force text={hintsLeft > 0 ? l('عَرْضُ التَّرْجَمَةِ', 'Lihat terjemahan (pakai 1 petunjuk)', 'Show translation (uses 1 hint)') : l('نَفِدَتِ الْقَطَرَاتُ الْيَوْمَ', 'Petunjuk hari ini habis', 'No hints left today')} /></button>}</article>}
    {q.kind === 'study' ? <div data-tour="q-study-card" className="study-card"><StudyPicture symbol={q.word?.symbol ?? 'book'} audioKey={q.word?.audioKey} /><p className="study-word" lang="ar">{q.text?.ar}</p>{q.text && <Tr force text={q.speaker ? { ...q.text, id: `${translatedUi(q.speaker)?.id ?? q.speaker}: ${q.text.id}`, en: `${translatedUi(q.speaker)?.en ?? q.speaker}: ${q.text.en}` } : q.text} />}</div> : q.text && q.kind !== 'order' && <div data-tour={q.kind === 'speak' ? 'q-dialogue-cue' : undefined} className={`question-cue ${q.kind === 'speak' ? 'dialogue-cue' : ''}`}>
      {(q.kind === 'speak' || q.scene) && <div className="dialogue-head">{q.kind === 'speak' && <Mascot emote="think" decorative />}{q.scene && <span className="small-label dialogue-scene"><Text text={q.scene} /></span>}</div>}

      {isListeningQuestion && !locked ? <button data-tour="q-listen-orb" className="listen-orb" aria-label="اِسْتَمِعْ إِلَى الْكَلِمَةِ" onClick={() => audio.speak(q.text!.ar)}><Icon name="sound" /></button> : <p className="arabic-cue" lang="ar">{q.speaker && <strong className="dialogue-speaker">{q.speaker}:</strong>}{q.text.ar}</p>}
      {showTranslation && !isListeningQuestion && <Tr text={q.speaker ? { ...q.text, id: `${translatedUi(q.speaker)?.id ?? q.speaker}: ${q.text.id}`, en: `${translatedUi(q.speaker)?.en ?? q.speaker}: ${q.text.en}` } : q.text} />}
    </div>}
    {q.text && (q.kind === 'study' || q.kind === 'speak' || isListeningQuestion) && <div className="audio-controls">
      {audio.available ? <><button data-tour="q-listen-btn" className="audio-button" type="button" disabled={recognition.listening || practiceListening} onClick={() => audio.speak(q.text!.ar)} aria-label="اِسْتَمِعْ"><Icon name="sound" />{audio.playing ? <UiText force text="جَارٍ الْاِسْتِمَاعُ…" /> : <UiText force text="اِسْتَمِعْ" />}</button><button data-tour="q-slow-btn" className="audio-button slow" type="button" disabled={recognition.listening || practiceListening} onClick={() => audio.speak(q.text!.ar, true)} aria-label="اِسْتَمِعْ بِبُطْءٍ"><Icon name="sound" /><UiText force text="بِبُطْءٍ" /></button></> : <p className="audio-note"><Icon name="book" /><span><Text text={audioLabels.fallback} /></span></p>}
    </div>}
    {q.kind === 'study' && q.text && <PronunciationPractice onListeningChange={setPracticeListening} text={q.text.ar} onStart={() => { audio.stop(); readingAudio.stop(); }} />}
    {(q.kind === 'choice' || q.kind === 'listen') && <fieldset data-tour="q-choices" className="answer-options" disabled={locked}><legend className="sr-only">{q.prompt.ar}</legend>{q.choices?.map((choice, i) => <label className={`answer-choice ${effectiveSelection === choice.id ? 'selected' : ''} ${choice.id === hiddenChoice ? 'eliminated' : ''} ${locked && choice.id === q.answer ? 'is-correct' : ''} ${locked && effectiveSelection === choice.id && choice.id !== q.answer ? 'is-wrong' : ''}`} key={choice.id}>
      <input className="sr-only" type="radio" name={q.id} checked={effectiveSelection === choice.id} disabled={choice.id === hiddenChoice} value={choice.id} onChange={() => setSelected(choice.id)} /><span className="choice-key" aria-hidden="true">{['أ', 'ب', 'ج', 'د'][i]}</span><span className={choice.lang === 'ar' ? 'choice-arabic' : 'choice-native'} lang={choice.lang} dir={choice.lang === 'ar' ? 'rtl' : 'ltr'}>{choice.text}</span>{locked && choice.id === q.answer ? <span className="choice-mark ok" role="img" aria-label={mark('benar').text} lang={mark('benar').lang}><Icon name="check" /></span> : locked && effectiveSelection === choice.id ? <span className="choice-mark no" role="img" aria-label={mark('salah').text} lang={mark('salah').lang}><Icon name="cross" /></span> : <span className={`choice-radio ${!locked && effectiveSelection === choice.id ? 'on' : ''}`} aria-hidden="true" />}
    </label>)}</fieldset>}
    {q.kind === 'order' && <>{!quiz && profile.translation && <p className="pattern-translation" lang={profile.language} dir="ltr">{q.text?.[profile.language]}</p>}<div data-tour="q-word-answer" className="word-answer" role="group" aria-label="الْجُمْلَةُ الَّتِي رَتَّبْتَهَا">{ordered.length === 0 ? <span className="muted"><UiText text="اِضْغَطْ عَلَى الْكَلِمَاتِ بِالتَّرْتِيبِ" /></span> : ordered.map((idx, position) => <button className="md-tile" key={`${idx}-${position}`} disabled={locked} onClick={() => setOrdered(o => o.filter((_, i) => i !== position))} aria-label={`حَذْفُ ${q.words![idx]}`}>{q.words![idx]}</button>)}</div><div data-tour="q-word-bank" className="word-bank" role="group" aria-label="بَنْكُ الْكَلِمَاتِ">{indices.map(idx => <button className="md-tile" key={idx} disabled={locked || ordered.includes(idx)} onClick={() => setOrdered(o => [...o, idx])}>{q.words![idx]}</button>)}</div>{hinted && <p className="hint-content"><UiText text="الْكَلِمَةُ الْأُولَى:" /> <b>{q.words?.[0]}</b></p>}</>}
    {q.kind === 'speak' && <div className="speech-controls">
      {recognition.supported && attempts < 3 ? <MicrophoneControl listening={recognition.listening} disabled={locked} onToggle={() => { if (recognition.listening) recognition.finish(); else { setMissed(null); setSpeechMessage(null); setTranscript(''); audio.stop(); recognition.start(); } }} /> : <p className="muted"><Text text={l(attempts >= 3 ? 'لَا بَأْسَ. تَابِعْ وَعُدْ إِلَيْهَا لَاحِقًا.' : 'الْمِيكْرُوفُونُ غَيْرُ مُتَاحٍ. اِقْرَأِ الْجُمْلَةَ بِصَوْتٍ مَسْمُوعٍ.', attempts >= 3 ? 'Tiga percobaan selesai. Kamu bisa melanjutkan dan berlatih lagi nanti.' : 'Pengenalan suara tidak tersedia. Baca kalimat dengan suara lantang, lalu lanjutkan.', attempts >= 3 ? 'Three attempts completed. Continue and practice again later.' : 'Speech recognition is unavailable. Read the sentence aloud, then continue.')} /></p>}
      {(recognition.errorKey || speechMessage) && <p ref={messageRef} className="speech-message" role="status" data-error={recognition.errorKey || undefined}>{recognition.errorKey ? <SpeechText k={recognition.errorKey} /> : speechMessage && <Text text={speechMessage} />}</p>}{recognition.supported && attempts < 3 && !recognition.errorKey && !speechMessage && <p className="speech-note"><SpeechText k="note" /></p>}{transcript && <p className="transcript" lang="ar">{transcript}</p>}
    </div>}
    </div>
    <div className="hint-float">{hinted && q.kind !== 'order' && <p className="hint-content"><Text text={q.reading ? l('ظَهَرَتِ التَّرْجَمَةُ. اِقْرَأْ ثُمَّ أَجِبْ.', 'Terjemahan ditampilkan. Baca lagi, lalu jawab.', 'The translation is shown. Read again, then answer.') : l(q.kind === 'speak' ? 'اِسْتَمِعْ بِبُطْءٍ وَقَسِّمِ الْجُمْلَةَ إِلَى أَجْزَاءٍ.' : 'حَذَفْنَا خِيَارًا خَاطِئًا. أَنْتَ تَسْتَطِيعُ!', q.kind === 'speak' ? 'Dengarkan perlahan dan bagi kalimat menjadi bagian kecil.' : 'Satu pilihan salah sudah dicoret. Kamu bisa!', q.kind === 'speak' ? 'Listen slowly and break the sentence into smaller parts.' : 'One incorrect option has been crossed out. You can do this!')} /></p>}{hint}</div>
    {(!locked || feedback) && <div className="question-actions">
      {feedback || (!locked && missed && <div className="feedback-panel wrong speech-retry" role="alert">
        <div className="feedback-copy"><Icon name="cross" /><div><b><Text text={l('النُّطْقُ لَمْ يَتَطَابَقْ', 'Pelafalan belum tepat', 'Pronunciation did not match')} /></b>{missed.length > 0 && <><span className="small-label"><Text text={l('رَاجِعْ:', 'Perhatikan:', 'Review:')} /></span><span className="correct-answer" lang="ar" dir="rtl">{missed.join('، ')}</span></>}<span className="small-label"><Text text={l(`الْمُحَاوَلَةُ ${attempts} مِنْ 3`, `Percobaan ${attempts} dari 3`, `Attempt ${attempts} of 3`)} /></span></div><Mascot emote="think" decorative /></div>
        <Button className="full-width" variant="danger" autoFocus onClick={() => { setMissed(null); setTranscript(''); audio.stop(); recognition.start(); }}><Text text={l('أَعِدْ', 'Ulangi', 'Try again')} /></Button>
      </div>) || (!locked && <>
        {q.kind === 'study' && <Button data-tour="q-study-next" className="full-width" onClick={onStudy}><UiText text="مُتَابَعَة" /></Button>}
        {q.kind === 'speak' && (() => { const prominent = recognition.supported && attempts < 3 && recognition.errorCount >= 2; return <Button data-tour="q-speak-skip" variant={prominent ? 'primary' : 'secondary'} className="full-width speech-skip" data-prominent={prominent || undefined} onClick={() => { audio.stop(); recognition.stop(); onAnswer(false, true); }}>{prominent ? <SpeechText k="skip_prominent" /> : recognition.supported && attempts < 3 ? <UiText text="لَا أَسْتَطِيعُ التَّحَدُّثَ الْآنَ" /> : <UiText text="مُتَابَعَة بِدُونِ مِيكْرُوفُونٍ" />}</Button>; })()}
        {(q.kind === 'choice' || q.kind === 'listen' || q.kind === 'order') && <Button data-tour="q-check" className="full-width check-answer" data-testid="check-answer" disabled={q.kind === 'order' ? ordered.length !== q.words?.length : !effectiveSelection} onClick={() => onAnswer(q.kind === 'order' ? checkOrder() : effectiveSelection === q.answer)}><UiText text="تَحَقَّقْ" /></Button>}
      </>)}
    </div>}
  </div>;
}

