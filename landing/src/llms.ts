// Isi /llms.txt dan /llms-full.txt (format llmstxt.org). Seluruh teks diambil dari i18n.ts dan rihlahData.ts, sumber yang sama
// dengan halaman, jadi tidak ada klaim baru. Keluarannya sengaja ASCII: nginx menyajikan .txt tanpa charset.
import { APP_URL, COPYRIGHT_HOLDER, FEEDBACK_EMAIL, SITE_NAME } from './site';
import { localePath, t, type Lang } from './i18n';
import { rihlahFor } from './rihlahData';

const ascii = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u2026/g, '...').replace(/\u00b7/g, '-').replace(/\u2013|\u2014/g, '-');
const abs = (site: URL, lang: Lang, page: string) => new URL(localePath(lang, page), site).href;

/** /llms.txt: ringkasan dan tautan halaman kunci, dalam bahasa Inggris. */
export function llmsTxt(site: URL) {
  const c = t('en');
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${c.meta.home}`,
    '',
    `${c.about.intro}`,
    '',
    ...c.hero.facts.map((f) => `- ${f.t}`),
    '',
    '## Key pages',
    '',
    `- [Midad home page](${abs(site, 'en', '/')}): ${c.hero.lead}`,
    `- [${c.about.title}](${abs(site, 'en', '/tentang/')}): ${c.meta.about}`,
    `- [Midad web app](${APP_URL}): the app itself, free in the browser, no account needed.`,
    `- [Indonesian version](${abs(site, 'id', '/')}): the same site in Bahasa Indonesia.`,
    `- [Arabic version](${abs(site, 'ar', '/')}): the same site in Arabic.`,
    '',
    '## FAQ',
    '',
    ...c.faq.items.map((i) => `- **${i.q}** ${i.a}`),
    '',
    '## Contact',
    '',
    `- Feedback: ${FEEDBACK_EMAIL}`,
    '',
    '## Optional',
    '',
    `- [Full text of the site](${new URL('/llms-full.txt', site).href}): features, learning journey, companions, rewards, FAQ and privacy in English and Indonesian.`,
    '',
  ];
  return ascii(lines.join('\n'));
}

function section(site: URL, lang: Lang) {
  const c = t(lang);
  const legs = rihlahFor(lang);
  const out = [
    `## ${lang === 'en' ? 'English' : 'Bahasa Indonesia'}`,
    '',
    `Home: ${abs(site, lang, '/')}`,
    '',
    `### ${c.hero.eyebrow}`,
    '',
    c.hero.lead,
    '',
    ...c.hero.facts.map((f) => `- ${f.t}`),
    '',
    `### ${c.features.title}`,
    '',
    ...c.features.items.map((i) => `- **${i.t}.** ${i.d}`),
    '',
    `### ${c.journey.title}`,
    '',
    c.journey.lead,
    '',
    ...legs.map((l) => `- ${l.cefr} - ${l.stageName} (${l.region}), levels ${l.levels[0]}-${l.levels[l.levels.length - 1]}: ${l.cando.replace(/\.$/, '')}.${l.available ? ` ${c.journey.labels.available}.` : ''}`),
    '',
    `### ${c.mascots.title}`,
    '',
    c.mascots.lead,
    '',
    ...c.mascots.items.map((m) => `- **${m.id === 'hudhud' && m.name !== 'Hudhud' ? `Hudhud (${m.name})` : m.name}:** ${m.note} ${c.mascots.unlock}: ${m.unlock}.`),
    '',
    `### ${c.rewards.title}`,
    '',
    c.rewards.lead,
    '',
    ...c.rewards.items.map((r) => `- **${r.name}:** ${r.d}`),
    '',
    `### ${c.lesson.title}`,
    '',
    `${c.lesson.lead} ${c.lesson.steps.map((s) => `${s.t}: ${s.d}`).join(' ')}`,
    '',
    `### ${c.faq.title}`,
    '',
    ...c.faq.items.flatMap((i) => [`**${i.q}**`, i.a, '']),
    `### ${c.about.heading}: ${c.about.privacyTitle}`,
    '',
    c.about.intro,
    '',
    ...c.about.privacy.map((p) => `- ${p}`),
    '',
    `**${c.about.materialTitle}.** ${c.about.material}`,
    '',
  ];
  return out;
}

/** /llms-full.txt: seluruh isi landing dalam teks polos (Inggris dan Indonesia). */
export function llmsFullTxt(site: URL) {
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${t('en').meta.home}`,
    '',
    `Publisher: ${COPYRIGHT_HOLDER}. Web app: ${APP_URL}. Feedback: ${FEEDBACK_EMAIL}. The site is also available in Arabic: ${abs(site, 'ar', '/')}`,
    '',
    ...section(site, 'en'),
    ...section(site, 'id'),
  ];
  return ascii(lines.join('\n'));
}
