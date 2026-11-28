import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig, appConfigWithoutHydration } from './app/app.config';
import { App } from './app/app';
import { register } from 'swiper/element/bundle';
register();

// Preview tab (layout switcher picks): render fresh instead of hydrating the published layout - see index.html.
const previewBoot = document.documentElement.classList.contains('previewBoot');

bootstrapApplication(App, previewBoot ? appConfigWithoutHydration : appConfig)
  .catch((err) => console.error(err));
