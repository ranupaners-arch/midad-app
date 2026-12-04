import UiText from '../ui/UiText';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { activities, activityKey, l, unitsFor } from '../domain/content';
import { isActivityUnlocked, isUnitUnlocked, lessonCheckpoint, masteryPct, openChest } from '../domain/progress';
import { useProfile } from '../store';
import { Button, Dialog, Mascot, Progress, Text, Tr } from '../ui/Common';
import { Icon } from '../ui/Icon';
import { activityIcons } from '../ui/iconAssets';
import { useTour } from '../ui/Tour';

const languageNotes = new Map([
  [1, l(
    '«مَسَاءُ الْخَيْرِ» تَحِيَّةُ الْمَسَاءِ، وَ«تُصْبِحُ عَلَى خَيْرٍ» تُقَالُ قَبْلَ النَّوْمِ. فِي «حَالُكَ» وَ«حَالُكِ» تَدُلُّ النِّهَايَةُ عَلَى مَنْ تُخَاطِبُهُ. وَ«آسِفٌ» أَوْ «آسِفَةٌ» تَدُلُّ عَلَى مَنْ يَعْتَذِرُ.',
    'مَسَاءُ الْخَيْرِ adalah sapaan sore atau malam. تُصْبِحُ عَلَى خَيْرٍ diucapkan sebelum tidur. Akhiran ـكَ dan ـكِ pada حَالُكَ dan حَالُكِ mengikuti lawan bicara. Pilihan آسِفٌ atau آسِفَةٌ mengikuti orang yang meminta maaf.',
    'Use مَسَاءُ الْخَيْرِ to greet someone in the evening and تُصْبِحُ عَلَى خَيْرٍ before sleep. The endings in حَالُكَ and حَالُكِ mark who you are speaking to. The forms آسِفٌ and آسِفَةٌ mark who is apologizing.',
  )],
  [3, l(
    'نَقُولُ: عُمْرِي عِشْرُونَ سَنَةً، وَرَقْمُ غُرْفَتِي اثْنَا عَشَرَ. وَنَقْرَأُ رَقْمَ الْهَاتِفِ رَقْمًا رَقْمًا.',
    'Umur: dua puluh tahun. Nomor kamar: dua belas. Untuk nomor telepon, baca tiap digit secara terpisah. Misalnya, 84061 dibaca delapan, empat, nol, enam, satu.',
    'Age: twenty years. Room number: twelve. Read a phone number one digit at a time. For example, 84061 is eight, four, zero, six, one.',
  )],
]);

