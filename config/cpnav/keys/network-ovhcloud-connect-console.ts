import type { CpNavKey } from "../types";

// Console (v8) twin of network-ovhcloud-connect, for the guides rewritten for the Console; the v6
// key stays until it is repointed at GA, when the two merge. Route from data/v8/route-map.yaml
// (network-ovhcloud-connect, verified live at /bare-metal/network/cloud-connect); the Console menu
// shows it under Bare Metal Cloud › Network › OVHcloud Connect. The product name is not
// translated; `step` is en/fr only, as in the v6 key.
export const networkOvhcloudConnectConsole: CpNavKey = {
  universe: "bare-metal-cloud",
  console: true,
  locations: [
    {
      route: "/#/bare-metal/network/cloud-connect",
      text: {
        en: {
          product: "OVHcloud Connect",
          crumbs: ["Network", "OVHcloud Connect"],
          step: "Select your service",
        },
        fr: {
          product: "OVHcloud Connect",
          crumbs: ["Réseau", "OVHcloud Connect"],
          step: "Sélectionnez votre service",
        },
        de: {
          product: "OVHcloud Connect",
          crumbs: ["Netzwerk", "OVHcloud Connect"],
        },
        es: {
          product: "OVHcloud Connect",
          crumbs: ["Red", "OVHcloud Connect"],
        },
        it: {
          product: "OVHcloud Connect",
          crumbs: ["Rete", "OVHcloud Connect"],
        },
        pl: {
          product: "OVHcloud Connect",
          crumbs: ["Sieć", "OVHcloud Connect"],
        },
        pt: {
          product: "OVHcloud Connect",
          crumbs: ["Rede", "OVHcloud Connect"],
        },
      },
    },
  ],
};
