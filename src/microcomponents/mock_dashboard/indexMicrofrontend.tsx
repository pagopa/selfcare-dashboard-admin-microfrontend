import { CssBaseline, ThemeProvider } from '@mui/material';
import { theme } from '@pagopa/mui-italia';
import '@pagopa/selfcare-common-frontend/index.css';
import { CONFIG } from '@pagopa/selfcare-common-frontend/lib/config/env';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { Navigate, Route, Routes } from 'react-router';
import '../../locale';
import AdminPage from '../../pages/adminPage/AdminPage';
import OnboardingsPage from '../../pages/onboardingsPage/OnboardingsPage';
import { store } from '../../redux/store';
import { MOCK_USER } from '../../utils/constants';
import { ENV } from '../../utils/env';
import HistoryRouter from '../../utils/HistoryRouter';
import { history } from '../../utils/history';
import App from './App';
import './index.css';

const onSuccessEncoded = encodeURIComponent(location.pathname + location.search);

// eslint-disable-next-line functional/immutable-data
CONFIG.MOCKS.MOCK_USER = MOCK_USER;
// eslint-disable-next-line functional/immutable-data
const backstageOrLogin = ENV.URL_FE.BACKSTAGE || ENV.URL_FE.LOGIN_GOOGLE || ENV.URL_FE.LOGIN;
const loginSeparator = backstageOrLogin.includes('?') ? '&' : '?';
// eslint-disable-next-line functional/immutable-data
CONFIG.URL_FE.LOGIN = `${backstageOrLogin}${loginSeparator}onSuccess=${onSuccessEncoded}`;
// eslint-disable-next-line functional/immutable-data
CONFIG.URL_FE.LOGOUT = ENV.URL_FE.LOGOUT;
// eslint-disable-next-line functional/immutable-data
CONFIG.URL_FE.ASSISTANCE = ENV.URL_FE.ASSISTANCE;

// eslint-disable-next-line functional/immutable-data
CONFIG.FOOTER.LINK.PRIVACYPOLICY = `${CONFIG.FOOTER.LINK.PRIVACYPOLICY}?origin=backstage`;
// eslint-disable-next-line functional/immutable-data
CONFIG.FOOTER.LINK.TERMSANDCONDITIONS = `${CONFIG.FOOTER.LINK.TERMSANDCONDITIONS}?origin=backstage`;

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <HistoryRouter history={history}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Routes>
            <Route path={ENV.ROUTES.ADMIN_SEARCH} element={<AdminPage />} />
            <Route path={ENV.ROUTES.ADMIN_ONBOARDINGS} element={<OnboardingsPage />} />
            <Route
              path={`${ENV.ROUTES.ADMIN_REQUEST_DETAIL}/*`}
              element={<App AppRouting={(window as any).AppRouting} store={store} />}
            />
            <Route
              path="*"
              element={<Navigate to={ENV.ROUTES.ADMIN_SEARCH} replace />}
            />
          </Routes>
        </ThemeProvider>
      </HistoryRouter>
    </Provider>
  </React.StrictMode>
);
