import { useEffect, useRef } from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'ge-header': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        ref?: React.RefObject<HTMLElement>;
      };
      'ge-footer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        theme?: string;
      };
    }
  }
}

interface GeHeaderProps {
  userName?: string;
  userType?: 'PP' | 'PM' | 'ADM';
}

const GeHeader = ({ userName = 'Nicolas Legenevois', userType = 'PP' }: GeHeaderProps) => {
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (headerRef.current) {
      (headerRef.current as any).userInfo = {
        nom: userName.split(' ')[1] || '',
        prenom: userName.split(' ')[0] || '',
        typeCompte: userType,
      };
      (headerRef.current as any).requestUpdate?.();
    }
  }, [userName, userType]);

  useEffect(() => {
    const hideBadge = (root: Document | ShadowRoot) => {
      const accountItems = root.querySelectorAll('account-item');
      accountItems.forEach((el) => {
        const sr = (el as HTMLElement).shadowRoot;
        if (sr && !sr.querySelector('style[data-hide-badge]')) {
          const style = document.createElement('style');
          style.setAttribute('data-hide-badge', 'true');
          style.textContent = '.badge { display: none !important; }';
          sr.appendChild(style);
        }
      });
    };

    const tryHide = () => {
      if (!headerRef.current) return;
      const sr = headerRef.current.shadowRoot;
      if (sr) hideBadge(sr);
      hideBadge(document);
    };

    tryHide();
    const interval = setInterval(tryHide, 300);
    const timeout = setTimeout(() => clearInterval(interval), 5000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  return <ge-header ref={headerRef as any} />;
};

export default GeHeader;
