/**
 * @type {import('@commercetools-frontend/application-config').ConfigOptionsForCustomView}
 */
const config = {
  name: 'RP CT CUSTOM VIEW',
  description: "To get exposure",
  cloudIdentifier: 'gcp-us',
  env: {
    development: {
      initialProjectKey: 'tk-pcgi',
      hostUriPath: '/<projectKey>/products/5ac13076-f554-44bc-be73-4def727b382d',
    },
    production: {
      customViewId: 'cmirbyllj0013xb01876f96bm',
      url: 'https://ct-custom-view-project.vercel.app',
    },
  },
  oAuthScopes: {
    view: ['view_products','view_orders'],
    manage: ['manage_products'],
  },
  type: 'CustomPanel',
  typeSettings: {
    size: 'LARGE',
  },
  locators: ['products.product_details.general'],
};

export default config;
