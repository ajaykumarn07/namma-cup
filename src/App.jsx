import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { ShopProvider, useShop } from "./lib/store";
import { Layout } from "./components/Layout";
import { Modal, EmptyState } from "./components/UI";
import { MenuPage, StoryPage } from "./pages/Menu";
import { ProductPage } from "./pages/Product";
import { CartPage, CheckoutPage, OrdersPage, OrderPage } from "./pages/Orders";
import { AuthPage, AccountPage } from "./pages/Account";
import { AdminPage } from "./pages/Admin";
import { Coffee } from "lucide-react";
function Protected({ children, admin = false }) {
  const { user, ready } = useShop();
  const location = useLocation();
  if (!ready)
    return (
      <div className="loading-state" role="status">
        Opening the café…
      </div>
    );
  if (!user)
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
function AppRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const background = location.state?.background;
  const close = () => navigate(-1);
  return (
    <Layout>
      <Routes location={background || location}>
        <Route path="/" element={<MenuPage />} />
        <Route path="/welcome" element={<Navigate to="/" replace />} />
        <Route path="/story" element={<StoryPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route
          path="/checkout"
          element={
            <Protected>
              <CheckoutPage />
            </Protected>
          }
        />
        <Route
          path="/orders"
          element={
            <Protected>
              <OrdersPage />
            </Protected>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <Protected>
              <OrderPage />
            </Protected>
          }
        />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route
          path="/account"
          element={
            <Protected>
              <AccountPage />
            </Protected>
          }
        />
        <Route
          path="/admin"
          element={
            <Protected admin>
              <AdminPage />
            </Protected>
          }
        />
        <Route
          path="*"
          element={
            <EmptyState
              icon={Coffee}
              title="A little off the menu."
              text="We couldn’t find that page. Let’s get you back to the good stuff."
            />
          }
        />
      </Routes>
      {background && (
        <Routes>
          <Route
            path="/product/:id"
            element={
              <Modal label="Customize your order" onClose={close} wide>
                <ProductPage onClose={close} />
              </Modal>
            }
          />
        </Routes>
      )}
    </Layout>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <ShopProvider>
        <AppRoutes />
      </ShopProvider>
    </BrowserRouter>
  );
}
