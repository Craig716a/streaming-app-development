import { useEffect } from 'react';

const VIGNETTE_ZONE = '12156617';
const VIGNETTE_SRC = 'https://n6wxm.com/vignette.min.js';
const VIGNETTE_SCRIPT_ID = 'vignette-ad-script';
const SHOW_INTERVAL_MS = 20000;

const showVignetteAd = () => {
  if (window.location.pathname === '/admin') return;

  document.getElementById(VIGNETTE_SCRIPT_ID)?.remove();

  const script = document.createElement('script');
  script.id = VIGNETTE_SCRIPT_ID;
  script.dataset.zone = VIGNETTE_ZONE;
  script.src = VIGNETTE_SRC;
  document.body.appendChild(script);
};

export default function VignetteAd() {
  useEffect(() => {
    showVignetteAd();
    const interval = window.setInterval(showVignetteAd, SHOW_INTERVAL_MS);
    return () => {
      window.clearInterval(interval);
      document.getElementById(VIGNETTE_SCRIPT_ID)?.remove();
    };
  }, []);

  return null;
}
