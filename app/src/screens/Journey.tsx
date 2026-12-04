import UiText from '../ui/UiText';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import routes from '../../../design-system/assets/rihlah/routes.json';
import curriculum from '../../../design-system/assets/rihlah/curriculum.json';
import { useProfile } from '../store';
import { activities, activityKey, l, unitsFor } from '../domain/content';
import { isActivityUnlocked } from '../domain/progress';
import { savedLessons } from '../domain/checkpoints';
import { Text, Tr, Vehicle } from '../ui/Common';
import Companion from '../ui/Companion';
import { Icon } from '../ui/Icon';
import { activityIcons } from '../ui/iconAssets';
import { pendingReviews } from '../domain/reviews';
import { demoCompleted } from '../domain/checkpoints';
import SavedLessons from '../ui/SavedLessons';
import StationList from '../ui/StationList';
import { useTour } from '../ui/Tour';
import '../stations.css';

const StationMap = lazy(() => import('../ui/StationMap'));

// Sidebar (satu-satunya maskot beranda di desktop) hilang di <=760 px, jadi di HP maskot dipasang di baris kendaraan.
// Sengaja lewat matchMedia, bukan CSS saja, agar tidak ada dua wilayah aria-live maskot di DOM pada satu waktu.
function usePhoneCompanion() {
  const query = () => window.matchMedia('(max-width: 760px)');
  const [on, setOn] = useState(() => query().matches);
  useEffect(() => {
    const mq = query();
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return on;
}

/** Langkah pertama yang terbuka dan belum selesai, agar pengguna tahu harus ke mana setelah ini. */
function NextStep() {
  const { profile } = useProfile();
  if (savedLessons(profile).length) return null;
  for (const unit of unitsFor(profile)) {
    const list = activities(unit), index = list.findIndex(a => isActivityUnlocked(profile, unit, a.id) && !profile.completedActivities.includes(activityKey(unit.id, a.id)));
    if (index < 0) continue;
    const activity = list[index];
    return <section className="saved-lessons" aria-labelledby="next-step-title"><h2 id="next-step-title"><Text force text={l('الْخُطْوَةُ التَّالِيَةُ', 'Langkah berikutnya', 'Next step')} /></h2>
      <Link className="resume-card" to={`/unit/${unit.id}/lesson/${activity.id}`}><span className="resume-icon"><Icon name={activityIcons[activity.kind] ?? 'book'} /></span><span className="resume-copy"><b><Text text={unit.title} /> · <Text text={activity.title} />{activity.session ? <span className="number"> {activity.session}/3</span> : null}</b><Tr force text={l('', `Langkah ${index + 1} dari ${list.length} di wahdah ini`, `Step ${index + 1} of ${list.length} in this unit`)} /></span></Link>
    </section>;
  }
  return null;
}

export default function Journey() {
  const { profile } = useProfile();
  const phone = usePhoneCompanion();
  useTour('home');
  return <div className="screen journey-screen">
    <div className="page-heading"><div><h1 id="main-title" tabIndex={-1}><Text text={l('رِحْلَتِي', 'Perjalananku', 'My journey')} /></h1></div><Link data-tour="map" className="map-button" to="/map" aria-label="خَرِيطَةُ الرِّحْلَةِ"><Icon name="globe" /><span><UiText text="الْخَرِيطَةُ" /></span></Link></div>
    <section className="journey-hero" aria-labelledby="region-title">
      <div className="hero-copy">
        <span className="region-kicker" lang="en" dir="ltr">A1</span>
        <h2 id="region-title"><Text text={routes.routes.id[0].region} /></h2>
        <span className="route-label" dir="ltr">Jakarta → Muscat</span>
      </div>
      {!phone && <Vehicle className="hero-vehicle" />}
      {phone && <div className="journey-companion-slot"><Companion className="journey-companion" bubbles /></div>}
    </section>
    {demoCompleted(profile) && <Link className="demo-complete-card" to="/summary"><Icon name="trophy" /><span><b><Text text={l('حَصِيلَةُ رِحْلَتِي', 'Ringkasan perjalanan', 'Journey summary')} /></b></span></Link>}
    <SavedLessons />
    <NextStep />
    {(pendingReviews(profile).length > 0 || profile.reviewSession) && <Link className="review-card" to="/review"><span className="resume-icon"><Icon name="book" /></span><span><b>{profile.reviewSession ? <UiText text="تَابِعِ الْمُرَاجَعَةَ" /> : <UiText text="رَاجِعْ مَا فَاتَكَ" />}</b><Tr text={l('', 'Jawaban salah dan latihan bicara yang tersimpan', 'Saved mistakes and speaking practice')} /></span><span className="number">{pendingReviews(profile).length}</span></Link>}
    <div className="section-heading"><h2><Text text={l('مَحَطَّاتُكَ الْأُولَى', 'Pelabuhan pertamamu', 'Your first ports')} /></h2><span className="small-label number" dir="ltr">{profile.rewardedUnits.length} / 3</span></div>
    <Suspense fallback={<StationList />}><StationMap /></Suspense>
    <div className="station-next"><Icon name="lock" /><span><b><UiText text={curriculum.wahdah[3].title} /></b><span className="small-label"><UiText text="قَرِيبًا · الْوَحْدَةُ الرَّابِعَةُ" /></span></span></div>
  </div>;
}
