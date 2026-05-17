import Sidebar from '@/components/Sidebar';
import MIcon from '@/components/MIcon';
import Breadcrumb from '@/components/Breadcrumb';

interface EdemarchesFiscalesProps {
  onNavigate: (page: string) => void;
}

interface Item {
  label: string;
  cta?: 'primary' | 'arrow';
  onClick?: () => void;
  required?: boolean;
}

interface Section {
  title: string;
  items: Item[];
}

const EdemarchesFiscales = ({ onNavigate }: EdemarchesFiscalesProps) => {
  const sections: Section[] = [
    {
      title: 'Mes déclarations fiscales',
      items: [
        { label: 'Gérer mes déclarations', cta: 'arrow', onClick: () => onNavigate('declarations') },
        { label: 'Gérer mes demandes de délai pour rendre ma déclaration', cta: 'arrow' },
      ],
    },
    {
      title: 'Mes paiements',
      items: [
        { label: 'Demander un délai de paiement', cta: 'primary', required: true },
        { label: 'Demander une modification du montant de mes acomptes', cta: 'primary', required: true },
        { label: 'Activer la fusion des acomptes', cta: 'arrow' },
      ],
    },
    {
      title: 'Autres',
      items: [
        { label: 'Répondre aux demandes de renseignement', cta: 'primary' },
        { label: 'Déposer une réclamation', cta: 'arrow' },
        { label: 'Demander une attestation', cta: 'primary' },
      ],
    },
    {
      title: 'Mes coordonnées',
      items: [
        { label: 'Gérer la e-correspondance', cta: 'arrow' },
        { label: 'Gérer mon adresse', cta: 'arrow' },
        { label: 'Gérer mes coordonnées bancaires', cta: 'arrow' },
      ],
    },
  ];

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      <Sidebar
        activeItem="edemarches"
        onNavigate={(item) => {
          if (item === 'accueil') onNavigate('dashboard');
        }}
      />
      <main className="flex-1 p-8 max-w-[960px]">
        <Breadcrumb
          items={[
            { label: 'Mon espace e-démarches', onClick: () => {} },
            { label: 'Mon espace fiscal', onClick: () => onNavigate('dashboard') },
            { label: 'e-démarches fiscales' },
          ]}
        />

        <h1 className="text-3xl font-bold mb-2">e-démarches fiscales</h1>
        <p className="text-sm text-ge-on-surface-variant mb-8">
          Cette page regroupe les liens vers toutes les démarches en ligne de l'Administration
          fiscale de l'Etat de Genève
        </p>

        {sections.map((section) => (
          <section key={section.title} className="mb-8">
            <h2 className="text-xl font-bold mb-4">{section.title}</h2>
            <div className="flex flex-col gap-3">
              {section.items.map((item) => (
                <div
                  key={item.label}
                  className="ge-card flex items-center justify-between !py-4"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {item.label}
                      {item.required && ' *'}
                    </p>
                    <button className="text-ge-primary text-xs flex items-center gap-1 mt-1">
                      En savoir plus <MIcon name="open_in_new" size={12} />
                    </button>
                  </div>
                  {item.cta === 'primary' ? (
                    <button className="ge-btn-outline text-sm" onClick={item.onClick}>
                      Démarrer la démarche <MIcon name="open_in_new" size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={item.onClick}
                      aria-label={item.label}
                      className="w-10 h-10 rounded-full border border-ge-outline-variant flex items-center justify-center text-ge-primary hover:bg-ge-surface-container"
                    >
                      <MIcon name="arrow_forward" size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        <p className="text-xs text-ge-on-surface-variant mb-4">
          * indique les e-démarches non authentifiées
        </p>

        <div className="ge-info-banner text-sm">
          <p className="font-medium mb-1">Vous ne trouvez la démarche que vous recherchez?</p>
          <p className="text-ge-on-surface-variant">
            Consultez sur le site ge.ch la{' '}
            <a href="#" className="text-ge-primary underline">
              liste des démarches du fiscal
            </a>{' '}
            ou la{' '}
            <a href="#" className="text-ge-primary underline">
              liste de toutes les démarches disponibles
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
};

export default EdemarchesFiscales;