import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';

import { AuthGuard, AuthLayout, ErrorBoundary, StoreLayout } from '@layouts';

import { appBlockRoutes, bareBlockRoutes, BlockErrorElement } from '../blocks';
import HomePage from '@pages/home/HomePage';

import { FULL_ROUTES_PATH } from './routes';
import { NotFound } from './RoutePlaceholders';

const LoginPage = lazy(() => import('@pages/auth/LoginPage'));

const CategoryPage = lazy(() => import('@pages/category/CategoryPage'));
const ProductPage = lazy(() => import('@pages/product/ProductPage'));
const CheckoutPage = lazy(() => import('@pages/checkout/CheckoutPage'));
const ShopPage = lazy(() => import('@pages/shop/ShopPage'));
const ComparePage = lazy(() => import('@pages/shop/ComparePage'));
const SavedPage = lazy(() => import('@pages/shop/SavedPage'));
const FinderPage = lazy(() => import('@pages/finder/FinderPage'));
const SystemPage = lazy(() => import('@pages/system/SystemPage'));
const ListenPage = lazy(() => import('@pages/listen/ListenPage'));
const TrackPage = lazy(() => import('@pages/orders/TrackPage'));
const OrderPage = lazy(() => import('@pages/orders/OrderPage'));
const AccountPage = lazy(() => import('@pages/account/AccountPage'));
const OfficePage = lazy(() => import('@pages/office/OfficePage'));
const OrdersPage = lazy(() => import('@pages/orders/OrdersPage'));
const ResetPasswordPage = lazy(() => import('@pages/auth/ResetPasswordPage'));
const SignUpPage = lazy(() => import('@pages/auth/SignUpPage'));
const ForgotPasswordPage = lazy(() => import('@pages/auth/ForgotPasswordPage'));

// A block's error page (kit:add system-pages) replaces the kit's when one is added; it loads only when a route fails.
const RouteError = BlockErrorElement ?? ErrorBoundary;

export const router = createBrowserRouter([
  // The shop. The layout waits for each page, so the header and footer stay put between them.
  {
    element: <StoreLayout />,
    errorElement: (
      <Suspense>
        <RouteError />
      </Suspense>
    ),
    children: [
      { path: FULL_ROUTES_PATH.HOME.INDEX, element: <HomePage /> },
      { path: `${FULL_ROUTES_PATH.STORE.CATEGORY}/:category`, element: <CategoryPage /> },
      { path: `${FULL_ROUTES_PATH.STORE.PRODUCT}/:slug`, element: <ProductPage /> },
      { path: FULL_ROUTES_PATH.STORE.CHECKOUT, element: <CheckoutPage /> },
      { path: FULL_ROUTES_PATH.STORE.SHOP, element: <ShopPage /> },
      { path: FULL_ROUTES_PATH.STORE.COMPARE, element: <ComparePage /> },
      { path: FULL_ROUTES_PATH.STORE.SAVED, element: <SavedPage /> },
      { path: FULL_ROUTES_PATH.STORE.FINDER, element: <FinderPage /> },
      { path: FULL_ROUTES_PATH.STORE.SYSTEM, element: <SystemPage /> },
      { path: FULL_ROUTES_PATH.STORE.LISTEN, element: <ListenPage /> },
      { path: FULL_ROUTES_PATH.STORE.TRACK, element: <TrackPage /> },
      // Open to everyone: a visitor gets a practice copy of the shop to run, staff the real one.
      { path: FULL_ROUTES_PATH.STORE.OFFICE, element: <OfficePage /> },
      // What a buyer keeps here, once signed in.
      {
        element: <AuthGuard />,
        children: [
          { path: FULL_ROUTES_PATH.STORE.ORDERS, element: <OrdersPage /> },
          { path: `${FULL_ROUTES_PATH.STORE.ORDERS}/:number`, element: <OrderPage /> },
          { path: FULL_ROUTES_PATH.STORE.ACCOUNT, element: <AccountPage /> },
          ...appBlockRoutes,
        ],
      },
    ],
  },

  // Outside the sign-in layout, which would send the session in the email's link straight on to the app.
  {
    path: FULL_ROUTES_PATH.AUTH.RESET_PASSWORD,
    element: (
      <Suspense>
        <ResetPasswordPage />
      </Suspense>
    ),
  },

  // Sign in and password reset; a signed-in visitor is sent on to ?next= or the dashboard
  {
    path: FULL_ROUTES_PATH.AUTH.INDEX,
    element: <AuthLayout />,
    errorElement: (
      <Suspense>
        <RouteError />
      </Suspense>
    ),
    children: [
      {
        path: FULL_ROUTES_PATH.AUTH.LOGIN,
        element: (
          <Suspense>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: FULL_ROUTES_PATH.AUTH.SIGN_UP,
        element: (
          <Suspense>
            <SignUpPage />
          </Suspense>
        ),
      },
      {
        path: FULL_ROUTES_PATH.AUTH.FORGOT_PASSWORD,
        element: (
          <Suspense>
            <ForgotPasswordPage />
          </Suspense>
        ),
      },
    ],
  },

  // Blocks' pages without the app shell; a block's 404 comes before the one below, so it wins. The pathless parent
  // gives them the error page (e.g. when their chunk fails to load).
  {
    errorElement: (
      <Suspense>
        <RouteError />
      </Suspense>
    ),
    children: bareBlockRoutes,
  },

  // Catch-all 404
  {
    path: '*',
    element: <NotFound />,
  },
]);
