import UiText from './ui/UiText';
import { demoLink, demoMode } from './domain/demo';
import { lazy, Suspense, useEffect } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useProfile } from './store';
import { localDay, streak } from './domain/progress';
import { activities, l, questions, unitsFor } from './domain/content';
import { Icon, Logo } from './ui/Icon';
import { Text, Progress } from './ui/Common';
import Companion from './ui/Companion';
import Welcome from './screens/Welcome';
import Journey from './screens/Journey';
import UnitScreen from './screens/Unit';
import LessonRoute from './screens/Lesson';
import Wardrobe from './screens/Wardrobe';
import ProfileScreen from './screens/Profile';
import Review from './screens/Review';
import { pendingReviews, questionSource } from './domain/reviews';
import AppAvailability from './ui/AppAvailability';
import Vocabulary from './screens/Vocabulary';
import Summary from './screens/Summary';
import DemoOman from './screens/DemoOman';
import { InfoButton, ItemInfoHost, openItemInfo } from './ui/ItemInfo';
import { TourHost } from './ui/Tour';

const JourneyMap = lazy(() => import('./ui/JourneyMap'));

const navigation = [
  { to: '/', icon: 'route', label: l('رِحْلَتِي', 'Perjalananku', 'My journey'), mobileLabel: l('رِحْلَتِي', 'Perjalananku', 'My journey') },
  { to: '/wardrobe', icon: 'wardrobe', label: l('رَفِيقِي', 'Teman belajarku', 'My companion'), mobileLabel: l('رَفِيقِي', 'Temanku', 'My companion') },
  { to: '/profile', icon: 'person', label: l('حِسَابِي', 'Profil dan pengaturan', 'Profile and settings'), mobileLabel: l('حِسَابِي', 'Akunku', 'My account') },
];
export default function App() {
  const { profile, update, storageError } = useProfile();
  const location = useLocation();
  const mode = demoMode();
  const reviewing = location.pathname === '/review';
  const showingMap = location.pathname === '/map';
  const showingJourney = location.pathname === '/';
  const choosingCompanion = location.pathname === '/wardrobe';
  const showingProfile = location.pathname === '/profile';
  const lesson = location.pathname.includes('/lesson/') || reviewing && !!profile.reviewSession;
  const activeUnit = unitsFor(profile).find(u => u.id === profile.session?.unitId);
  const activeActivity = activeUnit && activities(activeUnit).find(a => a.id === profile.session?.activityId);
  const activeQuestion = activeUnit && activeActivity && questions(activeUnit, activeActivity, profile.language, profile.session!.questionVersion ?? 1)[profile.session!.cursor];
  const reviewQuestion = profile.reviewSession && questionSource(profile.reviewSession.questionIds[profile.reviewSession.cursor], profile.language)?.question;
  const translationLocked = reviewing ? !!reviewQuestion?.meaningTest : lesson && (activeActivity?.kind === 'quiz' || !!activeQuestion?.meaningTest);
  useEffect(() => {
    document.title = `مِدَاد · ${showingMap ? 'الْخَرِيطَةُ' : location.pathname === '/summary' ? 'حَصِيلَةُ رِحْلَتِي' : location.pathname.includes('wardrobe') ? 'رَفِيقِي' : location.pathname.includes('profile') ? 'حِسَابِي' : location.pathname.includes('unit') ? 'تَعَلَّمِ الْعَرَبِيَّةَ' : reviewing ? 'الْمُرَاجَعَةُ' : 'رِحْلَتِي'}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector<HTMLElement>('#main-title')?.focus({ preventScroll: true });
  }, [location.pathname, showingMap]);
  const count = Object.values(profile.mastery).filter(n => n >= 3).length;
  const total = unitsFor(profile).reduce((n, u) => n + u.words.length, 0);
  return <>
    <a className="skip-link" href="#main-title" onClick={event => { event.preventDefault(); document.getElementById('main-title')?.focus(); }}><UiText text={"اِنْتَقِلْ إِلَى الْمُحْتَوَى"} /></a>
    <AppAvailability learning={lesson} />
    {(mode === 'journey' || mode === 'explore') && <div className="demo-session-banner" role="note" aria-label={profile.language === 'id' ? 'Mode demo' : 'Demo mode'}>
      <span lang="en" dir="ltr">DEMO</span>
      <a className="demo-session-exit" href={demoLink(null)} aria-label={profile.language === 'id' ? 'Keluar dari demo' : 'Exit demo'} title={profile.language === 'id' ? 'Keluar dari demo' : 'Exit demo'}><Icon name="cross" /></a>
    </div>}
    <ItemInfoHost />
    {profile.onboarded && <TourHost />}
    {storageError && <div className="storage-warning" role="status"><Text text={l('تَعَذَّرَ حِفْظُ التَّقَدُّمِ عَلَى هَذَا الْجِهَازِ. سَيَضِيعُ التَّقَدُّمُ الْجَدِيدُ عِنْدَ إِغْلَاقِ الصَّفْحَةِ.', 'Penyimpanan tidak tersedia atau datanya tidak terbaca. Progres baru hanya bertahan selama halaman terbuka. Data lama tidak ditimpa.', 'Storage is unavailable or unreadable. New progress lasts only while this page is open. Existing data is not overwritten.')} force /></div>}
    {!profile.onboarded ? <Routes><Route path="/welcome" element={<Welcome />} /><Route path="*" element={<Navigate to="/welcome" replace />} /></Routes> : showingMap ? <Suspense><JourneyMap /></Suspense> : <div className={`app-layout ${lesson ? 'in-lesson' : ''} ${choosingCompanion ? 'in-wardrobe' : ''} ${showingJourney ? 'in-journey' : ''} ${showingProfile ? 'in-profile' : ''} ${lesson || choosingCompanion || showingJourney || showingProfile ? 'viewport-page' : ''}`}>
      <aside className="sidebar">
        <NavLink to="/" className="brand-link" aria-label="مِدَاد، رِحْلَتِي"><Logo /></NavLink>
        <nav aria-label="التَّنَقُّلُ الرَّئِيسِيُّ" className="desktop-nav">{navigation.map(n => <NavLink key={n.to} data-tour={n.to === '/' ? 'nav-journey' : `nav${n.to.replace('/', '-')}`} to={n.to} end={n.to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon name={n.icon} /><span><Text text={n.label} /></span></NavLink>)}</nav>
        <div className="sidebar-bottom"><Companion className="sidebar-mascot" bubbles={!lesson} /></div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <NavLink to="/" className="mobile-logo" aria-label="مِدَاد"><Logo mark /></NavLink>
          <div data-tour="stats" className="stats-row" role="group" aria-label="إِحْصَائِيَّاتُكَ">
            <button type="button" onClick={() => openItemInfo('streak')} className="stat stat-streak" aria-label={`سِلْسِلَةٌ: ${streak(profile)} أَيَّامٍ`}><Icon name="lantern" /><b className="number">{streak(profile)}</b></button>
            <button type="button" onClick={() => openItemInfo('dates')} className="stat stat-dates" aria-label={`تَمْرٌ: ${profile.dates}`}><Icon name="dates" /><b className="number">{profile.dates}</b></button>
            <button type="button" onClick={() => openItemInfo('xp')} className="stat stat-xp" aria-label={`نِقَاطُ الْخِبْرَةِ: ${profile.xp}`}><Icon name="star" /><b className="number">{profile.xp}</b></button>
          </div>
          <div className="topbar-actions">
          <button type="button" className={`demo-toggle ${mode ? 'selected' : ''}`} aria-pressed={!!mode} aria-label={mode ? 'اُخْرُجْ مِنَ التَّجْرِبَةِ' : 'وَضْعُ التَّجْرِبَةِ'}
            title={profile.language === 'id' ? (mode ? 'Keluar dari Mode Demo' : 'Mode Demo: semua pelajaran terbuka, progres terpisah dari profilmu') : (mode ? 'Exit demo mode' : 'Demo mode: every lesson unlocked, progress kept separate from your profile')}
            onClick={() => window.location.assign(demoLink(mode ? null : 'explore'))}><span className="demo-switch" aria-hidden="true"><i /></span><span lang="en" dir="ltr">Demo</span></button>
          <button data-tour="translation" className={`icon-button translation-toggle ${profile.translation ? 'selected' : ''}`} type="button" aria-label={translationLocked ? 'التَّرْجَمَةُ مُقْفَلَةٌ فِي هَذَا السُّؤَالِ' : 'تَرْجَمَة'} aria-pressed={profile.translation} disabled={translationLocked} onClick={() => update(p => ({ ...p, translation: !p.translation }))}><Icon name="translate" /><span><UiText text={"تَرْجَمَة"} /></span></button>
          </div>
        </header>
        <main id="main-content"><Routes>
          <Route path="/" element={<Journey />} />
          <Route path="/unit/:unitId" element={<UnitScreen />} />
          <Route path="/unit/:unitId/words" element={<Vocabulary />} />
          <Route path="/unit/:unitId/lesson/:activityId" element={<LessonRoute />} />
          <Route path="/wardrobe" element={<Wardrobe />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/review" element={<Review />} />
          <Route path="/summary" element={<Summary />} />
          <Route path="/demo/oman" element={<DemoOman />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes></main>
        {showingJourney && <div id="journey-action-root" className="journey-action-dock" />}
        <nav className="mobile-nav" aria-label="التَّنَقُّلُ عَلَى الْهَاتِفِ">{navigation.map(n => <NavLink to={n.to} data-tour={n.to === '/' ? 'nav-journey' : `nav${n.to.replace('/', '-')}`} end={n.to === '/'} key={n.to} className={({ isActive }) => isActive ? 'active' : ''}><Icon name={n.icon} /><span><Text text={n.mobileLabel} /></span></NavLink>)}</nav>
      </div>
      <aside className="journey-aside">
        <div className="aside-card"><div className="aside-title"><span className="mini-badge"><Icon name="book" /></span><h2><UiText text={"قَطَرَاتُ الْمَعْرِفَةِ"} /></h2><InfoButton item="mastery" className="aside-info" /></div><p className="mastery-count"><b className="number">{count}</b><span> / <span className="number">{total}</span></span></p><p className="muted"><Text text={l('كَلِمَةً أَتْقَنْتَهَا', 'Kosakata yang sudah dikuasai', 'Vocabulary entries mastered')} /></p><Progress value={count / total * 100} label="الْمُفْرَدَاتُ الْمَحْفُوظَةُ" /></div>
        <div className="aside-card daily-card"><Icon name="lantern" /><h2><UiText text={profile.activityDays.includes(localDay()) ? 'فَانُوسُكَ مُضِيءٌ الْيَوْمَ!' : 'أَضِئْ فَانُوسَكَ الْيَوْمَ'} /></h2></div>
        {pendingReviews(profile).length > 0 && <NavLink className="aside-review-link" to="/review"><Icon name="repeat" /> <UiText text={"الْمُرَاجَعَةُ"} /> <span className="number">{pendingReviews(profile).length}</span></NavLink>}
      </aside>
    </div>}
  </>;
}
