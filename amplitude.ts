'use client';

/**
 * Amplitude analytics + session replay. Set NEXT_PUBLIC_AMPLITUDE_API_KEY in .env to enable.
 */
import { useEffect } from 'react';
import * as amplitude from '@amplitude/unified';

function initAmplitude() {
  if (typeof window === 'undefined') return;
  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey) return;
  amplitude.initAll(apiKey, {
    analytics: { autocapture: true },
    sessionReplay: { sampleRate: 1 },
  });
}

export function Amplitude() {
  useEffect(() => {
    initAmplitude();
  }, []);
  return null;
}

export default amplitude;
