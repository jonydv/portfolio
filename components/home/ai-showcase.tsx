import type { Project } from '@/lib/content/repository';
import { ProjectCard } from '@/components/work/project-card';

export function AiShowcase({ projects, note }: { projects: Project[]; note: string }) {
  return (
    <div>
      <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
        {projects.map((project, index) => (
          <li key={project.slug}>
            <ProjectCard project={project} index={index} />
            <p className="metaline mt-3 text-ink">{project.role}</p>
          </li>
        ))}
      </ul>
      <p className="mt-10 max-w-[var(--container-measure)] text-sm text-ink-muted">{note}</p>
    </div>
  );
}
