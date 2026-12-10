import { Route } from 'react-router';
import { useMemo } from 'react';
import * as H from 'history';
import { Store } from 'redux';
import { i18n } from 'i18next';
import { Theme } from '@mui/material';
import { CONFIG } from '@pagopa/selfcare-common-frontend/lib/config/env';
import { RouteConfig, RoutesObject } from '../routes';

export type DashboardMicrofrontendPageProps = {
  decorators: DashboardDecoratorsType;
} & DashboardMicrocomponentsProps;

export type DashboardMicrocomponentsProps = {
  history: H.History;
  theme: Theme;
  store: Store<any, any>;
  i18n: i18n;
  CONFIG: typeof CONFIG;
};

export type DashboardDecoratorsType = {
  withAdminPermissions: (WrappedComponent: React.ComponentType<any>) => React.ComponentType<any>;
  withProductRolesMap?: (WrappedComponent: React.ComponentType<any>) => React.ComponentType<any>;
  withSelectedProduct?: (WrappedComponent: React.ComponentType<any>) => React.ComponentType<any>;
  withSelectedProductRoles?: (
    WrappedComponent: React.ComponentType<any>
  ) => React.ComponentType<any>;
};

const reduceDecorators = (
  decorators: DashboardDecoratorsType,
  route: RouteConfig
): ((WrappedComponent: React.ComponentType<any>) => React.ComponentType<any>) =>
  [
    'withAdminPermissions',
    'withProductRolesMap',
    'withSelectedProductRoles',
    'withSelectedProduct',
  ].reduce(
    (out, decorator) =>
      (route as any)[decorator]
        ? (WrappedComponent: React.ComponentType<any>) =>
            (decorators as any)[decorator](out(WrappedComponent))
        : out,
    (WrappedComponent: React.ComponentType<any>) => WrappedComponent
  );

export const buildRoutes = (
  decorators: DashboardDecoratorsType,
  rs: RoutesObject,
  basePath?: string
): Array<React.ReactElement> =>
  Object.values(rs).flatMap((route, i) => {
    const { path, exact, component: Component, subRoutes } = route;
    const relativePath =
      basePath && path.startsWith(basePath) ? path.slice(basePath.length).replace(/^\//, '') : path;
    return [
      ...(Component
        ? [
            <Route
              key={`${path}-${i}`}
              path={
                exact === false && !relativePath.includes('*')
                  ? `${relativePath.replace(/\/$/, '')}/*`
                  : relativePath
              }
              element={<RouteContent route={route} decorators={decorators} />}
            />,
          ]
        : []),
      ...(subRoutes ? buildRoutes(decorators, subRoutes, basePath) : []),
    ];
  });

const RouteContent = ({
  route,
  decorators,
}: {
  route: RouteConfig;
  decorators: DashboardDecoratorsType;
}) => {
  const {
    withAdminPermissions,
    withProductRolesMap,
    withSelectedProductRoles,
    withSelectedProduct,
  } = decorators;
  const WrappedComponent = useMemo(
    () =>
      reduceDecorators(
        {
          withAdminPermissions,
          withProductRolesMap,
          withSelectedProductRoles,
          withSelectedProduct,
        },
        route
      )(route.component!),
    [
      route,
      withAdminPermissions,
      withProductRolesMap,
      withSelectedProductRoles,
      withSelectedProduct,
    ]
  );
  return <WrappedComponent />;
};
