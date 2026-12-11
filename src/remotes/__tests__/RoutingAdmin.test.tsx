import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { theme } from '@pagopa/mui-italia';
import { CONFIG } from '@pagopa/selfcare-common-frontend/lib/config/env';
import i18n from 'i18next';
import { useEffect, useState } from 'react';
import { Route, Routes, useParams } from 'react-router';
import HistoryRouter from '../../utils/HistoryRouter';
import { DashboardMicrofrontendPageProps } from '../../microcomponents/dashboard-routes-utils';
import { ENV } from '../../utils/env';
import RoutingAdmin from '../RoutingAdmin';
import { createStore } from '../../redux/store';

vi.mock('../RemotePage', () => ({ default: ({ children }: any) => children }));
vi.mock('../../pages/dashboardRequest/DashboardRequest', () => ({
  default: () => {
    const { tokenId } = useParams();
    return <div>Request {tokenId}</div>;
  },
}));
vi.mock('../../pages/onboardingsPage/OnboardingsPage', () => ({
  default: () => {
    const [sort, setSort] = useState('');
    return (
      <input aria-label="Sorting" value={sort} onChange={(event) => setSort(event.target.value)} />
    );
  },
}));

const renderAdmin = (mountPath: string, path: string, onMount = vi.fn()) => {
  const history = createMemoryHistory({ initialEntries: [path] });
  const props: DashboardMicrofrontendPageProps = {
    history,
    theme,
    store: createStore(),
    i18n,
    CONFIG,
    decorators: {
      withAdminPermissions: (Component: React.ComponentType<any>) => {
        const WithPermissions = () => {
          useEffect(() => {
            onMount();
          }, []);
          return <Component />;
        };
        return WithPermissions;
      },
    },
  };
  render(
    <HistoryRouter history={history}>
      <Routes>
        <Route path={`${mountPath}/*`} element={<RoutingAdmin {...props} />} />
      </Routes>
    </HistoryRouter>
  );
  return history;
};

test.each([ENV.ROUTES.ADMIN, ENV.ROUTES.ADMIN_REQUEST_DETAIL])(
  'renders the onboarding request under the %s host mount',
  (mount) => {
    renderAdmin(mount, ENV.ROUTES.ADMIN_REQUEST_DETAIL.replace(':tokenId', 'token-1'));
    expect(screen.getByText('Request token-1')).toBeInTheDocument();
  }
);

test('preserves sorting and permission component identity across query-only navigation', () => {
  const onMount = vi.fn();
  const history = renderAdmin(ENV.ROUTES.ADMIN, ENV.ROUTES.ADMIN_ONBOARDINGS, onMount);
  fireEvent.change(screen.getByLabelText('Sorting'), { target: { value: 'createdAt_DESC' } });
  act(() => history.push(`${ENV.ROUTES.ADMIN_ONBOARDINGS}?page=2`));
  expect(screen.getByLabelText('Sorting')).toHaveValue('createdAt_DESC');
  expect(onMount).toHaveBeenCalledTimes(1);
});
