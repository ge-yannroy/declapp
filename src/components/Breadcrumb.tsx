import MIcon from './MIcon';

interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

const Breadcrumb = ({ items }: { items: BreadcrumbItem[] }) => (
  <nav className="flex items-center gap-2 text-sm mb-6">
    {items.map((item, i) => (
      <span key={i} className="flex items-center gap-2">
        {i > 0 && <MIcon name="chevron_right" size={14} className="text-ge-outline" />}
        {item.onClick ? (
          <button onClick={item.onClick} className="text-ge-primary hover:underline cursor-pointer">
            {item.label}
          </button>
        ) : (
          <span className="text-ge-on-surface-variant">{item.label}</span>
        )}
      </span>
    ))}
  </nav>
);

export default Breadcrumb;
