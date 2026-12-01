import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import routes from '../../../design-system/assets/rihlah/routes.json';
import curriculum from '../../../design-system/assets/rihlah/curriculum.json';
import { useProfile } from '../store';
import { l } from '../domain/content';
import { Text, Tr, Vehicle } from '../ui/Common';
import Companion from '../ui/Companion';
import { Icon } from '../ui/Icon';
import { pendingReviews } from '../domain/reviews';
import { demoCompleted } from '../domain/checkpoints';
import SavedLessons from '../ui/SavedLessons';
import StationList from '../ui/StationList';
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

export default function Journey() {
  const { profile } = useProfile();
  const phone = usePhoneCompanion();
  const companionLabel = profile.translation
    ? `رَفِيقُكَ فِي الرِّحْلَةِ — ${profile.language === 'id' ? 'Teman perjalananmu' : 'Your journey companion'}`
    : 'رَفِيقُكَ فِي الرِّحْلَةِ';
  return <div className="screen journey-screen">
    <div className="page-heading"><div><h1 id="main-title" tabIndex={-1}><Text text={l('رِحْلَتِي', 'Perjalananku', 'My journey')} /></h1></div><Link className="map-button" to="/map"><Icon name="globe" /><span><Text text={l('الْخَرِيطَةُ', 'Peta', 'Map')} /></span></Link></div>
    <section className="journey-hero" aria-labelledby="region-title">
      <div className="hero-copy">
        <span className="region-kicker" lang="en" dir="ltr">A1</span>
        <h2 id="region-title"><Text text={routes.routes.id[0].region} /></h2>
        <span className="route-label" dir="ltr">Jakarta → Muscat</span>
      </div>
      {!phone && <Vehicle className="hero-vehicle" />}
      {phone && <div className="journey-companion-slot"><Companion className="journey-companion" label={companionLabel} bubbles /></div>}
    </section>
    {demoCompleted(profile) && <Link className="demo-complete-card" to="/summary"><Icon name="trophy" /><span><b><Text text={l('حَصِيلَةُ رِحْلَتِي', 'Ringkasan perjalanan', 'Journey summary')} /></b></span></Link>}
    <SavedLessons />
    {(pendingReviews(profile).length > 0 || profile.reviewSession) && <Link className="review-card" to="/review"><span className="resume-icon"><Icon name="book" /></span><span><b><Text text={profile.reviewSession ? l('تَابِعِ الْمُرَاجَعَةَ', 'Lanjutkan ulasan', 'Continue review') : l('رَاجِعْ مَا فَاتَكَ', 'Tinjau yang terlewat', 'Review what you missed')} /></b><Tr text={l('', 'Jawaban salah dan latihan bicara yang tersimpan', 'Saved mistakes and speaking practice')} /></span><span className="number">{pendingReviews(profile).length}</span></Link>}
    <div className="section-heading"><h2><Text text={l('مَحَطَّاتُكَ الْأُولَى', 'Pelabuhan pertamamu', 'Your first ports')} /></h2><span className="small-label number" dir="ltr">{profile.rewardedUnits.length} / 3</span></div>
    <Suspense fallback={<StationList />}><StationMap /></Suspense>
    <div className="station-next"><Icon name="lock" /><span><b><Text text={l(curriculum.wahdah[3].title, 'Keluargaku', 'My family')} /></b><span className="small-label"><Text text={l('قَرِيبًا · الْوَحْدَةُ الرَّابِعَةُ', 'Segera · Unit keempat', 'Coming soon · Unit four')} /></span></span></div>
  </div>;
}
