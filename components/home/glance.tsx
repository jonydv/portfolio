export type GlanceItem = { label: string; value: string };

export function Glance({ items }: { items: GlanceItem[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => (
        <div key={item.label} className="border-t border-hairline pt-4">
          <dt className="metaline">{item.label}</dt>
          <dd className="mt-2 text-sm leading-snug text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
