// Rute dan kurikulum Rihlah untuk landing, dibaca langsung dari design-system agar sama dengan aplikasi.
import routes from '../../design-system/assets/rihlah/routes.json';
import curriculum from '../../design-system/assets/rihlah/curriculum.json';
import type { Lang } from './i18n';

type Pair = { id: string; en: string };
type Triple = Pair & { ar: string };
type Etape = { marhalah: number; half: number; levels: number[]; region: Triple; vehicle: string; ports: string[] };
type Marhalah = { n: number; cefr: string; name: Triple; routeStage: Pair; cando: Pair; vocabCumulative: number };

const VEHICLES: Record<string, Triple> = {
  pinisi: { id: 'Kapal pinisi', en: 'Pinisi schooner', ar: 'سفينة الفينيسي' },
  jong: { id: 'Kapal jong', en: 'Jong junk', ar: 'سفينة الجونغ' },
  baghlah: { id: 'Kapal baghlah', en: 'Baghlah dhow', ar: 'البغلة' },
  boom: { id: 'Kapal boom', en: 'Boom dhow', ar: 'البوم' },
  sambuk: { id: 'Kapal sambuk', en: 'Sambuk dhow', ar: 'السنبوك' },
  qafilah: { id: 'Kafilah unta', en: 'Camel caravan', ar: 'القافلة' },
  felucca: { id: 'Perahu felucca', en: 'Felucca', ar: 'الفلوكة' },
  xebec: { id: 'Kapal xebec', en: 'Xebec', ar: 'الشباك' },
};

/** Teks yang hanya tersedia dalam id/en; halaman Arab memakai versi Inggris. */
const pair = (value: Pair, lang: Lang) => (lang === 'id' ? value.id : value.en);
const triple = (value: Triple, lang: Lang) => value[lang];

export function rihlahFor(lang: Lang) {
  const stages = (curriculum.marhalah as Marhalah[]);
  return (routes.routes.id as Etape[]).map((e, i) => {
    const stage = stages.find(m => m.n === e.marhalah)!;
    return {
      index: i,
      region: triple(e.region, lang),
      levels: e.levels,
      vehicle: { src: `/img/rihlah/${e.vehicle}.svg`, name: triple(VEHICLES[e.vehicle], lang) },
      ports: e.ports,
      cefr: stage.cefr,
      stageName: triple(stage.name, lang),
      routeStage: pair(stage.routeStage, lang),
      cando: pair(stage.cando, lang),
      vocab: stage.vocabCumulative,
      firstHalf: e.half === 1,
      /** Demo saat ini hanya berisi tiga wahdah pertama di etape Nusantara. */
      available: i === 0,
    };
  });
}
