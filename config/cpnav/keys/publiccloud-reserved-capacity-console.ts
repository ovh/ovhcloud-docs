import type { CpNavKey } from '../types';

// Console (v8) destination for Reserved Capacity (Compute > Reserved Capacity in the project sidebar).
// Like the other Public Cloud Console keys it lands on the project list, and the crumbs name the
// entry in the project sidebar: the Compute group (pci-sidebar.group.compute._self) and Reserved
// Capacity (pci-sidebar.group.compute.reservedCapacity), the same in every locale, as "Compute" /
// "Instances" are in publiccloud-instances-console.
export const publiccloudReservedCapacityConsole: CpNavKey = {
  universe: 'public-cloud',
  console: true,
  locations: [
    {
      route: '/#/public-cloud/project',
      text: {
        en: {
          product: 'Projects',
          crumbs: [
            { text: 'Select your project' },
            'Compute',
            'Reserved Capacity',
          ],
        },
        fr: {
          product: 'Projets',
          crumbs: [
            { text: 'Sélectionnez votre projet' },
            'Compute',
            'Reserved Capacity',
          ],
        },
        de: {
          product: 'Projekte',
          crumbs: [
            { text: 'Wählen Sie Ihr Projekt aus' },
            'Compute',
            'Reserved Capacity',
          ],
        },
        es: {
          product: 'Proyectos',
          crumbs: [
            { text: 'Seleccione su proyecto' },
            'Compute',
            'Reserved Capacity',
          ],
        },
        it: {
          product: 'Progetti',
          crumbs: [
            { text: 'Seleziona il tuo progetto' },
            'Compute',
            'Reserved Capacity',
          ],
        },
        pl: {
          product: 'Projekty',
          crumbs: [{ text: 'Wybierz projekt' }, 'Compute', 'Reserved Capacity'],
        },
        pt: {
          product: 'Projetos',
          crumbs: [
            { text: 'Selecione o seu projeto' },
            'Compute',
            'Reserved Capacity',
          ],
        },
      },
    },
  ],
};
