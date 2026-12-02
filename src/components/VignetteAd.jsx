import { useEffect } from 'react';

const VIGNETTE_ZONE = '12156617';
const VIGNETTE_SRC = 'https://n6wxm.com/vignette.min.js';
const VIGNETTE_SCRIPT_ID = 'vignette-ad-script';
const MIN_SHOW_DELAY_MS = 20000;
const MAX_SHOW_DELAY_MS = 60000;

const randomShowDelay = () =>
  MIN_SHOW_DELAY_MS + Math.random() * (MAX_SHOW_DELAY_MS - MIN_SHOW_DELAY_MS);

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
    let timeout;

    const scheduleNextAd = () => {
      timeout = window.setTimeout(() => {
        showVignetteAd();
        scheduleNextAd();
      }, randomShowDelay());
    };

    showVignetteAd();
    scheduleNextAd();

    return () => {
      window.clearTimeout(timeout);
      document.getElementById(VIGNETTE_SCRIPT_ID)?.remove();
    };
  }, []);

  return null;
}
