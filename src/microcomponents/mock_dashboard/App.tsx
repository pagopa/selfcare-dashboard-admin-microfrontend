import { Box, Grid, useTheme } from '@mui/material';
import {
  ErrorBoundary,
  LoadingOverlay,
  UnloadEventHandler,
  UserNotifyHandle,
} from '@pagopa/selfcare-common-frontend/lib';
import { CONFIG } from '@pagopa/selfcare-common-frontend/lib/config/env';
import withLogin from '@pagopa/selfcare-common-frontend/lib/decorators/withLogin';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Route, Routes, useParams } from 'react-router';
import type { History } from 'history';
import { history as defaultHistory } from '../../utils/history';
import { Product } from '../../model/Product';
import { productRoles2ProductRolesList, ProductsRolesMap } from '../../model/ProductRole';
import { createStore } from '../../redux/store';
import {
  mockedErrorTokens,
  mockedOnboardingRequests,
} from '../../services/__mocks__/onboardingRequestService';
import {
  DashboardDecoratorsType,
  DashboardMicrofrontendPageProps,
} from '../dashboard-routes-utils';
import Layout from './Layout';
import { mockedPartyProducts, mockedProductRoles } from './data/product';


type UrlParams = {
  tokenId: string;
  partyId: string;
  productId: string;
};

const isKnownToken = (tokenId?: string, request?: unknown): boolean =>
  Boolean(tokenId) && (Boolean(request) || (tokenId as string) in mockedErrorTokens);

const App = ({
  AppRouting,
  store,
  history = defaultHistory,
}: {
  AppRouting: (props: DashboardMicrofrontendPageProps) => Array<React.ReactNode>;
  store: ReturnType<typeof createStore>;
  history?: History;
}) => {
  const { tokenId } = useParams<UrlParams>();
  const theme = useTheme();
  const { i18n } = useTranslation();

  const onboardingRequests = mockedOnboardingRequests;
  const onboardingRequest = mockedOnboardingRequests.find((r) => r.tokenId === tokenId);
  const products = onboardingRequest ? mockedPartyProducts : undefined;
  const productsRolesMap = onboardingRequest
    ? products?.reduce((acc: ProductsRolesMap, p: Product) => {
      // eslint-disable-next-line functional/immutable-data
      acc[p.id] = productRoles2ProductRolesList(
        mockedProductRoles.map((r) => ({ ...r, productId: p.id }))
      );
      return acc;
    }, {} as ProductsRolesMap)
    : undefined;

  const availableTokenIds = [
    ...mockedOnboardingRequests.map((r) => r.tokenId),
    ...Object.keys(mockedErrorTokens),
  ].join(', ');
  const availableProducts = mockedPartyProducts.map((p) => p.id).join(', ');

  const availableRoutesBody = Object.keys(
    Array.from(
      JSON.stringify((window as any).appRoutes).match(/"path":"[^"]+/g) as Array<string>,
      (m) => m.substring(8)
    )
      .filter((url) => !url.endsWith('/*'))
      .reduce((acc, u) => {
        // eslint-disable-next-line functional/immutable-data
        acc[u] = u;
        return acc;
      }, {} as any)
  ).map((url) => (
    <Fragment key={url}>
      <Link to={url} title={url}>
        {url}
      </Link>
      <br />
    </Fragment>
  ));

  const decorators: DashboardDecoratorsType = {
    withAdminPermissions: (WrappedComponent) => WrappedComponent,
    withProductRolesMap:
      (
        WrappedComponent: React.ComponentType<{
          decorators: DashboardDecoratorsType;
        }>
      ) =>
        (props: any) =>
          <WrappedComponent productsRolesMap={productsRolesMap} {...props} />,

    withSelectedProductRoles: (WrappedComponent: React.ComponentType<any>) => (props: any) => {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      const { productId } = useParams<UrlParams>();
      const productRolesList = productId ? productsRolesMap?.[productId] : undefined;
      return <WrappedComponent productRolesList={productRolesList} {...props} />;
    },

    withSelectedProduct: (WrappedComponent: React.ComponentType<any>) => (props: any) => {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      const { productId } = useParams<UrlParams>();
      const selectedProduct = productId
        ? mockedPartyProducts.find((p) => p.id === productId)
        : undefined;
      return selectedProduct ? (
        <WrappedComponent selectedProduct={selectedProduct} {...props} />
      ) : (
        <>
          Product not available! Use one of: <br />
          {availableProducts}
        </>
      );
    },
  };

  return isKnownToken(tokenId, onboardingRequest) && onboardingRequests ? (
    <ErrorBoundary>
      <Layout>
        <LoadingOverlay />
        <UserNotifyHandle />
        <UnloadEventHandler />

        <Grid container item justifyContent="center" xs={12}>
          <Grid
            item
            xs={12}
            display="flex"
            pb={onboardingRequest?.status === 'TOBEVALIDATED' ? 14 : 18}
          >
            <Routes>
              {AppRouting({
                history,
                store,
                theme,
                i18n,
                decorators,
                CONFIG,
              })}
              <Route
                path="*"
                element={
                  <Box>
                  DASHBOARD
                  <br />
                  <Box>{availableRoutesBody}</Box>
                  </Box>
                }
              />
            </Routes>
          </Grid>
        </Grid>
      </Layout>
    </ErrorBoundary>
  ) : (
    <>
      Token not available! Use one of: <br />
      {availableTokenIds}
    </>
  );
};

export default withLogin(App);
