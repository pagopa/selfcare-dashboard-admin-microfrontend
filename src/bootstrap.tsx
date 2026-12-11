import { Route } from 'react-router';
import { DASHBOARD_ADMIN_ROUTES } from './routes';
import RoutingAdmin from './remotes/RoutingAdmin';
import { DashboardMicrofrontendPageProps } from './microcomponents/dashboard-routes-utils';

if (import.meta.env.DEV) {
  // eslint-disable-next-line functional/immutable-data
  (window as any).AppRouting = (props: DashboardMicrofrontendPageProps) => [
    <Route
      key="RoutingAdmin"
      path="*"
      element={<RoutingAdmin {...props} />}
    />,
  ];
  // eslint-disable-next-line functional/immutable-data
  (window as any).appRoutes = DASHBOARD_ADMIN_ROUTES;
  void import('./microcomponents/mock_dashboard/indexMicrofrontend');
}
