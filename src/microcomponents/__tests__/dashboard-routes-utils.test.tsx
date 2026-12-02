import { act, render, screen } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { Switch, MemoryRouter, Router } from 'react-router-dom';
import React, { useEffect } from 'react';
import { buildRoutes } from '../dashboard-routes-utils';
import type { DashboardDecoratorsType } from '../dashboard-routes-utils';
import { DASHBOARD_ADMIN_ROUTES, RoutesObject } from '../../routes';
import { ENV } from '../../utils/env';

// ── helpers ──────────────────────────────────────────────────────────────────
const identity = (C: React.ComponentType<any>) => C;

const baseDecorators: DashboardDecoratorsType = {
  withAdminPermissions: identity,
  withProductRolesMap: identity,
  withSelectedProduct: identity,
  withSelectedProductRoles: identity,
};

const SimplePage = () => <div data-testid="simple-page">Simple Page</div>;

/**
 * buildRoutes uses useMemo internally, so it must be called inside a component.
 * This wrapper renders routes inside a Switch so React hooks rules are satisfied.
 */
const RoutesWrapper = ({
  decorators,
  routes,
}: {
  decorators: DashboardDecoratorsType;
  routes: RoutesObject;
}) => <Switch>{buildRoutes(decorators, routes)}</Switch>;

// ── buildRoutes ──────────────────────────────────────────────────────────────
describe('buildRoutes', () => {
  it('renders the correct number of Route elements for each entry', () => {
    const routes: RoutesObject = {
      ROUTE_A: { path: '/a', exact: true, component: SimplePage },
      ROUTE_B: { path: '/b', exact: true, component: SimplePage },
    };

    render(
      <MemoryRouter initialEntries={['/a']}>
        <RoutesWrapper decorators={baseDecorators} routes={routes} />
      </MemoryRouter>
    );

    // Only the matched route renders its component
    expect(screen.getAllByTestId('simple-page')).toHaveLength(1);
  });

  it('renders the component when the path matches', () => {
    const routes: RoutesObject = {
      ROUTE_A: { path: '/a', exact: true, component: SimplePage },
    };

    render(
      <MemoryRouter initialEntries={['/a']}>
        <RoutesWrapper decorators={baseDecorators} routes={routes} />
      </MemoryRouter>
    );

    expect(screen.getByTestId('simple-page')).toBeInTheDocument();
  });

  it('does not render the component when the path does not match', () => {
    const routes: RoutesObject = {
      ROUTE_A: { path: '/a', exact: true, component: SimplePage },
    };

    render(
      <MemoryRouter initialEntries={['/other']}>
        <RoutesWrapper decorators={baseDecorators} routes={routes} />
      </MemoryRouter>
    );

    expect(screen.queryByTestId('simple-page')).not.toBeInTheDocument();
  });

  it('renders nothing inside the route when no component is provided', () => {
    const routes: RoutesObject = {
      ROUTE_EMPTY: { path: '/empty', exact: true },
    };

    render(
      <MemoryRouter initialEntries={['/empty']}>
        <RoutesWrapper decorators={baseDecorators} routes={routes} />
      </MemoryRouter>
    );

    expect(screen.queryByTestId('simple-page')).not.toBeInTheDocument();
  });

  it('applies withProductRolesMap decorator when the route opt-in flag is set', () => {
    const withProductRolesMap = vi.fn().mockImplementation(identity);
    const customDecorators: DashboardDecoratorsType = {
      withAdminPermissions: identity,
      withProductRolesMap,
      withSelectedProduct: identity,
      withSelectedProductRoles: identity,
    };

    const routes: RoutesObject = {
      ROUTE_DECORATED: {
        path: '/dec',
        exact: true,
        component: SimplePage,
        withProductRolesMap: true,
      } as any,
    };

    render(
      <MemoryRouter initialEntries={['/dec']}>
        <RoutesWrapper decorators={customDecorators} routes={routes} />
      </MemoryRouter>
    );

    expect(withProductRolesMap).toHaveBeenCalled();
  });

  it.each([
    ENV.ROUTES.ADMIN_SEARCH,
    ENV.ROUTES.ADMIN_ONBOARDINGS,
    ENV.ROUTES.ADMIN_REQUEST_DETAIL.replace(':tokenId', 'token-1'),
    `${ENV.ROUTES.ADMIN_SEARCH}/party-2`,
  ])('reloads admin permissions on each entry to %s and when returning from detail', (path) => {
    const loadPermissions = vi.fn();
    const decorators: DashboardDecoratorsType = {
      ...baseDecorators,
      withAdminPermissions: (Component) => {
        const WithPermissions = () => {
          useEffect(() => {
            loadPermissions();
          }, []);
          return <Component />;
        };
        return WithPermissions;
      },
    };
    const routes = Object.fromEntries(
      Object.entries(DASHBOARD_ADMIN_ROUTES.DASHBOARD_ADMIN.subRoutes!).map(([key, route]) => [
        key,
        { ...route, component: SimplePage },
      ])
    );
    const history = createMemoryHistory({ initialEntries: [path] });

    render(
      <Router history={history}>
        <RoutesWrapper decorators={decorators} routes={routes} />
      </Router>
    );
    expect(loadPermissions).toHaveBeenCalledTimes(1);

    act(() => history.push(`${ENV.ROUTES.ADMIN_ONBOARDINGS}/party-1`));
    expect(screen.getByTestId('simple-page')).toBeInTheDocument();
    expect(loadPermissions).toHaveBeenCalledTimes(2);

    act(() => history.goBack());
    expect(loadPermissions).toHaveBeenCalledTimes(3);
  });
});
