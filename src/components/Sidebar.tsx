import MIcon from './MIcon';

interface SidebarProps {
  activeItem: string;
  onNavigate: (item: string) => void;
  collapsed?: boolean;
  onToggle?: () => void;
}

const menuItems: Array<{ id: string; label: string; icon: string; external?: boolean }> = [
  { id: 'accueil', label: 'Accueil', icon: 'home' },
  { id: 'courriers', label: 'Mes courriers reçus', icon: 'mail' },
  { id: 'comptes', label: 'Mes comptes et paiements', icon: 'credit_card' },
  { id: 'edemarches', label: 'E-démarches fiscales', icon: 'description' },
  { id: 'contact', label: 'Nous contacter', icon: 'chat' },
  { id: 'aide', label: 'Aide', icon: 'help', external: true },
];

const Sidebar = ({ activeItem, onNavigate, collapsed, onToggle }: SidebarProps) => (
  <aside className="ge-sidebar flex flex-col justify-between">
    <div>
      <div className="flex items-center justify-between px-6 mb-6">
        <h2 className="font-semibold text-base">Mon espace fiscal</h2>
        {onToggle && (
          <button onClick={onToggle} className="text-ge-on-surface-variant hover:text-ge-on-surface">
            <MIcon name="chevron_left" size={20} />
          </button>
        )}
      </div>
      <nav className="flex flex-col gap-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`ge-sidebar-item ${activeItem === item.id ? 'active' : ''}`}
          >
            <MIcon name={item.icon} size={18} />
            <span className="flex-1 text-left">{item.label}</span>
            {item.external && <MIcon name="open_in_new" size={14} />}
          </button>
        ))}
      </nav>
    </div>
    <div className="px-4 mt-8">
      <button className="ge-sidebar-item w-full rounded-lg border border-ge-outline-variant">
        <MIcon name="visibility" size={18} />
        <span className="flex-1 text-left text-sm">Mes autres espaces</span>
      </button>
    </div>
  </aside>
);

export default Sidebar;
