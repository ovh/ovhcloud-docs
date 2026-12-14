import type { CpNavKey } from '../types';

// Console (v8) entry of Cloud HSM (app cloud-hsm, manager-okms packages/apps/cloud-hsm), mounted per
// universe under Security (manifest routes /<universe>/security/cloudhsm/*); /customer is the
// universe-neutral base. Product label from the app's `product_name` key ("Cloud HSM", the same in
// every locale), which is also the sidebar label.
export const securityCloudHsmConsole: CpNavKey = {
  universe: 'security',
  console: true,
  locations: [
    {
      route: '/#/customer/security/cloudhsm',
      text: {
        en: {
          product: 'Cloud HSM',
          crumbs: ['Cloud HSM'],
          step: 'Select your cluster',
        },
        fr: {
          product: 'Cloud HSM',
          crumbs: ['Cloud HSM'],
          step: 'Sélectionnez votre cluster',
        },
        de: {
          product: 'Cloud HSM',
          crumbs: ['Cloud HSM'],
          step: 'Wählen Sie Ihren Cluster aus',
        },
        es: {
          product: 'Cloud HSM',
          crumbs: ['Cloud HSM'],
          step: 'Seleccione su clúster',
        },
        it: {
          product: 'Cloud HSM',
          crumbs: ['Cloud HSM'],
          step: 'Seleziona il tuo cluster',
        },
        pl: {
          product: 'Cloud HSM',
          crumbs: ['Cloud HSM'],
          step: 'Wybierz swój klaster',
        },
        pt: {
          product: 'Cloud HSM',
          crumbs: ['Cloud HSM'],
          step: 'Selecione o seu cluster',
        },
      },
    },
  ],
};
