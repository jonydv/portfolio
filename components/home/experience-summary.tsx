import type { Experience } from '@/lib/content/repository';
import type { Locale } from '@/lib/i18n/routing';
import { Link } from '@/lib/i18n/navigation';
import { formatPeriod } from '@/lib/format/period';

type ExperienceSummaryProps = {
  entries: Experience[];
  locale: Locale;
  presentLabel: string;
  moreLabel: string;
};

export function ExperienceSummary({ entries, locale, presentLabel, moreLabel }: ExperienceSummaryProps) {
  return (
    <div>
      <ul>
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="grid gap-1 border-t border-hairline py-4 sm:grid-cols-[14rem_minmax(0,1fr)_auto] sm:gap-8"
          >
            <p className="metaline self-center text-ink">
              {formatPeriod(entry.start, entry.end, locale, presentLabel)}
            </p>
            <p className="text-ink">{entry.company}</p>
            <p className="text-sm text-ink-muted sm:self-center">{entry.role}</p>
          </li>
        ))}
      </ul>
      <Link href="/about" className="metaline mt-6 inline-block text-ink hover:text-accent">
        {moreLabel} →
      </Link>
    </div>
  );
}
