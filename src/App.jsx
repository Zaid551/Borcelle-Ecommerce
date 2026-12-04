import { lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import MainLayout from './Layout/MainLayout';
import AuthLayout from './Layout/AuthLayout';
import ProfileLayout from './Layout/ProfileLayout';
import { AuthProvider } from './Contexts/AuthContext';
import { CartProvider } from './Contexts/CartContext';
import { WishlistProvider } from './Contexts/WishlistContext';
import AdminLayout from './Layout/AdminLayout';
import { useContext } from 'react';
import { AuthContext } from './Contexts/AuthContext';

const Home = lazy(() => import('./Pages/Home/Home'));
const Login = lazy(() => import('./User/Login'));
const Products = lazy(() => import('./Pages/Products'));
const Verify = lazy(() => import('./User/Verify'));
const SignUp = lazy(() => import('./User/SignUp'));
const Profile = lazy(() => import('./User/Profile'));
const Terms = lazy(() => import('./Help/Terms'));
const Contact = lazy(() => import('./Help/Contact'));
const About = lazy(() => import('./Help/About'));
const Faq = lazy(() => import('./Help/Faq'));
const Privacy = lazy(() => import('./Help/Privacy'));
const MessagePage = lazy(() => import('./Components/MessagePage'));
const MyCart = lazy(() => import('./Pages/MyCart'));
const Checkout = lazy(() => import('./User/Checkout'));
const ProductDetails = lazy(() => import('./Pages/ProductDetails'));
const Wishlist = lazy(() => import('./Pages/Wishlist'));
const NotFound = lazy(() => import('./Pages/NotFound'));
const Blogs = lazy(() => import('./Pages/Blogs'));
const ManageProducts = lazy(() => import('./Pages/Admin/ManageProducts'));
const AdminHome = lazy(() => import('./Pages/Admin/AdminHome'));
const ManageCategories = lazy(() => import('./Pages/Admin/ManageCategories'));
const ManageOrders = lazy(() => import('./Pages/Admin/ManageOrders'));

const PageLoader = () => (
	<div className="d-flex justify-content-center align-items-center py-5">
		<Spinner animation="border" variant="danger" />
	</div>
);

const ProtectedRoute = ({ children }) => {
	const { userInfo } = useContext(AuthContext);
	if (!userInfo) {
		return <Navigate to="/user/login" replace />;
	}
	return children;
};

const AdminRoute = ({ children }) => {
	const { userInfo } = useContext(AuthContext);
	if (!userInfo) {
		return <Navigate to="/user/login" replace />;
	}
	// TODO: Add admin role check when backend specifies it
	// if (userInfo.data.role !== 'admin') {
	//   return <Navigate to="/" replace />;
	// }
	return children;
};
const App = () => {
	return (
		<AuthProvider>
			<CartProvider>
				<WishlistProvider>
					<Suspense fallback={<PageLoader />}>
						<Routes>
							<Route
								path="/"
								element={
									<MainLayout showBanner={false}>
										<Home />{' '}
									</MainLayout>
								}
							/>
							<Route
								path="/products"
								element={
									<MainLayout showBanner={false}>
										<Products />{' '}
									</MainLayout>
								}
							/>
							<Route
								path="/products/:id"
								element={
									<MainLayout showSubscribe={false}>
										<ProductDetails />{' '}
									</MainLayout>
								}
							/>
							<Route
								path="/blogs"
								element={
									<MainLayout showBanner={false}>
										<Blogs />{' '}
									</MainLayout>
								}
							/>
							<Route
								path="/myCart"
								element={
									<MainLayout
										showSecondaryNavbar={false}
										showSubscribe={false}
										showContent={false}
									>
										<MyCart />{' '}
									</MainLayout>
								}
							/>
							<Route
								path="/about"
								element={
									<ProfileLayout
										showSubscribe={false}
										showSecondaryNavbar={false}
										title="About Us Page"
									>
										<About />{' '}
									</ProfileLayout>
								}
							/>
							<Route
								path="/messageUs"
								element={
									<ProfileLayout
										showSecondaryNavbar={false}
										showSubscribe={false}
										title="Message Us Page"
									>
										<MessagePage></MessagePage>
									</ProfileLayout>
								}
							/>
							<Route
								path="/wishlist"
								element={
									<ProfileLayout
										showSecondaryNavbar={false}
										showSubscribe={false}
										title="Wishlist Page"
									>
										<Wishlist />{' '}
									</ProfileLayout>
								}
							/>

							<Route path="/help">
								<Route index element={<Navigate to="/" replace />} />
								<Route
									path="terms"
									element={
										<ProfileLayout
											showSubscribe={false}
											showSecondaryNavbar={false}
											title="Terms and Condition"
										>
											<Terms />{' '}
										</ProfileLayout>
									}
								/>
								<Route
									path="contact"
									element={
										<ProfileLayout
											showSubscribe={false}
											showSecondaryNavbar={false}
											title="Contact Us Page"
										>
											<Contact />{' '}
										</ProfileLayout>
									}
								/>
								<Route
									path="faq"
									element={
										<ProfileLayout
											showSubscribe={false}
											showSecondaryNavbar={false}
											title="FAQ Page"
										>
											<Faq />{' '}
										</ProfileLayout>
									}
								/>
								<Route
									path="privacy"
									element={
										<ProfileLayout
											showSubscribe={false}
											showSecondaryNavbar={false}
											title="Privacy Policy Page"
										>
											<Privacy />{' '}
										</ProfileLayout>
									}
								/>
							</Route>
							<Route path="/user">
								<Route index element={<Navigate to="/" replace />} />
								<Route
									path="profile"
									element={
										<ProfileLayout
											showSubscribe={false}
											showSecondaryNavbar={false}
											title="My Account"
										>
											<Profile />{' '}
										</ProfileLayout>
									}
								/>
								<Route
									path="login"
									element={
										<AuthLayout>
											<Login />
										</AuthLayout>
									}
								/>
								<Route
									path="signUp"
									element={
										<AuthLayout>
											<SignUp />
										</AuthLayout>
									}
								/>
								<Route
									path="verify"
									element={
										<AuthLayout>
											<Verify />
										</AuthLayout>
									}
								/>
								<Route
									path="checkout"
									element={
										<ProtectedRoute>
											<AuthLayout>
												<Checkout />
											</AuthLayout>
										</ProtectedRoute>
									}
								/>
							</Route>
							<Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
								<Route index element={<AdminHome />} />
								<Route path="products" element={<ManageProducts />} />
								<Route path="categories" element={<ManageCategories />} />
								<Route path="orders" element={<ManageOrders />} />
							</Route>
							<Route
								path="/*"
								element={
									<MainLayout
										showBanner={false}
										showSecondaryNavbar={false}
										showSubscribe={false}
									>
										<NotFound />
									</MainLayout>
								}
							/>
						</Routes>
					</Suspense>
				</WishlistProvider>
			</CartProvider>
		</AuthProvider>
	);
};

export default App;
