import type { Metadata } from 'next';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n/routing';
import { canonicalUrl, OG_COVER, OG_LOCALES, SITE_NAME } from './site';

type BuildMetadataInput = {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  hasOwnOpenGraphImage?: boolean;
};

function formatDocumentTitle(title: string): string {
  return title.includes(SITE_NAME) || title.includes('Jonatan')
    ? title
    : `${title} — ${SITE_NAME}`;
}

function alternateLanguages(path: string): Record<string, string> {
  const languages: Record<string, string> = {};

  for (const locale of LOCALES) {
    languages[locale] = canonicalUrl(locale, path);
  }

  languages['x-default'] = canonicalUrl(DEFAULT_LOCALE, path);
  return languages;
}

export function buildMetadata({
  locale,
  path,
  title,
  description,
  hasOwnOpenGraphImage = false,
}: BuildMetadataInput): Metadata {
  const canonical = canonicalUrl(locale, path);
  const fullTitle = formatDocumentTitle(title);
  const coverImages = hasOwnOpenGraphImage
    ? {}
    : {
        openGraph: { images: [{ ...OG_COVER, alt: fullTitle }] },
        twitter: { images: [OG_COVER.url] },
      };
  const alternateLocale = LOCALES.filter((candidate) => candidate !== locale).map(
    (candidate) => OG_LOCALES[candidate],
  );

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical,
      languages: alternateLanguages(path),
    },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      locale: OG_LOCALES[locale],
      alternateLocale,
      ...coverImages.openGraph,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      ...coverImages.twitter,
    },
  };
}
