/// <reference types="vite/client" />
import type { ScrollTrigger } from 'gsap/ScrollTrigger';

declare global {
  interface Window {
    ScrollTrigger?: typeof ScrollTrigger;
  }
  interface WindowEventMap {
    'amin:langchange': CustomEvent<{ lang: 'fa' | 'en' }>;
  }
}

export {};
