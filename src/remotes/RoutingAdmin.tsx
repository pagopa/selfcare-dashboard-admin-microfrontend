import { matchPath, Routes, useLocation } from 'react-router';
import { DASHBOARD_ADMIN_ROUTES, RoutesObject } from '../routes';
import {
  buildRoutes,
  DashboardMicrofrontendPageProps,
} from '../microcomponents/dashboard-routes-utils';
import { ENV } from '../utils/env';
import RemotePage from './RemotePage';

const RoutingAdmin = ({
  history,
  store,
  i18n,
  theme,
  decorators,
  CONFIG,
}: DashboardMicrofrontendPageProps) => {
  const { pathname } = useLocation();
  const adminRoutes = DASHBOARD_ADMIN_ROUTES.DASHBOARD_ADMIN.subRoutes;

  if (!adminRoutes) {
    throw new Error('Admin routes are not configured');
  }

  const isRequestDetail =
    matchPath(ENV.ROUTES.ADMIN_REQUEST_DETAIL, pathname) !== null;
  const routes: RoutesObject = isRequestDetail
    ? { DASHBOARD_ONBOARDING_REQUESTS: adminRoutes.DASHBOARD_ONBOARDING_REQUESTS }
    : adminRoutes;
  const basePath = isRequestDetail ? ENV.ROUTES.ADMIN_REQUEST_DETAIL : ENV.ROUTES.ADMIN;

  return (
    <RemotePage store={store} history={history} i18n={i18n} theme={theme} CONFIG={CONFIG}>
      <Routes>{buildRoutes(decorators, routes, basePath)}</Routes>
    </RemotePage>
  );
};

export default RoutingAdmin;
