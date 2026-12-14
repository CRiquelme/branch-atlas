export function InspectorTabList({
  labels,
  active,
  setActive,
  label,
}: {
  labels: string[];
  active: string;
  setActive: (tab: string) => void;
  label: string;
}) {
  return (
    <div className="inspector-tabs" role="tablist" aria-label={label}>
      {labels.map((item) => (
        <button
          key={item}
          type="button"
          role="tab"
          aria-selected={active === item}
          onClick={() => setActive(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
