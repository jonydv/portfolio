import Image from 'next/image';
import type { Skill, UsageSkillGroup } from '@/lib/content/repository';
import { Link } from '@/lib/i18n/navigation';

const SKILL_ICON_SIZE = 20;
const CHIP_CLASS =
  'flex items-center gap-2 rounded-full border border-hairline px-3 py-1.5 transition-colors';
const LINKED_CHIP_CLASS = `${CHIP_CLASS} hover:border-accent hover:text-accent`;

function SkillChip({ skill }: { skill: Skill }) {
  const content = (
    <>
      {skill.icon ? (
        <Image
          src={skill.icon}
          alt=""
          width={SKILL_ICON_SIZE}
          height={SKILL_ICON_SIZE}
          unoptimized
          className="size-4 object-contain"
        />
      ) : null}
      <span className="font-mono text-xs text-ink-muted">{skill.label}</span>
    </>
  );

  if (skill.evidence === null) return <span className={CHIP_CLASS}>{content}</span>;

  if (skill.evidence.startsWith('https://')) {
    return (
      <a
        href={skill.evidence}
        target="_blank"
        rel="noopener noreferrer"
        className={LINKED_CHIP_CLASS}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={skill.evidence} className={LINKED_CHIP_CLASS}>
      {content}
    </Link>
  );
}

export function SkillsMatrix({
  groups,
  usageLabels,
}: {
  groups: UsageSkillGroup[];
  usageLabels: Record<string, string>;
}) {
  return (
    <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
      {groups.map((group) => (
        <li key={group.usage} className="border-t border-hairline pt-5">
          <p className="metaline mb-5">{usageLabels[group.usage]}</p>
          <ul className="flex flex-wrap gap-2">
            {group.skills.map((skill) => (
              <li key={skill.id}>
                <SkillChip skill={skill} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
