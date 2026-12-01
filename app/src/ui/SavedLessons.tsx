import { Link } from 'react-router-dom';
import { l } from '../domain/content';
import { savedLessons } from '../domain/checkpoints';
import { useProfile } from '../store';
import { Text, Tr } from './Common';
import { Icon } from './Icon';

type Checkpoint = ReturnType<typeof savedLessons>[number];
function ResumeCard({ checkpoint: { unit, activity, session, position, total } }: { checkpoint: Checkpoint }) {
  const saved = !!session.answers[session.cursor];
  return <Link className="resume-card" to={`/unit/${unit.id}/lesson/${activity.id}`}>
    <span className="resume-icon"><Icon name="repeat" /></span>
    <span className="resume-copy">
      <b><Text text={l(`${unit.title.ar} · ${activity.title.ar}`, `${unit.title.id} · ${activity.title.id}`, `${unit.title.en} · ${activity.title.en}`)} /></b>
      <span className="small-label"><Text text={l(
        `${activity.session ? `الْجَلْسَةُ ${activity.session}/3 · ` : ''}السُّؤَالُ ${position}/${total}${saved ? ' · إِجَابَتُكَ مَحْفُوظَةٌ' : ''}`,
        `${activity.session ? `Sesi ${activity.session}/3 · ` : ''}Soal ${position}/${total}${saved ? ' · Jawaban tersimpan' : ''}`,
        `${activity.session ? `Session ${activity.session}/3 · ` : ''}Question ${position}/${total}${saved ? ' · Answer saved' : ''}`,
      )} /></span>
      <Tr text={l('', 'Lanjutkan dari posisi terakhir', 'Continue where you left off')} />
    </span>
  </Link>;
}

export default function SavedLessons() {
  const { profile } = useProfile(), checkpoints = savedLessons(profile);
  if (!checkpoints.length) return null;
  return <section className="saved-lessons" aria-labelledby="saved-lessons-title"><h2 id="saved-lessons-title"><Text text={l('تَابِعْ مِنْ حَيْثُ تَوَقَّفْتَ', 'Lanjutkan belajarmu', 'Continue learning')} /></h2><ResumeCard checkpoint={checkpoints[0]} />
    {checkpoints.length > 1 && <details className="other-lessons"><summary><span><Text text={l('دُرُوسٌ أُخْرَى مَحْفُوظَةٌ', 'Latihan tersimpan lainnya', 'Other saved lessons')} /></span><span className="number">{checkpoints.length - 1}</span></summary><ul role="list">{checkpoints.slice(1).map(checkpoint => <li key={`${checkpoint.unit.id}:${checkpoint.activity.id}`}><ResumeCard checkpoint={checkpoint} /></li>)}</ul></details>}
  </section>;
}
