import type { CpNavKey } from '../types';

// Console (v8) destination of the AI Routers guides (public alpha). Like the other Public Cloud
// destinations it lands on the project list (route /public-cloud/project) and the crumbs name the
// entry in the project sidebar: the AI group, then the product. The Console labels the entry
// "AI Router" (singular), in every locale, as of 2026-12-10: keep the Console's label, even though
// the product and the guides are named "AI Routers".
export const publiccloudAiRoutersConsole: CpNavKey = {
  universe: 'public-cloud',
  console: true,
  locations: [
    {
      route: '/#/public-cloud/project',
      text: {
        en: {
          product: 'Projects',
          crumbs: [{ text: 'Select your project' }, 'AI', 'AI Router'],
        },
        fr: {
          product: 'Projets',
          crumbs: [{ text: 'Sélectionnez votre projet' }, 'AI', 'AI Router'],
        },
        de: {
          product: 'Projekte',
          crumbs: [{ text: 'Wählen Sie Ihr Projekt aus' }, 'AI', 'AI Router'],
        },
        es: {
          product: 'Proyectos',
          crumbs: [{ text: 'Seleccione su proyecto' }, 'AI', 'AI Router'],
        },
        it: {
          product: 'Progetti',
          crumbs: [{ text: 'Seleziona il tuo progetto' }, 'AI', 'AI Router'],
        },
        pl: {
          product: 'Projekty',
          crumbs: [{ text: 'Wybierz projekt' }, 'AI', 'AI Router'],
        },
        pt: {
          product: 'Projetos',
          crumbs: [{ text: 'Selecione o seu projeto' }, 'AI', 'AI Router'],
        },
      },
    },
  ],
};
