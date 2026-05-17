import MIcon from './MIcon';

interface HelpPanelProps {
  title: string;
  children: React.ReactNode;
  visible?: boolean;
}

const HelpPanel = ({ title, children, visible = true }: HelpPanelProps) => {
  if (!visible) return null;
  return (
    <div className="w-[280px] flex-shrink-0">
      <div className="sticky top-[120px]">
      <div className="ge-help-panel">
        <h4><MIcon name="help" size={18} className="text-ge-primary" /> {title}</h4>
        <div className="text-ge-on-surface-variant text-sm leading-relaxed">
          {children}
        </div>
      </div>
      <div className="mt-6">
        <p className="font-medium text-sm mb-3">Vous cherchez une autre aide ?</p>
        <div className="flex gap-2 items-center">
          <input type="text" placeholder="Rechercher" className="ge-input flex-1" />
          <button className="ge-btn-primary !rounded-full !p-3" style={{width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <MIcon name="search" size={18} />
          </button>
        </div>
      </div>
      </div>
    </div>
  );
};

export default HelpPanel;
