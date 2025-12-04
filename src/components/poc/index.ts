import { lazy } from 'react';

const Poc = lazy(
  () => import('./poc' /* webpackChunkName: "poc" */)
);

export default Poc;