export default function UnitScreen() {
  const { unitId } = useParams(), { profile, update } = useProfile();
  const [chest, setChest] = useState(false);
  useTour('unit');
  const unit = unitsFor(profile).find(u => u.id === Number(unitId));
  if (!unit || !isUnitUnlocked(profile, unit.id)) return <Navigate to="/" replace />;
  const list = activities(unit), pct = masteryPct(profile, unit);
  const note = unit.curriculum === 'shaharil' ? languageNotes.get(unit.id) : undefined;
  const next = list.find(a => isActivityUnlocked(profile, unit, a.id) && lessonCheckpoint(profile, unit.id, a.id))
    ?? list.find(a => isActivityUnlocked(profile, unit, a.id) && !profile.completedActivities.includes(activityKey(unit.id, a.id)))
    ?? list[0];
  const continuing = !!lessonCheckpoint(profile, unit.id, next.id) || profile.completedActivities.some(key => key.startsWith(`u${unit.id}:`));
  const chestUnlocked = profile.completedActivities.includes(activityKey(unit.id, 'dialogue'));
  return <div className="screen unit-screen">
    <Link to="/" className="back-link"><Icon name="back" /> <UiText text="رِحْلَتِي" /></Link>
    <div className="unit-screen-heading"><span className="eyebrow"><UiText text="الْوَحْدَةُ" /> <span className="number">{unit.id}</span> · <span lang="en" dir="ltr">A1</span></span><h1 id="main-title" tabIndex={-1}><Text text={unit.title} /></h1></div>
    <section data-tour="unit-mastery" className="mastery-card" aria-label="إِتْقَانُ الْمُفْرَدَاتِ"><Mascot emote={pct >= 80 ? 'cheer' : 'think'} decorative /><div><b><Text text={l('إِتْقَانُ الْمُفْرَدَاتِ', 'Penguasaan kosakata', 'Vocabulary mastery')} /></b><span className="mastery-detail"><span className="number">{unit.words.filter(w => (profile.mastery[w.idKey] ?? 0) >= 3).length}/{unit.words.length}</span> <UiText text="كَلِمَةً مَحْفُوظَةً" /></span><Progress value={pct} label="نِسْبَةُ الْمُفْرَدَاتِ الْمَحْفُوظَةِ" /></div><span className="percentage number">{pct}%</span></section>
    <Link data-tour="unit-start" className="md-btn full-width unit-start" to={`/unit/${unit.id}/lesson/${next.id}`}><Text text={continuing ? l('تَابِعِ التَّعَلُّمَ', 'Lanjutkan belajar', 'Continue learning') : l('اِبْدَأِ التَّعَلُّمَ', 'Mulai belajar', 'Start learning')} /></Link>
    <ol className="activity-list" role="list">{list.map((activity, index) => {
      const unlocked = isActivityUnlocked(profile, unit, activity.id), done = profile.completedActivities.includes(activityKey(unit.id, activity.id)), checkpoint = lessonCheckpoint(profile, unit.id, activity.id);
      const inner = <><span className={`activity-icon ${done ? 'done' : ''}`}><Icon name={checkpoint ? 'repeat' : done ? 'check' : unlocked ? activityIcons[activity.kind] : 'lock'} /></span><span className="activity-info"><b>{activity.title.ar}{activity.session && <span className="session-label"> · {[<UiText text="الْجَلْسَةُ الْأُولَى" />, <UiText text="الْجَلْسَةُ الثَّانِيَةُ" />, <UiText text="الْجَلْسَةُ الثَّالِثَةُ" />][activity.session - 1]}</span>}</b><Tr text={activity.title} small /><span className="small-label">{activity.words ? <><span className="number">{activity.words.length}</span> <UiText text="كَلِمَاتٍ · تَعَلُّمٌ وَمُرَاجَعَةٌ" /></> : activity.kind === 'quiz' ? <UiText text="١٠ أَسْئِلَةٍ · النَّجَاحُ مِنْ ٨٠٪" /> : activity.kind === 'dialogue' ? <UiText text="اُنْظُرْ، وَاسْتَمِعْ، وَأَعِدْ" /> : activity.kind === 'reading' ? <UiText text="اِقْرَأْ وَافْهَمْ" /> : <UiText text="خُطْوَةٌ نَحْوَ الْإِتْقَانِ" />}</span>{checkpoint && <span className="checkpoint-note"><UiText text="تَقَدُّمُكَ مَحْفُوظٌ" /></span>}</span><span className="activity-state">{checkpoint ? <UiText text="مُتَابَعَة" /> : done ? <UiText text="مُرَاجَعَةٌ" /> : unlocked ? <UiText text="اِبْدَأْ" /> : <UiText text="مُقْفَلٌ" />}</span></>;
      return <li key={activity.id}>{unlocked ? <Link data-tour={index === 0 ? 'unit-first-activity' : undefined} className="activity-card" to={`/unit/${unit.id}/lesson/${activity.id}`}>{inner}</Link> : <div data-tour={index === 0 ? 'unit-first-activity' : undefined} className="activity-card locked" aria-disabled="true">{inner}</div>}
        {activity.kind === 'dialogue' && <button data-tour="unit-chest" className={`chest-card ${profile.chestRewards[unit.id] ? 'claimed' : ''}`} disabled={!chestUnlocked} onClick={() => { update(p => openChest(p, unit.id)); setChest(true); }}><Icon name={chestUnlocked ? 'chest' : 'lock'} /><span><b>{profile.chestRewards[unit.id] ? <UiText text="كَنْزُكَ" /> : <UiText text="كَنْزٌ فِي الطَّرِيقِ" />}</b><span className="small-label">{chestUnlocked ? profile.chestRewards[unit.id] ? <UiText text="تَمَّ فَتْحُهُ" /> : <UiText text="اِفْتَحْ هَدِيَّتَكَ" /> : <UiText text="بَعْدَ إِكْمَالِ الْحِوَارِ" />}</span></span><Icon name="star" /></button>}
        {index === list.length - 2 && <p data-tour="unit-quiz" className="quiz-requirement"><Text text={l('أَكْمِلِ الْخُطُوَاتِ، وَاحْفَظْ ٨٠٪ مِنَ الْمُفْرَدَاتِ لِفَتْحِ الْاِخْتِبَارِ. الْكَلِمَةُ تَحْتَاجُ ثَلَاثَ إِجَابَاتٍ صَحِيحَةٍ.', 'Selesaikan semua langkah dan kuasai 80% kosakata untuk membuka kuis. Setiap kata perlu tiga jawaban benar. Ulangi sesi kosakata untuk memperbaiki kata yang terlewat.', 'Finish all steps and master 80% of the vocabulary to unlock the quiz. Each word needs three correct answers. Revisit vocabulary sessions to review missed words.')} /></p>}
      </li>;
    })}</ol>
    <Link data-tour="unit-words" className="vocabulary-open-link" to={`/unit/${unit.id}/words`}><Icon name="book" /><span><Text text={l('مُفْرَدَاتُ هَذِهِ الْوَحْدَةِ', 'Kosakata dan penguasaan wahdah ini', 'This unit’s vocabulary and mastery')} /></span><span className="number">{unit.words.length}</span></Link>
    <details className="unit-note"><summary><span className="disclosure-title"><Text text={l('مَا سَأَتَعَلَّمُهُ', 'Tujuan belajar', 'Learning goals')} /></span><Icon line name="chevron" className="disclosure-chevron" /></summary><p><Text text={unit.subtitle} /></p></details>
    {note && <details className="unit-note language-note"><summary><span className="disclosure-title"><Text text={l('مُلَاحَظَةٌ لُغَوِيَّةٌ', 'Catatan bahasa', 'Language note')} /></span><Icon line name="chevron" className="disclosure-chevron" /></summary><p><Text text={note} /></p></details>}
    <Dialog open={chest} title="وَجَدْتَ كَنْزًا!" onClose={() => setChest(false)}><Mascot emote="cheer" className="reward-mascot" decorative /><p className="center"><Text text={l('هَدِيَّةٌ صَغِيرَةٌ لِرِحْلَتِكَ: عَشْرُ تَمَرَاتٍ وَأَدَاةٌ لِرَفِيقِكَ.', 'Hadiah peti: 10 kurma dan satu aksesori teman belajarmu. Hadiah tersimpan dan hanya diberikan sekali.', 'Your chest reward: 10 dates and an accessory for your companion. Saved and awarded only once.')} force /></p><div className="reward-item"><Icon name="chest" /><b>{unit.id === 1 ? <UiText text="فَانُوسٌ" /> : unit.id === 2 ? <UiText text="طَاقِيَّةٌ" /> : <UiText text="وِشَاحٌ" />}</b></div><Link className="md-btn full-width" to="/wardrobe"><UiText text="جَرِّبْهُ" /></Link><Button variant="secondary" className="full-width" onClick={() => setChest(false)}><UiText text="مُتَابَعَة" /></Button></Dialog>
  </div>;
}
