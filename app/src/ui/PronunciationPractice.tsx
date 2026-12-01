import { useEffect, useRef, useState } from 'react';
import { l } from '../domain/content';
import { matchSpeech } from '../domain/speech';
import { speechMessages } from '../domain/speechError';
import { Icon } from './Icon';
import { Text } from './Common';
import { useRecognition } from './useAudio';

/** Latihan opsional: tidak menjawab soal atau menambah nilai secara otomatis. */
export default function PronunciationPractice({ text, onStart, onListeningChange }: { text: string; onStart: () => void; onListeningChange: (listening: boolean) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [transcript, setTranscript] = useState('');
  const [passed, setPassed] = useState<boolean | null>(null);
  const recognition = useRecognition(value => { setTranscript(value); setPassed(matchSpeech(text, value).passed); });
  useEffect(() => { onListeningChange(recognition.listening); return () => onListeningChange(false); }, [recognition.listening, onListeningChange]);
  useEffect(() => {
    const area = container.current?.closest('.question-content');
    const result = container.current?.querySelector('.transcript, .practice-result, .speech-message');
    if (!area || !result) return;
    const a = area.getBoundingClientRect(), r = container.current!.getBoundingClientRect();
    if (r.bottom > a.bottom) area.scrollBy({ top: r.bottom - a.bottom + 8, behavior: 'auto' });
  }, [passed, transcript, recognition.errorKey]);
  return <div ref={container} className="pronunciation-practice">
    <button type="button" className={`microphone-button ${recognition.listening ? 'listening' : ''}`} disabled={!recognition.supported}
      aria-label={recognition.listening ? 'إِيقَافُ التَّسْجِيلِ' : 'ابْدَأِ التَّسْجِيلَ'} aria-pressed={recognition.listening}
      onClick={() => { if (recognition.listening) recognition.finish(); else { onStart(); setPassed(null); setTranscript(''); recognition.start(); } }}><Icon name="mic" /></button>
    <p className="practice-instruction"><Text text={recognition.listening ? l('أَسْتَمِعُ إِلَيْكَ…', 'Silakan ucapkan', 'Speak now') : l('اِقْرَأْ بِصَوْتٍ مَسْمُوعٍ.', 'Ucapkan dengan suara lantang', 'Read aloud')} /></p>
    {!recognition.supported && <p className="speech-message" role="status"><Text force text={speechMessages.unsupported} /></p>}
    {recognition.errorKey && <p className="speech-message" role="status"><Text force text={speechMessages[recognition.errorKey]} /></p>}
    {passed !== null && <p className={`practice-result ${passed ? 'matched' : ''}`} role="status"><Text force text={passed ? l('تَمَّ التَّعَرُّفُ عَلَى الْكَلِمَاتِ.', 'Ucapan cocok dengan teks.', 'The words match the text.') : l('حَاوِلْ مَرَّةً أُخْرَى.', 'Coba ucapkan lagi.', 'Try saying it again.')} /></p>}
    {transcript && <p className="transcript" lang="ar">{transcript}</p>}
  </div>;
}
