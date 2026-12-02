import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { LandingPage } from '../pages/public/LandingPage';
import { Login } from '../pages/auth/Login';

const lazyPage = (importer, exportName) =>
  lazy(() => importer().then((m) => ({ default: m[exportName] })));

// Pages
const Dashboard = lazyPage(() => import('../pages/Dashboard'), 'Dashboard');
const CustomerDashboard = lazyPage(() => import('../components/dashboard/CustomerDashboard'), 'CustomerDashboard');

// Products
const Products = lazyPage(() => import('../pages/products/Products'), 'Products');
const AddProduct = lazyPage(() => import('../pages/products/AddProduct'), 'AddProduct');
const BulkUploadProducts = lazyPage(
  () => import('../pages/products/BulkUploadProducts'),
  'BulkUploadProducts'
);
const EditProduct = lazyPage(() => import('../pages/products/EditProduct'), 'EditProduct');
const ProductDetails = lazyPage(() => import('../pages/products/ProductDetails'), 'ProductDetails');
const OfferProducts = lazyPage(() => import('../pages/products/OfferProducts'), 'OfferProducts');

// Categories & Brands
const Categories = lazyPage(() => import('../pages/categories/Categories'), 'Categories');
const CategoryDetails = lazyPage(() => import('../pages/categories/CategoryDetails'), 'CategoryDetails');
const Collections = lazyPage(() => import('../pages/categories/Collections'), 'Collections');
const Brands = lazyPage(() => import('../pages/categories/Brands'), 'Brands');
const Reviews = lazyPage(() => import('../pages/categories/Reviews'), 'Reviews');

// Orders
const Orders = lazyPage(() => import('../pages/orders/Orders'), 'Orders');
const OrderDetails = lazyPage(() => import('../pages/orders/OrderDetails'), 'OrderDetails');
const Returns = lazyPage(() => import('../pages/orders/Returns'), 'Returns');
const Cancellations = lazyPage(() => import('../pages/orders/Cancellations'), 'Cancellations');

// Customers
const Customers = lazyPage(() => import('../pages/customers/Customers'), 'Customers');
const CustomerDetails = lazyPage(() => import('../pages/customers/CustomerDetails'), 'CustomerDetails');
const CustomerSegments = lazyPage(() => import('../pages/customers/CustomerSegments'), 'CustomerSegments');

// Marketing
const Campaigns = lazyPage(() => import('../pages/marketing/Campaigns'), 'Campaigns');
const Coupons = lazyPage(() => import('../pages/marketing/Coupons'), 'Coupons');
const FlashSale = lazyPage(() => import('../pages/marketing/FlashSale'), 'FlashSale');
const Affiliates = lazyPage(() => import('../pages/marketing/Affiliates'), 'Affiliates');

// Analytics
const SalesAnalytics = lazyPage(() => import('../pages/analytics/SalesAnalytics'), 'SalesAnalytics');
const ProductAnalytics = lazyPage(() => import('../pages/analytics/ProductAnalytics'), 'ProductAnalytics');
const CustomerAnalytics = lazyPage(() => import('../pages/analytics/CustomerAnalytics'), 'CustomerAnalytics');
const Reports = lazyPage(() => import('../pages/analytics/Reports'), 'Reports');

// Settings
const StoreSettings = lazyPage(() => import('../pages/settings/StoreSettings'), 'StoreSettings');
const PaymentSettings = lazyPage(() => import('../pages/settings/PaymentSettings'), 'PaymentSettings');
const ShippingSettings = lazyPage(() => import('../pages/settings/ShippingSettings'), 'ShippingSettings');
const UsersRoles = lazyPage(() => import('../pages/settings/UsersRoles'), 'UsersRoles');

// Auth
const Register = lazyPage(() => import('../pages/auth/Register'), 'Register');
const ForgotPassword = lazyPage(() => import('../pages/auth/ForgotPassword'), 'ForgotPassword');
const ResetPassword = lazyPage(() => import('../pages/auth/ResetPassword'), 'ResetPassword');

const AuthLoadingScreen = () => (
  <div className="min-h-screen bg-[#FCF9F6] flex flex-col items-center justify-center gap-3">
    <div className="w-9 h-9 rounded-full border-2 border-brand-200 border-t-brand-600 animate-spin" />
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slateText-muted">
      Verifying Session
    </p>
  </div>
);

const UnauthorizedView = ({ homePath }) => (
  <div className="max-w-lg mx-auto my-12 commerce-card p-8 text-center space-y-4">
    <div className="w-12 h-12 rounded-2xl bg-roseDanger-50 text-roseDanger-600 flex items-center justify-center mx-auto">
      <ShieldAlert className="w-6 h-6" />
    </div>
    <h2 className="font-serif text-2xl font-semibold text-slateText-main">
      Access Restricted
    </h2>
    <p className="text-xs text-slateText-muted leading-relaxed">
      Your current role does not have permission to view this section. Please contact an administrator if you need access.
    </p>
    <Link
      to={homePath}
      className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-700 transition-colors"
    >
      Return to Authorized Area
    </Link>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, initializing } = useAuth();
  if (initializing) {
    return <AuthLoadingScreen />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const RoleRoute = ({ children, allowedRoles, permissionPath }) => {
  const { user, initializing, hasPermission } = useAuth();

  if (initializing) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const homePath = user.role === 'Customer' ? '/customer' : '/dashboard';

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <UnauthorizedView homePath={homePath} />;
  }

  if (permissionPath && !hasPermission(permissionPath)) {
    return <UnauthorizedView homePath={homePath} />;
  }

  return children;
};

