import UiText from '../ui/UiText';
import { demoLink, demoMode } from '../domain/demo';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { ChangeEvent, ReactNode } from 'react';
import type { Localized, Profile } from '../domain/types';
import { availableHints, buyHint, localDay, parseProfile, streak } from '../domain/progress';
import { l, unitsFor } from '../domain/content';
import { useProfile } from '../store';
import { Button, Dialog, Progress, Text } from '../ui/Common';
import { Icon } from '../ui/Icon';
import { usePwa } from '../pwa';
import { pendingReviews } from '../domain/reviews';
import { demoCompleted } from '../domain/checkpoints';
import { InfoButton } from '../ui/ItemInfo';
import Companion from '../ui/Companion';
import { useTour } from '../ui/Tour';
import '../ux-profile.css';

export default function ProfileScreen() {
  const { profile, update, reset, restore, storageError } = useProfile(), navigate = useNavigate();
  const pwa = usePwa();
  useTour('profile');
  const [resetOpen, setResetOpen] = useState(false), [imported, setImported] = useState<Profile | null>(null), [message, setMessage] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const mastered = Object.values(profile.mastery).filter(n => n >= 3).length;
  const reviewCount = pendingReviews(profile).length;
  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = `midad-progress-${localDay()}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importData = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0]; event.target.value = '';
    if (!selected) return;
    try { if (selected.size > 200000) throw new Error('File too large'); const candidate = parseProfile(JSON.parse(await selected.text())); setImported(candidate); setMessage(''); }
    catch { setMessage('تَعَذَّرَ قِرَاءَةُ الْمِلَفِ. اِخْتَرْ نُسْخَةً صَحِيحَةً مِنْ مِدَاد.'); }
  };
  const themes = [['system', 'حَسَبَ الْجِهَازِ'], ['light', 'فَاتِحٌ'], ['dark', 'دَاكِنٌ']] as const;
  return <div className="screen profile-screen">
    <div className="page-heading"><div><h1 id="main-title" tabIndex={-1}><Text text={l('حِسَابِي', 'Profil dan pengaturan', 'Profile and settings')} /></h1></div></div>

    <section className="profile-header" aria-label="مَلَفُّكَ">
      <Link to="/wardrobe" className="profile-avatar" aria-label="رَفِيقِي"><Companion className="profile-companion" bubbles /></Link>
      <div className="profile-identity"><span className="small-label"><UiText text="الْمُسْتَوَى" /></span><span className="level-tag" lang="en" dir="ltr">A1</span>
        <Link to="/wardrobe" className="text-button profile-edit"><Text text={l('غَيِّرْ رَفِيقَكَ', 'Ubah teman belajar', 'Change companion')} /></Link></div>
      <div data-tour="profile-stats" className="profile-stats"><div><InfoButton item="streak" className="tile-info" /><b className="number">{streak(profile)}</b><span><UiText text="أَيَّامٌ مُتَتَالِيَةٌ" /></span></div><div><InfoButton item="mastery" className="tile-info" /><b className="number">{mastered}</b><span><UiText text="كَلِمَاتٌ مَحْفُوظَةٌ" /></span></div><div><b className="number">{profile.rewardedUnits.length}</b><span><UiText text="وَحَدَاتٌ مُكْتَمِلَةٌ" /></span></div></div>
    </section>

    <SettingsGroup title={l('تَقَدُّمُ الرِّحْلَةِ', 'Kemajuan', 'Progress')}>
      {unitsFor(profile).map(u => <div className="settings-row unit-score" key={u.id}><span className="row-main"><b><Text text={u.title} /></b><Progress value={profile.bestScores[u.id] ?? 0} label={`أَفْضَلُ نَتِيجَةٍ: ${u.title.ar}`} /></span><span className="row-value number">{profile.bestScores[u.id] ?? 0}%</span></div>)}
      {(reviewCount > 0 || profile.reviewSession) && <Link className="settings-row row-link" to="/review"><Icon name="repeat" /><span className="row-main"><b><UiText text="رَاجِعْ مَا فَاتَكَ" /></b></span><span className="row-badge number">{reviewCount}</span><Icon name="back" className="row-chevron" /></Link>}
      {demoCompleted(profile) && <Link className="settings-row row-link" to="/summary"><Icon name="trophy" /><span className="row-main"><b><UiText text="حَصِيلَةُ رِحْلَتِي" /></b></span><Icon name="back" className="row-chevron" /></Link>}
    </SettingsGroup>

    <SettingsGroup title={l('التَّعَلُّمُ', 'Belajar', 'Learning')} tour="profile-settings">
      <label className="settings-row"><Icon line name="translate" /><span className="row-main"><b><Text text={l('إِظْهَارُ التَّرْجَمَةِ', 'Tampilkan terjemahan', 'Show translation')} /></b><span className="row-status"><Text text={profile.translation ? l('مُفَعَّلَةٌ', 'Aktif: arti tampil di bawah teks Arab', 'On: meanings show under the Arabic') : l('مُتَوَقِّفَةٌ', 'Nonaktif', 'Off')} /></span></span><input className="switch" type="checkbox" role="switch" checked={profile.translation} onChange={e => update(p => ({ ...p, translation: e.target.checked }))} /></label>
      <fieldset className="settings-row choice-row"><legend className="sr-only"><Text text={l('لُغَةُ التَّرْجَمَةِ', 'Bahasa terjemahan', 'Translation language')} /></legend><Icon line name="globe" /><span className="row-main"><b aria-hidden="true"><Text text={l('لُغَةُ التَّرْجَمَةِ', 'Bahasa terjemahan', 'Translation language')} /></b></span>
        <span className="segmented">{([['id', 'Indonesia'], ['en', 'English']] as const).map(([value, label]) => <label key={value}><input type="radio" name="translation-language" value={value} checked={profile.language === value} onChange={() => update(p => ({ ...p, language: value }))} /><span className="segment" lang={value} dir="ltr">{label}</span></label>)}</span></fieldset>
      <label className="settings-row"><Icon line name="sound" /><span className="row-main"><b><Text text={l('الْمُؤَثِّرَاتُ الصَّوْتِيَّةُ', 'Bunyi benar dan salah', 'Answer sound effects')} /></b><span className="row-status"><Text text={profile.sound ? l('مُفَعَّلَةٌ', 'Aktif', 'On') : l('مُتَوَقِّفَةٌ', 'Nonaktif', 'Off')} /></span></span><input className="switch" type="checkbox" role="switch" checked={profile.sound} onChange={e => update(p => ({ ...p, sound: e.target.checked }))} /></label>
      <fieldset className="settings-row choice-row theme-row"><legend className="sr-only"><Text text={l('الْمَظْهَرُ', 'Tema', 'Appearance')} /></legend><Icon line name={profile.theme === 'dark' ? 'moon' : 'sun'} /><span className="row-main"><b aria-hidden="true"><Text text={l('الْمَظْهَرُ', 'Tema', 'Appearance')} /></b></span>
        <span className="segmented">{themes.map(([value, label]) => <label key={value}><input type="radio" name="theme" value={value} checked={profile.theme === value} onChange={() => update(p => ({ ...p, theme: value }))} /><span className="segment"><UiText text={label} /></span></label>)}</span></fieldset>
    </SettingsGroup>

    <SettingsGroup title={l('قَطَرَاتُ الْمُسَاعَدَةِ', 'Tetes bantuan', 'Help drops')} tour="profile-hints">
      <div className="settings-row"><Icon line name="drop" /><span className="row-main"><b><span className="number">{availableHints(profile)}</span> <UiText text="قَطَرَاتٍ مُتَاحَةٍ" /></b><span className="row-status"><Text text={l('ثَلَاثُ قَطَرَاتٍ مَجَّانِيَّةٍ كُلَّ يَوْمٍ. الْقَطْرَةُ الْإِضَافِيَّةُ بِعَشْرِ تَمَرَاتٍ، بِحَدٍّ أَقْصَى خَمْسِ قَطَرَاتٍ فِي الْيَوْمِ.', 'Tiga petunjuk gratis per hari. Tambahan seharga 10 kurma, maksimal lima pembelian per hari. Satu petunjuk per soal; XP soal menjadi setengah.', 'Three free hints each day. Extra hints cost 10 dates, at most five purchases a day. One hint per question; that question earns half XP.')} /></span></span><InfoButton item="hint" className="row-info" /></div>
      <div className="settings-row row-actions"><Button variant="secondary" disabled={profile.dates < 10 || (profile.hintDay === localDay() && profile.hintsPurchased >= 5)} onClick={() => update(p => buyHint(p))}><Icon name="dates" /> <UiText text="قَطْرَةٌ إِضَافِيَّةٌ ·" /> <span className="number">10</span></Button></div>
    </SettingsGroup>

    <SettingsGroup title={l('التَّطْبِيقُ', 'Aplikasi', 'App')}>
      <div className="settings-row" data-testid="offline-status"><Icon line name={pwa.ready ? 'check' : 'book'} /><span className="row-main"><b><UiText text="بِدُونِ اتِّصَالٍ" /></b><span className={`row-status ${pwa.ready ? 'offline-ready' : ''}`}><Text text={pwa.ready ? l('دُرُوسُكَ جَاهِزَةٌ بِدُونِ اتِّصَالٍ.', 'Pelajaran, maskot, dan font siap digunakan offline.', 'Lessons, your companion and fonts are ready offline.') : l('لَمْ تُحْفَظِ الدُّرُوسُ لِلْعَمَلِ بِدُونِ اتِّصَالٍ بَعْدُ.', 'Pelajaran belum tersimpan untuk penggunaan offline.', 'Lessons have not been saved for offline use yet.')} /></span>
        {!pwa.ready && <span className="row-status"><Text text={l('اِفْتَحْ مِدَاد مَعَ اتِّصَالٍ أَوَّلًا. التَّدَرُّبُ عَلَى النُّطْقِ قَدْ يَحْتَاجُ إِلَى الْإِنْتَرْنِتِ.', 'Buka Midad saat terhubung dan tunggu status siap. Latihan teks dan kuis bisa dilanjutkan offline; pengenalan suara mungkin tetap memerlukan internet.', 'Open Midad online and wait until it is ready. Text lessons and quizzes work offline; speech recognition may still require internet.')} /></span>}
        {!pwa.installed && !pwa.canInstall && <span className="row-status"><Text text={l('يُمْكِنُكَ إِضَافَةُ مِدَاد مِنْ قَائِمَةِ الْمُتَصَفِّحِ إِذَا كَانَ يَدْعَمُ ذَلِكَ.', 'Jika didukung, gunakan menu browser untuk menambahkan Midad ke layar utama atau memasangnya sebagai aplikasi.', 'If supported, use your browser menu to add Midad to your home screen or install it as an app.')} /></span>}
        {(!pwa.supported || pwa.registrationError) && <span className="row-status danger-text"><Text text={l('لَمْ يَتَمَكَّنِ الْمُتَصَفِّحُ مِنْ حِفْظِ التَّطْبِيقِ بِدُونِ اتِّصَالٍ. يُمْكِنُكَ الْمُوَاصَلَةُ مَعَ الْإِنْتَرْنِتِ.', 'Browser belum bisa menyimpan aplikasi offline. Kamu tetap bisa belajar saat terhubung.', 'This browser could not save the app offline. You can still learn online.')} force /></span>}
        {pwa.installed && <span className="row-status offline-ready"><UiText text="تَمَّتْ إِضَافَةُ مِدَاد إِلَى جِهَازِكَ" /></span>}
        {pwa.installError && <span className="row-status" role="status"><Text text={l('تَعَذَّرَتِ الْإِضَافَةُ. حَاوِلْ مِنْ قَائِمَةِ الْمُتَصَفِّحِ.', 'Pemasangan belum berhasil. Coba melalui menu browser.', 'Installation did not finish. Try your browser menu.')} force /></span>}
      </span></div>
      {(pwa.canInstall && !pwa.installed || pwa.updateAvailable) && <div className="settings-row row-actions">
        {pwa.canInstall && !pwa.installed && <Button variant="secondary" disabled={pwa.installing} onClick={() => void pwa.install()}>{pwa.installing ? <UiText text="جَارِي الْإِضَافَةِ…" /> : <UiText text="أَضِفْ مِدَاد إِلَى جِهَازِكَ" />}</Button>}
        {pwa.updateAvailable && <Button disabled={storageError} onClick={() => void pwa.applyUpdate()}><UiText text="حَدِّثِ التَّطْبِيقَ" /></Button>}
      </div>}
      <div className="settings-row"><Icon line name="mic" /><span className="row-main"><b><UiText text="الصَّوْتُ وَالْمِيكْرُوفُونُ" /></b><span className="row-status"><Text text={l('تَسْتَخْدِمُ الدُّرُوسُ تَسْجِيلَاتٍ صَوْتِيَّةً، وَصَوْتَ الْجِهَازِ عِنْدَ تَعَذُّرِهَا. يَحْتَاجُ التَّدَرُّبُ عَلَى النُّطْقِ إِلَى إِذْنِ الْمِيكْرُوفُونِ وَقَدْ يَحْتَاجُ إِلَى الْإِنْتَرْنِتِ.', 'Pelajaran menyediakan audio; suara Arab perangkat digunakan sebagai cadangan. Pengenalan suara memerlukan izin mikrofon dan dapat membutuhkan internet.', 'Lessons provide audio, with the device’s Arabic voice as a fallback. Speech recognition requires microphone permission and may need internet access.')} /></span></span></div>
      <button type="button" data-tour="profile-tour" className="settings-row row-link" onClick={() => { update(p => ({ ...p, toursSeen: [] })); navigate('/'); }}><Icon name="compass" /><span className="row-main"><b><Text force text={l('شَاهِدِ الدَّلِيلَ مَرَّةً أُخْرَى', 'Lihat tutorial lagi', 'View the tutorial again')} /></b></span><Icon name="back" className="row-chevron" /></button>
      {demoMode()
        ? <a className="settings-row row-link" href={demoLink(null)}><Icon line name="star" /><span className="row-main"><b><Text force text={l('اُخْرُجْ مِنَ التَّجْرِبَةِ', 'Keluar dari demo', 'Exit demo')} /></b><span className="row-status"><Text force text={l('وَضْعُ التَّجْرِبَةِ', 'Mode Demo', 'Demo mode')} /></span></span><Icon name="back" className="row-chevron" /></a>
        : <>
          <a className="settings-row row-link" href={demoLink('journey')}><Icon line name="star" /><span className="row-main"><b><Text force text={l('اِبْدَأْ تَجْرِبَةً جَدِيدَةً', 'Mulai demo baru', 'Start a new demo')} /></b><span className="row-status"><Text force text={l('جَرِّبِ الدُّرُوسَ بِتَقَدُّمٍ مُنْفَصِلٍ فِي هَذَا التَّبْوِيبِ.', 'Coba alur belajar dengan progres terpisah di tab ini.', 'Try the learning flow with separate progress in this tab.')} /></span></span><Icon name="back" className="row-chevron" /></a>
          <a className="settings-row row-link" href={demoLink('explore')}><Icon line name="globe" /><span className="row-main"><b><Text force text={l('اِسْتَكْشِفْ كُلَّ الدُّرُوسِ', 'Jelajahi semua', 'Explore all lessons')} /></b><span className="row-status"><Text force text={l('كُلُّ الدُّرُوسِ مَفْتُوحَةٌ', 'Semua pelajaran terbuka', 'Every lesson unlocked')} /></span></span><Icon name="back" className="row-chevron" /></a>
        </>}
    </SettingsGroup>

    <SettingsGroup title={l('بَيَانَاتُكَ', 'Data', 'Data')} tour="profile-data">
      <div className="settings-row"><Icon line name="book" /><span className="row-main"><span className="row-status"><Text text={l('تَقَدُّمُكَ مَحْفُوظٌ فِي هَذَا الْمُتَصَفِّحِ. اِحْفَظْ نُسْخَةً لِنَقْلِهِ.', 'Progres tersimpan di browser ini. Ekspor cadangan untuk memindahkannya.', 'Progress is saved in this browser. Export a backup to transfer it.')} /></span>
        {storageError && <span className="row-status danger-text"><UiText text="الْحِفْظُ غَيْرُ مُتَاحٍ حَالِيًّا. صَدِّرْ نُسْخَةً لِحِفْظِ تَقَدُّمِكَ." /></span>}
        {message && <span className="row-status" role="status"><UiText text={message} /></span>}</span></div>
      <div className="settings-row row-actions"><Button variant="secondary" onClick={exportData}><UiText text="حِفْظُ نُسْخَةٍ" /></Button><Button variant="secondary" onClick={() => file.current?.click()}><UiText text="اسْتِعَادَةُ نُسْخَةٍ" /></Button></div>
      <input type="file" ref={file} hidden accept=".json,application/json" onChange={importData} aria-label="نُسْخَةُ تَقَدُّمِ مِدَاد" />
    </SettingsGroup>

    <SettingsGroup title={l('مِنْطَقَةُ الْحَذَرِ', 'Zona berbahaya', 'Danger zone')} danger>
      <button type="button" className="settings-row row-link danger-row" onClick={() => setResetOpen(true)}><Icon name="cross" /><span className="row-main"><b><UiText text="إِعَادَةُ الْبَدْءِ" /></b><span className="row-status"><Text text={l('يَحْذِفُ التَّقَدُّمَ وَالرَّفِيقَ مِنْ هَذَا الْمُتَصَفِّحِ.', 'Menghapus progres dan teman belajar dari browser ini.', 'Deletes your progress and companion from this browser.')} /></span></span></button>
    </SettingsGroup>

    <footer className="profile-footnote"><p className="app-version" lang="en" dir="ltr">Midad · Demo 0.1</p></footer>
    <Dialog open={resetOpen} title="إِعَادَةُ الْبَدْءِ؟" onClose={() => setResetOpen(false)}><div className="account-dialog-body"><p><Text text={l('سَيُحْذَفُ تَقَدُّمُكَ وَرَفِيقُكَ مِنْ هَذَا الْمُتَصَفِّحِ. اِحْفَظْ نُسْخَةً إِنْ أَرَدْتَ الْعَوْدَةَ إِلَيْهِ.', 'Ini menghapus progres dan maskot dari browser ini. Simpan cadangan dahulu jika diperlukan.', 'This deletes your progress and companion from this browser. Export a backup first if needed.')} force /></p></div><div className="account-dialog-actions"><Button className="full-width" variant="secondary" onClick={() => setResetOpen(false)}><UiText text="اِحْتَفِظْ بِتَقَدُّمِي" /></Button><Button className="full-width" variant="danger" onClick={() => { reset(); navigate('/welcome'); }}><UiText text="احْذِفْ وَابْدَأْ مِنْ جَدِيدٍ" /></Button></div></Dialog>
    <Dialog open={!!imported} title="اسْتِعَادَةُ النُّسْخَةِ؟" onClose={() => setImported(null)}><div className="account-dialog-body"><p><Text text={l('سَتَحِلُّ النُّسْخَةُ مَحَلَّ تَقَدُّمِكَ الْحَالِيِّ فِي هَذَا الْمُتَصَفِّحِ.', 'Cadangan ini akan menggantikan progres saat ini di browser ini.', 'This backup will replace your current progress in this browser.')} force /></p><p className="number" dir="ltr">{imported?.rewardedUnits.length ?? 0} units · {imported?.xp ?? 0} XP</p></div><div className="account-dialog-actions"><Button className="full-width" variant="secondary" onClick={() => setImported(null)}><UiText text="إِلْغَاءٌ" /></Button><Button className="full-width" onClick={() => { if (imported) restore(imported); setImported(null); navigate('/'); }}><UiText text="اسْتَعِدْ النُّسْخَةَ" /></Button></div></Dialog>
  </div>;
}

/** Satu grup pengaturan: judul kecil di atas, lalu kartu berisi baris-baris dengan pemisah tipis. */
function SettingsGroup({ title, tour, danger = false, children }: { title: Localized; tour?: string; danger?: boolean; children: ReactNode }) {
  return <section data-tour={tour} className={`settings-group ${danger ? 'danger' : ''}`}><h2><Text text={title} /></h2><div className="settings-list">{children}</div></section>;
}
