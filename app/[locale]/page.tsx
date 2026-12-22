import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  getCredentials,
  getAiProjects,
  getExperience,
  getFeaturedProjects,
  getFeaturedSkillGroups,
  getProfile,
  getServices,
  getSocialLinks,
} from '@/lib/content/repository';
import { isLocale } from '@/lib/i18n/locale';
import { SKILL_USAGES } from '@/lib/content/schema/skill.schema';
import { Section, SectionHeader } from '@/components/ui/section';
import { Hero } from '@/components/home/hero';
import { Glance } from '@/components/home/glance';
import { AiShowcase } from '@/components/home/ai-showcase';
import { FeaturedWork } from '@/components/home/featured-work';
import { Expertise } from '@/components/home/expertise';
import { ExperienceSummary } from '@/components/home/experience-summary';
import { SkillsMatrix } from '@/components/home/skills-matrix';
import { ContactClose } from '@/components/home/contact-close';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildMailtoHref } from '@/lib/contact/mailto';
import { JsonLd } from '@/components/seo/json-ld';
import { personJsonLd, websiteJsonLd } from '@/lib/seo/jsonld';

export async function generateMetadata({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  return buildPageMetadata(locale, 'home');
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  setRequestLocale(locale);

  const [tHome, tWork, tSkills, tAbout, tContact] = await Promise.all([
    getTranslations('home'),
    getTranslations('work'),
    getTranslations('skills'),
    getTranslations('about'),
    getTranslations('contact'),
  ]);

  const profile = getProfile(locale);
  const featured = getFeaturedProjects(locale);
  const services = getServices(locale);
  const experience = getExperience(locale);

  const usageLabels = Object.fromEntries(SKILL_USAGES.map((usage) => [usage, tSkills(usage)]));

  const glanceItems = [
    {
      label: tHome('glanceSoftware'),
      value: tHome('glanceSoftwareValue', { years: profile.yearsOfExperience }),
    },
    { label: tHome('glanceAi'), value: tHome('glanceAiValue') },
    { label: tHome('glanceEnglish'), value: tHome('glanceEnglishValue') },
    { label: tHome('glanceTimezone'), value: tHome('glanceTimezoneValue') },
    { label: tHome('glanceEngagement'), value: tHome('glanceEngagementValue') },
  ];

  const mailtoHref = buildMailtoHref({
    email: profile.email,
    subject: tContact('mailSubject'),
    body: tContact('mailBody'),
  });

  const socialUrls = getSocialLinks().map((link) => link.url);

  return (
    <>
      <JsonLd
        data={personJsonLd(profile, experience, getCredentials(locale), socialUrls, locale)}
      />
      <JsonLd data={websiteJsonLd(locale)} />

      <Section className="pt-8 pb-0! sm:pt-12">
        <Hero
          profile={profile}
          ctaLabel={tHome('viewAllWork')}
          cvLabel={tHome('heroCv')}
          contactLabel={tHome('heroContact')}
        />
      </Section>

      <Section className="pb-0!">
        <Glance items={glanceItems} />
      </Section>

      <Section>
        <SectionHeader index={tHome('aiIndex')} title={tHome('aiTitle')} />
        <AiShowcase projects={getAiProjects(locale)} note={tHome('aiNote')} />
      </Section>

      <Section>
        <SectionHeader index={tHome('featuredIndex')} title={tHome('featuredTitle')} />
        <FeaturedWork
          projects={featured}
          labels={{
            viewAll: tHome('viewAllWork'),
            previous: tWork('previousProject'),
            next: tWork('nextProject'),
          }}
        />
      </Section>

      <Section>
        <SectionHeader index={tHome('expertiseIndex')} title={tHome('expertiseTitle')} />
        <Expertise services={services} intro={profile.expertiseIntro} />
      </Section>

      <Section>
        <SectionHeader index={tHome('experienceIndex')} title={tHome('experienceTitle')} />
        <ExperienceSummary
          entries={experience}
          locale={locale}
          presentLabel={tAbout('present')}
          moreLabel={tHome('experienceMore')}
        />
      </Section>

      <Section>
        <SectionHeader index={tHome('skillsIndex')} title={tHome('skillsTitle')} />
        <SkillsMatrix groups={getFeaturedSkillGroups()} usageLabels={usageLabels} />
      </Section>

      <Section>
        <SectionHeader index={tHome('contactIndex')} title={tHome('contactTitle')} />
        <ContactClose
          email={profile.email}
          mailtoHref={mailtoHref}
          intro={`${tContact('intro')} ${tContact('responseTime')}`}
          cvHref={profile.resume.href}
          cvLabel={tHome('cvDownload')}
        />
      </Section>
    </>
  );
}
