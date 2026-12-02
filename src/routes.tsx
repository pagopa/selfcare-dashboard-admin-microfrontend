import { resolvePathVariables } from '@pagopa/selfcare-common-frontend/lib/utils/routes-utils';
import { Redirect, useParams } from 'react-router-dom';
import AdminPage from './pages/adminPage/AdminPage';
import DashboardRequest from './pages/dashboardRequest/DashboardRequest';
import OnboardingsPage from './pages/onboardingsPage/OnboardingsPage';
import PartyDetailPage from './pages/partyDetailPage/PartyDetailPage';
import { ENV } from './utils/env';

export const BASE_ROUTE = ENV.PUBLIC_URL;

export type RoutesObject = { [key: string]: RouteConfig };

export type RouteConfig = {
  path: string;
  exact?: boolean;
  subRoutes?: RoutesObject;
  component?: React.ComponentType<any>;
  withAdminPermissions?: boolean;
};

const buildRedirectToBasePath = (basePath: string): RoutesObject => ({
  SUBPATH_DEFAULT: {
    path: `${basePath}/*`,
    component: (): React.FunctionComponentElement<any> => {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      const pathVariables: { [key: string]: string } = useParams();
      const effectiveBasePath = resolvePathVariables(basePath, pathVariables);
      return <Redirect to={`${effectiveBasePath || basePath}`} />;
    },
  },
});

export const DASHBOARD_ADMIN_ROUTES: RoutesObject = {
  DASHBOARD_ADMIN: {
    path: ENV.ROUTES.ADMIN,
    exact: false,
    subRoutes: {
      DEFAULT_REDIRECT: {
        path: ENV.ROUTES.ADMIN,
        exact: true,
        component: () => <Redirect to={ENV.ROUTES.ADMIN_SEARCH} />,
      },
      DASHBOARD_ADMIN_SEARCH: {
        path: `${ENV.ROUTES.ADMIN_SEARCH}`,
        exact: true,
        component: AdminPage,
        withAdminPermissions: true,
      },
      DASHBOARD_ADMIN_SEARCH_DETAIL: {
        path: `${ENV.ROUTES.ADMIN_SEARCH_DETAIL}`,
        exact: true,
        component: PartyDetailPage,
        withAdminPermissions: true,
      },
      DASHBOARD_ONBOARDING_REQUESTS: {
        path: `${ENV.ROUTES.ADMIN_REQUEST_DETAIL}`,
        exact: true,
        component: DashboardRequest,
        withAdminPermissions: true,
      },
      DASHBOARD_ONBOARDINGS: {
        path: `${ENV.ROUTES.ADMIN_ONBOARDINGS}`,
        exact: true,
        component: OnboardingsPage,
        withAdminPermissions: true,
      },
      DASHBOARD_ONBOARDINGS_DETAIL: {
        path: `${ENV.ROUTES.ADMIN_ONBOARDINGS_DETAIL}`,
        exact: true,
        component: PartyDetailPage,
        withAdminPermissions: true,
      },
      ...buildRedirectToBasePath(ENV.ROUTES.ADMIN_SEARCH),
    },
  },
};
