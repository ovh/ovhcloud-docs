import type { CpNavKey } from '../types';

// Console (v8) key of Serverless (containers and functions), a Console-only product (no v6 original).
// Like the other Public Cloud destinations it lands on the project list (/public-cloud/project, app
// pci-project) and the crumbs name the entry in the project sidebar: the Serverless group, identical
// in every locale. Its pages (Containers, Functions) are named in the guides themselves. The app is
// pci-functions (manager-pci-serverless, routes /public-cloud/project/:projectId/serverless/*).
export const publiccloudServerlessConsole: CpNavKey = {
  universe: 'public-cloud',
  console: true,
  locations: [
    {
      route: '/#/public-cloud/project',
      text: {
        en: {
          product: 'Projects',
          crumbs: [{ text: 'Select your project' }, 'Serverless'],
        },
        fr: {
          product: 'Projets',
          crumbs: [{ text: 'Sélectionnez votre projet' }, 'Serverless'],
        },
        de: {
          product: 'Projekte',
          crumbs: [{ text: 'Wählen Sie Ihr Projekt aus' }, 'Serverless'],
        },
        es: {
          product: 'Proyectos',
          crumbs: [{ text: 'Seleccione su proyecto' }, 'Serverless'],
        },
        it: {
          product: 'Progetti',
          crumbs: [{ text: 'Seleziona il tuo progetto' }, 'Serverless'],
        },
        pl: {
          product: 'Projekty',
          crumbs: [{ text: 'Wybierz projekt' }, 'Serverless'],
        },
        pt: {
          product: 'Projetos',
          crumbs: [{ text: 'Selecione o seu projeto' }, 'Serverless'],
        },
      },
    },
  ],
};
