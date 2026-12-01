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

const JourneyMap = lazy(() => import('./ui/JourneyMap'));

const navigation = [
  { to: '/', icon: 'route', label: l('رِحْلَتِي', 'Perjalananku', 'My journey'), mobileLabel: l('رِحْلَتِي', 'Perjalanan', 'Journey') },
  { to: '/wardrobe', icon: 'wardrobe', label: l('رَفِيقِي', 'Teman belajarku', 'My companion'), mobileLabel: l('رَفِيقِي', 'Teman', 'Companion') },
  { to: '/profile', icon: 'person', label: l('حِسَابِي', 'Profil dan pengaturan', 'Profile and settings'), mobileLabel: l('حِسَابِي', 'Profil', 'Profile') },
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
    document.title = `مِدَاد — ${showingMap ? 'الْخَرِيطَةُ' : location.pathname === '/summary' ? 'حَصِيلَةُ رِحْلَتِي' : location.pathname.includes('wardrobe') ? 'رَفِيقِي' : location.pathname.includes('profile') ? 'حِسَابِي' : location.pathname.includes('unit') ? 'تَعَلَّمِ الْعَرَبِيَّةَ' : reviewing ? 'الْمُرَاجَعَةُ' : 'رِحْلَتِي'}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector<HTMLElement>('#main-title')?.focus({ preventScroll: true });
  }, [location.pathname, showingMap]);
  const count = Object.values(profile.mastery).filter(n => n >= 3).length;
  const total = unitsFor(profile).reduce((n, u) => n + u.words.length, 0);
  const journeyA11y = (arabic: string, id: string, en: string) => showingJourney && profile.translation
    ? `${arabic} — ${profile.language === 'id' ? id : en}`
    : arabic;
  const daily = profile.activityDays.includes(localDay())
    ? l('فَانُوسُكَ مُضِيءٌ الْيَوْمَ!', 'Lentermu menyala hari ini!', 'Your lantern is lit today!')
    : l('أَضِئْ فَانُوسَكَ الْيَوْمَ', 'Nyalakan lentermu hari ini', 'Light your lantern today');
  return <>
    <a className="skip-link" href="#main-title" onClick={event => { event.preventDefault(); document.getElementById('main-title')?.focus(); }}>{showingJourney ? <Text text={l('اِنْتَقِلْ إِلَى الْمُحْتَوَى', 'Langsung ke konten', 'Skip to content')} /> : 'اِنْتَقِلْ إِلَى الْمُحْتَوَى'}</a>
    <AppAvailability learning={lesson} />
    {(mode === 'journey' || mode === 'explore') && <div className="availability-banner demo-session-banner">
      <strong><Text text={l('وَضْعُ التَّجْرِبَةِ', 'Mode Demo', 'Demo mode')} /></strong>
      <a className="text-button" href={demoLink(null)} aria-label={profile.language === 'id' ? 'Keluar dari demo' : 'Exit demo'}>اُخْرُجْ</a>
    </div>}
    <ItemInfoHost />
    {storageError && <div className="storage-warning" role="status"><Text text={l('تَعَذَّرَ حِفْظُ التَّقَدُّمِ عَلَى هَذَا الْجِهَازِ. سَيَضِيعُ التَّقَدُّمُ الْجَدِيدُ عِنْدَ إِغْلَاقِ الصَّفْحَةِ.', 'Penyimpanan tidak tersedia atau datanya tidak terbaca. Progres baru hanya bertahan selama halaman terbuka. Data lama tidak ditimpa.', 'Storage is unavailable or unreadable. New progress lasts only while this page is open. Existing data is not overwritten.')} force /></div>}
    {!profile.onboarded ? <Routes><Route path="/welcome" element={<Welcome />} /><Route path="*" element={<Navigate to="/welcome" replace />} /></Routes> : showingMap ? <Suspense><JourneyMap /></Suspense> : <div className={`app-layout ${lesson ? 'in-lesson' : ''} ${choosingCompanion ? 'in-wardrobe' : ''} ${showingJourney ? 'in-journey' : ''} ${showingProfile ? 'in-profile' : ''} ${lesson || choosingCompanion || showingJourney || showingProfile ? 'viewport-page' : ''}`}>
      <aside className="sidebar">
        <NavLink to="/" className="brand-link" aria-label={journeyA11y('مِدَاد — رِحْلَتِي', 'Midad — Perjalananku', 'Midad — My journey')}><Logo /></NavLink>
        <nav aria-label="التَّنَقُّلُ الرَّئِيسِيُّ" className="desktop-nav">{navigation.map(n => <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon name={n.icon} /><span><Text text={n.label} /></span></NavLink>)}</nav>
        <div className="sidebar-bottom"><Companion className="sidebar-mascot" label={journeyA11y('رَفِيقُكَ فِي الرِّحْلَةِ', 'Teman perjalananmu', 'Your journey companion')} bubbles={!lesson} /></div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <NavLink to="/" className="mobile-logo" aria-label="مِدَاد"><Logo mark /></NavLink>
          <div className="stats-row" role="group" aria-label={journeyA11y('إِحْصَائِيَّاتُكَ', 'Statistikmu', 'Your statistics')}>
            <button type="button" onClick={() => openItemInfo('streak')} className="stat stat-streak" aria-label={journeyA11y(`سِلْسِلَةٌ: ${streak(profile)} أَيَّامٍ`, `Rentetan: ${streak(profile)} hari`, `Streak: ${streak(profile)} days`)}><Icon name="lantern" /><b className="number">{streak(profile)}</b></button>
            <button type="button" onClick={() => openItemInfo('dates')} className="stat stat-dates" aria-label={journeyA11y(`تَمْرٌ: ${profile.dates}`, `Kurma: ${profile.dates}`, `Dates: ${profile.dates}`)}><Icon name="dates" /><b className="number">{profile.dates}</b></button>
            <button type="button" onClick={() => openItemInfo('xp')} className="stat stat-xp" aria-label={journeyA11y(`نِقَاطُ الْخِبْرَةِ: ${profile.xp}`, `Poin pengalaman: ${profile.xp}`, `Experience points: ${profile.xp}`)}><Icon name="star" /><b className="number">{profile.xp}</b></button>
          </div>
          <button className={`icon-button translation-toggle ${profile.translation ? 'selected' : ''}`} type="button" aria-label={translationLocked ? 'التَّرْجَمَةُ مُقْفَلَةٌ فِي هَذَا السُّؤَالِ' : journeyA11y('تَرْجَمَة', 'Terjemahan', 'Translation')} aria-pressed={profile.translation} disabled={translationLocked} onClick={() => update(p => ({ ...p, translation: !p.translation }))}><Icon name="translate" /><span className="translation-toggle-copy">{showingJourney ? <Text text={l('تَرْجَمَة', 'Terjemahan', 'Translation')} /> : 'تَرْجَمَة'}</span></button>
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
        <nav className="mobile-nav" aria-label={journeyA11y('التَّنَقُّلُ عَلَى الْهَاتِفِ', 'Navigasi ponsel', 'Mobile navigation')}>{navigation.map(n => <NavLink to={n.to} end={n.to === '/'} key={n.to} className={({ isActive }) => isActive ? 'active' : ''}><Icon name={n.icon} /><span>{showingJourney ? <Text text={n.mobileLabel} /> : n.label.ar}</span></NavLink>)}</nav>
      </div>
      <aside className="journey-aside">
        <div className="aside-card"><div className="aside-title"><span className="mini-badge"><Icon name="book" /></span><h2>{showingJourney ? <Text text={l('قَطَرَاتُ الْمَعْرِفَةِ', 'Tetes pengetahuan', 'Drops of knowledge')} /> : 'قَطَرَاتُ الْمَعْرِفَةِ'}</h2><InfoButton item="mastery" className="aside-info" /></div><p className="mastery-count"><b className="number">{count}</b><span> / <span className="number">{total}</span></span></p><p className="muted"><Text text={l('كَلِمَةً أَتْقَنْتَهَا', 'Kosakata yang sudah dikuasai', 'Vocabulary entries mastered')} /></p><Progress value={count / total * 100} label={journeyA11y('الْمُفْرَدَاتُ الْمَحْفُوظَةُ', 'Kosakata yang dikuasai', 'Mastered vocabulary')} /></div>
        <div className="aside-card daily-card"><Icon name="lantern" /><h2>{showingJourney ? <Text text={daily} /> : daily.ar}</h2></div>
        {pendingReviews(profile).length > 0 && <NavLink className="aside-review-link" to="/review"><Icon name="repeat" /><span>{showingJourney ? <Text text={l('الْمُرَاجَعَةُ', 'Ulasan', 'Review')} /> : 'الْمُرَاجَعَةُ'}</span><span className="number">{pendingReviews(profile).length}</span></NavLink>}
      </aside>
    </div>}
  </>;
}
