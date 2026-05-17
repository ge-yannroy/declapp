import { useState } from 'react';
import GeHeader from '@/components/GeHeader';
import GeFooter from '@/components/GeFooter';
import MIcon from '@/components/MIcon';
import { useTheme } from '@/contexts/ThemeContext';
import Dashboard from '@/pages/Dashboard';
import DeclarationsList from '@/pages/DeclarationsList';
import EdemarchesFiscales from '@/pages/EdemarchesFiscales';
import DeclarationWelcome from '@/pages/DeclarationWelcome';
import InfoPersonnelles from '@/pages/InfoPersonnelles';
import SituationFamiliale from '@/pages/SituationFamiliale';
import DeclarerRevenus from '@/pages/DeclarerRevenus';
import CertificatSalaireList from '@/pages/CertificatSalaireList';
import CertificatSalaireForm from '@/pages/CertificatSalaireForm';
import CertificatSalaireFilled from '@/pages/CertificatSalaireFilled';
import DeclarerFortune from '@/pages/DeclarerFortune';
import FortuneAvoirsFinanciers from '@/pages/FortuneAvoirsFinanciers';
import FortuneComptesList from '@/pages/FortuneComptesList';
import FortuneCompteForm from '@/pages/FortuneCompteForm';
import FortuneBiensImmobiliersList from '@/pages/FortuneBiensImmobiliersList';
import FortuneBienImmobilierForm from '@/pages/FortuneBienImmobilierForm';
import AnnoncerDeductions from '@/pages/AnnoncerDeductions';
import DeductionsFraisSanteList from '@/pages/DeductionsFraisSanteList';
import DeductionsFraisSanteForm from '@/pages/DeductionsFraisSanteForm';
import FinaliserDeclaration from '@/pages/FinaliserDeclaration';
import VoirImpotEstime from '@/pages/VoirImpotEstime';
import Confirmation from '@/pages/Confirmation';
import ScenarioSelect from '@/pages/ScenarioSelect';
import { useDeclaration } from '@/contexts/DeclarationContext';

const Index = () => {
  const { scenarioId, resetScenario } = useDeclaration();
  const [currentPage, setCurrentPage] = useState(scenarioId ? 'dashboard' : 'scenario-select');
  const { theme, toggleTheme } = useTheme();

  const navigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  // Pages qui possèdent leur propre barre d'outils sticky (avec switch "Masquer l'aide")
  const pagesWithOwnStickyBar = [
    'declaration-welcome',
    'info-personnelles',
    'situation-familiale',
    'declarer-revenus',
    'certificat-salaire-list',
    'certificat-salaire-form',
    'certificat-salaire-filled',
    'declarer-fortune',
    'fortune-avoirs-financiers',
    'fortune-comptes-list',
    'fortune-compte-form',
    'fortune-biens-immobiliers-list',
    'fortune-bien-immobilier-form',
    'annoncer-deductions',
    'deductions-frais-sante-list',
    'deductions-frais-sante-form',
    'finaliser-declaration',
    'voir-impot-estime',
    'confirmation',
  ];
  const headerSticky = !pagesWithOwnStickyBar.includes(currentPage);

  const renderPage = () => {
    switch (currentPage) {
      case 'scenario-select':
        return <ScenarioSelect onNavigate={navigate} />;
      case 'dashboard':
        return <Dashboard onNavigate={navigate} />;
      case 'declarations':
        return <DeclarationsList onNavigate={navigate} />;
      case 'edemarches':
        return <EdemarchesFiscales onNavigate={navigate} />;
      case 'declaration-welcome':
        return <DeclarationWelcome onNavigate={navigate} />;
      case 'info-personnelles':
        return <InfoPersonnelles onNavigate={navigate} />;
      case 'situation-familiale':
        return <SituationFamiliale onNavigate={navigate} />;
      case 'declarer-revenus':
        return <DeclarerRevenus onNavigate={navigate} />;
      case 'certificat-salaire-list':
        return <CertificatSalaireList onNavigate={navigate} />;
      case 'certificat-salaire-form':
        return <CertificatSalaireForm onNavigate={navigate} />;
      case 'certificat-salaire-filled':
        return <CertificatSalaireFilled onNavigate={navigate} />;
      case 'declarer-fortune':
        return <DeclarerFortune onNavigate={navigate} />;
      case 'fortune-avoirs-financiers':
        return <FortuneAvoirsFinanciers onNavigate={navigate} />;
      case 'fortune-comptes-list':
        return <FortuneComptesList onNavigate={navigate} />;
      case 'fortune-compte-form':
        return <FortuneCompteForm onNavigate={navigate} />;
      case 'fortune-biens-immobiliers-list':
        return <FortuneBiensImmobiliersList onNavigate={navigate} />;
      case 'fortune-bien-immobilier-form':
        return <FortuneBienImmobilierForm onNavigate={navigate} />;
      case 'annoncer-deductions':
        return <AnnoncerDeductions onNavigate={navigate} />;
      case 'deductions-frais-sante-list':
        return <DeductionsFraisSanteList onNavigate={navigate} />;
      case 'deductions-frais-sante-form':
        return <DeductionsFraisSanteForm onNavigate={navigate} />;
      case 'finaliser-declaration':
        return <FinaliserDeclaration onNavigate={navigate} />;
      case 'voir-impot-estime':
        return <VoirImpotEstime onNavigate={navigate} />;
      case 'confirmation':
        return <Confirmation onNavigate={navigate} />;
      default:
        return <Dashboard onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className={`${headerSticky ? 'sticky top-0' : 'relative'} z-50`}>
        {/* On ouvre l'accolade pour le JS */}
        {!headerSticky ? (
          <div className="header-border bg-ge-surface">
            <div className="max-w-[1732px] mx-auto">
              <GeHeader />
            </div>
          </div>
        ) : (
          <GeHeader />
        )}
      </div>

      <div className="flex-1">
        {renderPage()}
      </div>
      <div className="relative">

        {!headerSticky ? (
          <div className="footer-border bg-ge-surface">
            <div className="max-w-[1732px] mx-auto">
              <GeFooter />
            </div>
          </div>
        ) : (
          <GeFooter />
        )}
        <button
          onClick={() => {
            resetScenario();
            navigate('scenario-select');
          }}
          className="absolute bottom-1 left-2 text-[10px] opacity-30 hover:opacity-100 transition-opacity bg-transparent border-0 p-0 cursor-pointer underline"
          title="Changer de scénario de test"
        >
          Changer de scénario
        </button>
        <button
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
          title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
          className="absolute bottom-1 right-1 w-4 h-4 rounded-full opacity-10 hover:opacity-100 transition-opacity bg-transparent border-0 p-0 cursor-pointer"
        >
          <MIcon name={theme === 'dark' ? 'light_mode' : 'dark_mode'} size={12} />
        </button>
      </div>
    </div>
  );
};

export default Index;
