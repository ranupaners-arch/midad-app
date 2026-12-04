import UiText from './UiText';
import { Link } from 'react-router-dom';
import { l } from '../domain/content';
import { savedLessons } from '../domain/checkpoints';
import { useProfile } from '../store';
import { Text, Tr } from './Common';
import { Icon } from './Icon';
import { activityIcons } from './iconAssets';

type Checkpoint = ReturnType<typeof savedLessons>[number];
function ResumeCard({ checkpoint: { unit, activity, session, position, total } }: { checkpoint: Checkpoint }) {
  return <Link className="resume-card" to={`/unit/${unit.id}/lesson/${activity.id}`}>
    <span className="resume-icon"><Icon name={activityIcons[activity.kind] ?? 'book'} /></span>
    <span className="resume-copy"><b><Text text={unit.title} /> · <Text text={activity.title} /></b><span className="small-label">{activity.session && <><UiText text="الْجَلْسَةُ" /> <span className="number">{activity.session}/3</span> · </>}<UiText text="السُّؤَالُ" /> <span className="number">{position}/{total}</span>{session.answers[session.cursor] && <UiText text="· إِجَابَتُكَ مَحْفُوظَةٌ" />}</span><Tr text={l('', 'Lanjutkan dari posisi terakhir', 'Continue where you left off')} /></span>
  </Link>;
}

export default function SavedLessons() {
  const { profile } = useProfile(), checkpoints = savedLessons(profile);
  if (!checkpoints.length) return null;
  return <section className="saved-lessons" aria-labelledby="saved-lessons-title"><h2 id="saved-lessons-title"><Text text={l('تَابِعْ مِنْ حَيْثُ تَوَقَّفْتَ', 'Lanjutkan belajarmu', 'Continue learning')} /></h2><ResumeCard checkpoint={checkpoints[0]} />
    {checkpoints.length > 1 && <details className="other-lessons"><summary><span className="disclosure-title"><UiText text="دُرُوسٌ أُخْرَى مَحْفُوظَةٌ" /></span><span className="number">{checkpoints.length - 1}</span><Icon line name="chevron" className="disclosure-chevron" /></summary><ul role="list">{checkpoints.slice(1).map(checkpoint => <li key={`${checkpoint.unit.id}:${checkpoint.activity.id}`}><ResumeCard checkpoint={checkpoint} /></li>)}</ul></details>}
  </section>;
}