export const AppRoutes = () => {
  return (
    <Suspense fallback={<AuthLoadingScreen />}>
      <Routes>
      {/* Public Landing Page */}
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/landing-page" element={<LandingPage />} />
      <Route path="/" element={<LandingPage />} />

      {/* Auth Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/signup" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Main Protected Application Layout */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="dashboard"
          element={
            <RoleRoute permissionPath="/dashboard">
              <Dashboard />
            </RoleRoute>
          }
        />
        <Route
          path="customer"
          element={
            <RoleRoute allowedRoles={['Customer']}>
              <CustomerDashboard />
            </RoleRoute>
          }
        />

        {/* Products */}
        <Route
          path="products"
          element={
            <RoleRoute permissionPath="/products">
              <Products />
            </RoleRoute>
          }
        />
        <Route
          path="offers/:category"
          element={
            <RoleRoute permissionPath="/products">
              <OfferProducts />
            </RoleRoute>
          }
        />
        <Route
          path="products/add"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/products">
              <AddProduct />
            </RoleRoute>
          }
        />
        <Route
          path="products/bulk-upload"
          element={
            <RoleRoute allowedRoles={['Admin']} permissionPath="/products">
              <BulkUploadProducts />
            </RoleRoute>
          }
        />
        <Route
          path="products/edit/:id"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/products">
              <EditProduct />
            </RoleRoute>
          }
        />
        <Route
          path="products/:id"
          element={
            <RoleRoute permissionPath="/products">
              <ProductDetails />
            </RoleRoute>
          }
        />

        {/* Categories & Brands */}
        <Route
          path="categories"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/categories">
              <Categories />
            </RoleRoute>
          }
        />
        <Route
          path="categories/:slug"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/categories">
              <CategoryDetails />
            </RoleRoute>
          }
        />
        <Route
          path="collections"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/collections">
              <Collections />
            </RoleRoute>
          }
        />
        <Route
          path="brands"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/brands">
              <Brands />
            </RoleRoute>
          }
        />
        <Route
          path="reviews"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/reviews">
              <Reviews />
            </RoleRoute>
          }
        />

        {/* Orders */}
        <Route
          path="orders"
          element={
            <RoleRoute permissionPath="/orders">
              <Orders />
            </RoleRoute>
          }
        />
        <Route
          path="orders/:id"
          element={
            <RoleRoute permissionPath="/orders">
              <OrderDetails />
            </RoleRoute>
          }
        />
        <Route
          path="returns"
          element={
            <RoleRoute permissionPath="/returns">
              <Returns />
            </RoleRoute>
          }
        />
        <Route
          path="cancellations"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager', 'Staff']} permissionPath="/cancellations">
              <Cancellations />
            </RoleRoute>
          }
        />

        {/* Customers */}
        <Route
          path="customers"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager', 'Staff']} permissionPath="/customers">
              <Customers />
            </RoleRoute>
          }
        />
        <Route
          path="customers/:id"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager', 'Staff']} permissionPath="/customers">
              <CustomerDetails />
            </RoleRoute>
          }
        />
        <Route
          path="customer-segments"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/customer-segments">
              <CustomerSegments />
            </RoleRoute>
          }
        />

        {/* Marketing */}
        <Route
          path="campaigns"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/campaigns">
              <Campaigns />
            </RoleRoute>
          }
        />
        <Route
          path="coupons"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/coupons">
              <Coupons />
            </RoleRoute>
          }
        />
        <Route
          path="flash-sale"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/flash-sale">
              <FlashSale />
            </RoleRoute>
          }
        />
        <Route
          path="affiliates"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/affiliates">
              <Affiliates />
            </RoleRoute>
          }
        />

        {/* Analytics */}
        <Route
          path="analytics/sales"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/analytics/sales">
              <SalesAnalytics />
            </RoleRoute>
          }
        />
        <Route
          path="analytics/products"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/analytics/products">
              <ProductAnalytics />
            </RoleRoute>
          }
        />
        <Route
          path="analytics/customers"
          element={
            <RoleRoute allowedRoles={['Admin', 'Manager']} permissionPath="/analytics/customers">
              <CustomerAnalytics />
            </RoleRoute>
          }
        />
        <Route
          path="reports"
          element={
            <RoleRoute allowedRoles={['Admin']} permissionPath="/reports">
              <Reports />
            </RoleRoute>
          }
        />

        {/* Settings */}
        <Route
          path="settings/store"
          element={
            <RoleRoute allowedRoles={['Admin']} permissionPath="/settings/store">
              <StoreSettings />
            </RoleRoute>
          }
        />
        <Route
          path="settings/payment"
          element={
            <RoleRoute allowedRoles={['Admin']} permissionPath="/settings/payment">
              <PaymentSettings />
            </RoleRoute>
          }
        />
        <Route
          path="settings/shipping"
          element={
            <RoleRoute allowedRoles={['Admin']} permissionPath="/settings/shipping">
              <ShippingSettings />
            </RoleRoute>
          }
        />
        <Route
          path="settings/users-roles"
          element={
            <RoleRoute allowedRoles={['Admin']} permissionPath="/settings/users-roles">
              <UsersRoles />
            </RoleRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
    </Suspense>
  );
};
