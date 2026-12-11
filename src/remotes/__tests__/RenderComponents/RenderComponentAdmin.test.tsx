import { render, screen } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { Provider } from 'react-redux';
import type { ComponentType } from 'react';
import { Route, Routes } from 'react-router';
import Router from '../../../utils/HistoryRouter';
import { DashboardMicrofrontendPageProps } from '../../../microcomponents/dashboard-routes-utils';
import App from '../../../microcomponents/mock_dashboard/App';
import { createStore } from '../../../redux/store';
import { DASHBOARD_ADMIN_ROUTES } from '../../../routes';
import { ENV } from '../../../utils/env';
import RoutingAdmin from '../../RoutingAdmin';

vi.mock('../../../pages/dashboardRequest/DashboardRequest', () => ({
  __esModule: true,
  default: () => <div>Admin request route</div>,
}));
vi.mock('@pagopa/selfcare-common-frontend/lib/decorators/withLogin', () => ({
  __esModule: true,
  default: (Component: ComponentType<any>) => Component,
}));

// eslint-disable-next-line functional/immutable-data
(window as any).appRoutes = DASHBOARD_ADMIN_ROUTES;

export const renderComponent = (
  injectedStore?: ReturnType<typeof createStore>,
  injectedHistory?: ReturnType<typeof createMemoryHistory>
) => {
  const store = injectedStore ? injectedStore : createStore();
  const history = injectedHistory
    ? injectedHistory
    : createMemoryHistory({
        initialEntries: [ENV.ROUTES.ADMIN_REQUEST_DETAIL.replace(':tokenId', 'tokenId01')],
      });

  const appRouting = (props: DashboardMicrofrontendPageProps) => [
    <Route
      key="RoutingAdmin"
      path="*"
      element={<RoutingAdmin {...props} />}
    />,
  ];

  render(
    <Router history={history}>
      <Provider store={store}>
        <Routes>
          <Route
            path={`${ENV.ROUTES.ADMIN_REQUEST_DETAIL}/*`}
            element={<App AppRouting={appRouting} store={store} history={history} />}
          />
        </Routes>
      </Provider>
    </Router>
  );
  return { store, history };
};

test('renders the admin request route through the host router', async () => {
  await renderComponent();
  expect(await screen.findByText('Admin request route')).toBeInTheDocument();
});
