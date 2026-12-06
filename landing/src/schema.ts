// Data terstruktur (JSON-LD) untuk mesin pencari. Hanya memuat fakta yang juga tampil di halaman:
// tidak ada rating, ulasan, atau harga selain "gratis" yang tertulis di FAQ dan Hero.
import { APP_URL, COPYRIGHT_HOLDER, FEEDBACK_EMAIL, SITE_NAME } from './site';
import { t, type Lang } from './i18n';

const ctx = 'https://schema.org';

/** Simpul Organization dan WebSite yang dipakai bersama oleh semua halaman. */
function shared(site: URL, lang: Lang, canonical: URL) {
  const home = new URL(lang === 'en' ? '/' : `/${lang}/`, site).href;
  const org = {
    '@type': 'Organization',
    '@id': `${site.origin}/#organisasi`,
    name: COPYRIGHT_HOLDER,
    url: `${site.origin}/`,
    logo: { '@type': 'ImageObject', url: new URL('/icon-512.png', site).href, width: 512, height: 512 },
    email: FEEDBACK_EMAIL,
  };
  const web = {
    '@type': 'WebSite',
    '@id': `${home}#situs`,
    name: SITE_NAME,
    url: home,
    description: t(lang).meta.home,
    inLanguage: lang,
    publisher: { '@id': org['@id'] },
  };
  return { org, web, home, canonical };
}

/** Beranda: Organization, WebSite, WebApplication untuk aplikasinya di APP_URL, dan FAQPage dari bagian FAQ yang tampil di halaman. */
export function homeSchema(site: URL, lang: Lang, canonical: URL) {
  const { org, web } = shared(site, lang, canonical);
  const copy = t(lang);
  return {
    '@context': ctx,
    '@graph': [
      org,
      web,
      {
        '@type': 'WebApplication',
        '@id': `${canonical.href}#aplikasi`,
        name: SITE_NAME,
        url: APP_URL,
        description: copy.meta.home,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any (web browser)',
        image: new URL('/og/midad.png', site).href,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' },
        publisher: { '@id': org['@id'] },
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonical.href}#faq`,
        url: `${canonical.href}#faq`,
        inLanguage: lang,
        isPartOf: { '@id': web['@id'] },
        mainEntity: copy.faq.items.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
      },
    ],
  };
}

/** Halaman Tentang dan privasi. */
export function aboutSchema(site: URL, lang: Lang, canonical: URL) {
  const { org, web } = shared(site, lang, canonical);
  const copy = t(lang);
  return {
    '@context': ctx,
    '@graph': [
      org,
      web,
      {
        '@type': 'AboutPage',
        '@id': `${canonical.href}#halaman`,
        url: canonical.href,
        name: `${copy.about.title} · ${SITE_NAME}`,
        description: copy.meta.about,
        inLanguage: lang,
        isPartOf: { '@id': web['@id'] },
        about: { '@id': org['@id'] },
      },
    ],
  };
}
