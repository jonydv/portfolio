import type { Service } from '@/lib/content/repository';

export function Expertise({ services, intro }: { services: Service[]; intro: string }) {
  return (
    <div>
      <p className="mb-14 max-w-[var(--container-measure)] text-lede text-ink-muted">{intro}</p>

      <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-4">
        {services.map((service, index) => (
          <li key={service.slug} className="border-t border-hairline pt-5">
            <p className="metaline mb-3">{String(index + 1).padStart(2, '0')}</p>
            <h3 className="text-title text-ink">{service.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{service.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
