import { Icon } from '@/components/icons';

type ContactCloseProps = {
  email: string;
  mailtoHref: string;
  intro: string;
  cvHref: string;
  cvLabel: string;
};

export function ContactClose({ email, mailtoHref, intro, cvHref, cvLabel }: ContactCloseProps) {
  return (
    <div>
      <p className="max-w-[var(--container-measure)] text-lede text-ink-muted">{intro}</p>

      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
        <a
          href={mailtoHref}
          className="group inline-flex max-w-full items-center gap-4 border-b border-hairline pb-3 text-title text-ink transition-colors hover:border-accent hover:text-accent"
        >
          <Icon name="mail" className="size-6 shrink-0" />
          <span className="truncate">{email}</span>
        </a>
        <a
          href={cvHref}
          download
          className="metaline rounded-full border border-hairline px-6 py-3 text-ink transition-colors hover:border-accent hover:text-accent"
        >
          {cvLabel}
        </a>
      </div>
    </div>
  );
}
