/**
 * What the add-on's components need to render in a Storybook, as the app
 * gives it to them: the English messages of the add-on, and those of the CMS
 * UI for its widgets, in one namespace. The Aurora app's Storybook imports
 * this module once, in its preview.
 */
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import addon from '../locales/en/common.json';

i18next.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: ['common'],
  resources: { en: { common: addon } },
  interpolation: { escapeValue: false },
  initAsync: false,
});
