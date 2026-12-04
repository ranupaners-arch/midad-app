import UiText from '../ui/UiText';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProfile } from '../store';
import { advanceReview, answerReview, beginReview, completeReview, pendingReviews, questionSource } from '../domain/reviews';
import { l, listenFallback, unitsFor } from '../domain/content';
import { Button, Mascot, Progress, Text, Tr } from '../ui/Common';
import { Icon } from '../ui/Icon';
import QuestionBody from '../ui/QuestionBody';
import { feedbackSound, useAudio } from '../ui/useAudio';
import { recordingFor } from '../ui/audioAssets';
import { useTour } from '../ui/Tour';

export default function Review() {
  const { profile, update } = useProfile();
  const [started, setStarted] = useState(!!profile.reviewSession), [result, setResult] = useState<{ total: number; correct: number } | null>(null);
  const session = profile.reviewSession;
  useEffect(() => {
    if (session && session.cursor >= session.questionIds.length && !result) {
      setResult({ total: session.questionIds.length, correct: session.answers.filter(a => a.correct && !a.skipped).length });
      update(completeReview);
    }
  }, [session, result, update]);
  const pending = pendingReviews(profile);
  const rawSource = session ? questionSource(session.questionIds[session.cursor], profile.language) : undefined;
  const audioReady = useAudio(recordingFor(rawSource?.question.audioKey ?? rawSource?.question.word?.audioKey)).available;
  useTour('review', !result && (!session || !started) && (pending.length > 0 || !!session));
  const start = () => { update(beginReview); setResult(null); setStarted(true); };
  if (result) return <div className="screen result-screen"><Mascot className="result-mascot" emote="cheer" decorative /><h1 id="main-title" tabIndex={-1}><Text text={l('مُرَاجَعَةٌ رَائِعَةٌ!', 'Pengulangan selesai!', 'Review completed!')} /></h1><p className="review-count number" dir="ltr">{result.correct} / {result.total}</p><p className="muted"><Text text={l('مَا أَجَبْتَ عَنْهُ بِصَوَابٍ خَرَجَ مِنَ الْقَائِمَةِ. وَمَا بَقِيَ سَنُرَاجِعُهُ مَعًا.', 'Jawaban yang benar sudah dikeluarkan dari daftar. Jawaban salah dan latihan bicara yang dilewati tetap tersimpan untuk latihan berikutnya.', 'Correct answers have left your review list. Mistakes and skipped speaking segments stay saved for your next review.')} force /></p><p className="mastery-result"><span className="number">{pending.length}</span> <UiText text="لِلْمُرَاجَعَةِ" /></p><div className="result-actions">{pending.length > 0 && <Button className="full-width" onClick={start}><UiText text="مُرَاجَعَةٌ أُخْرَى" /></Button>}<Link className="md-btn md-btn--secondary full-width" to="/"><UiText text="إِلَى رِحْلَتِي" /></Link></div></div>;
  if (!session || !started) return <div className="screen review-screen"><Link className="back-link" to="/"><Icon name="back" /> <UiText text="رِحْلَتِي" /></Link><span className="eyebrow"><UiText text="قَطْرَةٌ أُخْرَى مِنَ الْإِتْقَانِ" /></span><h1 id="main-title" tabIndex={-1}><Text text={l('رَاجِعْ مَا فَاتَكَ', 'Ulangi yang terlewat', 'Review what you missed')} /></h1><p data-tour="review-intro" className="muted review-intro"><Text text={l('أَسْئِلَةٌ مِنْ دُرُوسِكَ، وَمَقَاطِعُ لِلتَّدَرُّبِ عَلَى النُّطْقِ. لَا تَتَغَيَّرُ نَتِيجَةُ الْاِخْتِبَارِ بِالْمُرَاجَعَةِ.', 'Latih kembali jawaban salah dan bagian bicara yang dilewati. Pengulangan ini tidak mengubah nilai kuis atau memberikan hadiah kuis.', 'Practice mistakes and skipped speaking segments. Reviewing does not change exam scores or grant exam rewards.')} /></p>{pending.length || session ? <><div className="review-totals"><Icon name="repeat" /><b className="number">{pending.length}</b><span><UiText text="لِلْمُرَاجَعَةِ" /></span></div><Button data-tour="review-start" className="full-width" onClick={start}>{session ? <UiText text="تَابِعِ الْمُرَاجَعَةَ" /> : <UiText text="اِبْدَأِ الْمُرَاجَعَةَ" />}</Button><ul data-tour="review-list" className="review-list" role="list">{pending.map(source => <li key={source.question.id}><span className="review-source"><Icon name={source.question.kind === 'speak' ? 'mic' : 'book'} /><span><Text text={unitsFor(profile).find(u => u.id === source.unitId)!.title} /></span><span className="small-label">{profile.reviews[source.question.id].reason === 'speech-skipped' ? <UiText text="نُطْقٌ مُؤَجَّلٌ" /> : <UiText text="مُرَاجَعَةٌ" />}</span></span><span className="lesson-arabic"><Text text={source.question.text ?? source.question.prompt} /></span></li>)}</ul></> : <div className="review-empty"><Mascot emote="cheer" decorative /><p><Text text={l('لَيْسَتْ هُنَاكَ أَسْئِلَةٌ مُؤَجَّلَةٌ. تَابِعْ رِحْلَتَكَ!', 'Belum ada jawaban yang perlu diulang. Lanjutkan perjalananmu!', 'No questions are waiting for review. Continue your journey!')} force /></p><Link className="md-btn full-width" to="/"><UiText text="إِلَى رِحْلَتِي" /></Link></div>}</div>;
  const source = questionSource(session.questionIds[session.cursor], profile.language);
  if (!source) return <div className="screen" role="status"><UiText text="جَارٍ تَجْهِيزُ الْمُرَاجَعَةِ…" /></div>;
  const q = listenFallback(source.question, audioReady), response = session.answers[session.cursor];
  const correctText = q.kind === 'order' || q.kind === 'speak' ? q.text?.ar : q.choices?.find(c => c.id === q.answer)?.text;
  return <div className="lesson-screen review-lesson"><header className="lesson-header"><Link className="icon-button" to="/" aria-label="حِفْظُ الْمُرَاجَعَةِ وَالْعَوْدَةُ"><Icon name="cross" /></Link><Progress value={session.cursor / session.questionIds.length * 100} label="تَقَدُّمُ الْمُرَاجَعَةِ" /><span className="number small-label">{session.cursor + 1}/{session.questionIds.length}</span></header><QuestionBody key={q.id} question={q} locked={!!response} quiz={false} hinted={false} onAnswer={(correct, skipped) => { update(p => answerReview(p, q.id, correct, skipped)); if (profile.sound && !skipped) feedbackSound(correct); }}  heading={<><span className="lesson-kicker"><UiText text="الْمُرَاجَعَةُ ·" /> <Text text={unitsFor(profile).find(u => u.id === source.unitId)!.title} /></span><h1 className="question-title" id="main-title" tabIndex={-1}>{q.prompt.ar}<Tr text={q.prompt} /></h1></>} feedback={response && <div className={`feedback-panel ${response.skipped ? 'skipped' : response.correct ? 'correct' : 'wrong'}`} role="status"><div className="feedback-copy"><Icon name={response.correct ? 'check' : 'book'} /><div><b>{response.correct ? <UiText text="أَحْسَنْتَ! تَمَّتْ مُرَاجَعَتُهَا" /> : <UiText text="بَقِيَتْ لِلْمُرَاجَعَةِ" />}</b>{!response.correct && !response.skipped && <><span className="small-label"><UiText text="الْإِجَابَةُ الصَّحِيحَةُ:" /></span><span className={`correct-answer ${q.meaningTest ? 'native-answer' : ''}`} lang={q.meaningTest ? profile.language : 'ar'} dir={q.meaningTest ? 'ltr' : 'rtl'}>{correctText}</span>{q.text && <Tr text={q.text} force />}</>}{response.skipped && <span className="small-label"><UiText text="تَبْقَى فِي الْقَائِمَةِ حَتَّى تَتَدَرَّبَ عَلَيْهَا" /></span>}</div></div><Button className="full-width" variant={response.correct ? 'success' : 'secondary'} autoFocus onClick={() => update(advanceReview)}><UiText text="مُتَابَعَة" /></Button></div>} />
  </div>;
}
