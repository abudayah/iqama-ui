import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentityApi {
  initialize(options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }): void;
  renderButton(element: HTMLElement, options: {
    theme: 'outline';
    size: 'large';
    shape: 'rectangular';
    width: number;
    text: 'continue_with';
  }): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentityApi } };
  }
}

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => void;
  disabled?: boolean;
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export function GoogleSignInButton({ onCredential, disabled = false }: GoogleSignInButtonProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onCredential);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let active = true;
    const render = () => {
      if (!active || !containerRef.current || !window.google?.accounts.id) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: (response) => {
          if (response.credential) callbackRef.current(response.credential);
          else setError(t('auth.googleCredentialMissing'));
        },
      });
      containerRef.current.replaceChildren();
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        width: Math.min(containerRef.current.clientWidth || 320, 400),
        text: 'continue_with',
      });
      setReady(true);
    };

    if (window.google?.accounts.id) {
      render();
      return () => { active = false; };
    }
    let script = document.querySelector<HTMLScriptElement>('script[data-google-identity]');
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.dataset.googleIdentity = 'true';
      document.head.appendChild(script);
    }
    const onLoad = () => render();
    const onError = () => setError(t('auth.googleFallback'));
    script.addEventListener('load', onLoad);
    script.addEventListener('error', onError);
    if (window.google?.accounts.id) render();
    return () => {
      active = false;
      script?.removeEventListener('load', onLoad);
      script?.removeEventListener('error', onError);
    };
  }, [t]);

  if (!CLIENT_ID) return null;
  return (
    <div className="mt-5 space-y-2">
      <div ref={containerRef} className={disabled ? 'pointer-events-none opacity-50' : 'flex min-h-[44px] justify-center'} />
      {!ready && !error && <p className="text-center text-xs text-gray-500">{t('auth.googleLoading')}</p>}
      {error && <p role="status" className="text-xs text-amber-700">{error}</p>}
    </div>
  );
}
