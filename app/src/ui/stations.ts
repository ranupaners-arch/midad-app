import routes from '../../../design-system/assets/rihlah/routes.json';
import { activities, activityKey, l, unitsFor } from '../domain/content';
import { isUnitUnlocked } from '../domain/progress';
import { useProfile } from '../store';
import type { Localized, Unit } from '../domain/types';

type StationState = 'done' | 'current' | 'locked';
export type Station = {
  unit: Unit; ordinal: Localized; port: string; state: StationState; unlocked: boolean; count: number; total: number; action: Localized;
  lockedHint: Localized;
  /** Nama aksesibel mengikuti keadaan terjemahan khusus untuk stasiun di beranda. */
  label: string;
};

// Teks Arab yang SUDAH ADA di aplikasi (Journey.tsx, Unit.tsx) dan design system (LessonNode); tidak ada teks Arab baru.
const ORDINALS = [
  l('الْأُولَى', 'pertama', 'one'),
  l('الثَّانِيَةُ', 'kedua', 'two'),
  l('الثَّالِثَةُ', 'ketiga', 'three'),
];
export const LOCKED_HINT = l('أَكْمِلِ الْوَحْدَةَ السَّابِقَةَ', 'Selesaikan unit sebelumnya', 'Complete the previous unit');
const LOCKED_WORD = l('مُقْفَلٌ', 'Terkunci', 'Locked');
const DONE_WORD = l('تَمَّ', 'Selesai', 'Completed');
const ACTIONS = {
  review: l('مُرَاجَعَةٌ', 'Ulangi', 'Review'),
  continue: l('مُتَابَعَة', 'Lanjutkan', 'Continue'),
  start: l('اِبْدَأْ', 'Mulai', 'Start'),
};

export function useStations(): Station[] {
  const { profile } = useProfile();
  return unitsFor(profile).map((unit, index) => {
    const unlocked = isUnitUnlocked(profile, unit.id), done = profile.rewardedUnits.includes(unit.id);
    const list = activities(unit);
    const count = list.filter(a => profile.completedActivities.includes(activityKey(unit.id, a.id))).length;
    const state: StationState = done ? 'done' : unlocked ? 'current' : 'locked';
    const ordinal = ORDINALS[index] ?? l(String(index + 1), String(index + 1), String(index + 1));
    const port = routes.routes.id[0].ports[index] ?? '';
    const status = state === 'locked' ? LOCKED_WORD : state === 'done' ? DONE_WORD : null;
    const base = `الْوَحْدَةُ ${ordinal.ar}: ${unit.title.ar} · ${port}${status ? ` · ${status.ar}` : ''}`;
    const translated = `Unit ${ordinal[profile.language]}: ${unit.title[profile.language]} · ${port}${status ? ` · ${status[profile.language]}` : ''}`;
    return {
      unit, ordinal, port, state, unlocked, count, total: list.length, lockedHint: LOCKED_HINT,
      action: done ? ACTIONS.review : count ? ACTIONS.continue : ACTIONS.start,
      label: profile.translation ? `${base} — ${translated}` : base,
    };
  });
}

/** Stasiun yang dipilih awalnya: wahdah yang sedang dikerjakan; bila semua selesai, yang terakhir. */
export function defaultStation(stations: Station[]): number {
  const current = stations.findIndex(s => s.state === 'current');
  return current >= 0 ? current : Math.max(0, stations.length - 1);
}
