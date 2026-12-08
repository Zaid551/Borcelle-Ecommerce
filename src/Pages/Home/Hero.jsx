import React, { useContext, useEffect, useState } from 'react';
import { Container, Row, Col, Button, Spinner } from 'react-bootstrap';
import { PersonCircle } from 'react-bootstrap-icons';
import { AuthContext } from '../../Contexts/AuthContext';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectFade, FreeMode } from 'swiper/modules';
import { useNavigate } from 'react-router-dom';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import 'swiper/css/free-mode';

import originalBanner from '../../assets/Banner-board-800x420 2.png';
import { api_config } from '../../Config/API';

const { BASE_URL, ENDPOINTS } = api_config;

const DEFAULT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

const slides = [
	{
		id: 1,
		label: 'TRENDING NOW',
		title: 'Find Your Next Favorite',
		description: 'Discover products picked just for you.',
		button: 'Start Shopping',
		image: originalBanner,
		tone: 'hero-tone-brown',
	},
	{
		id: 2,
		label: 'LATEST COLLECTION',
		title: 'Upgrade Your Everyday',
		description: 'Explore the latest electronics and accessories.',
		button: 'Explore Products',
		image:
			'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1200&q=80',
		tone: 'hero-tone-pink',
	},
	{
		id: 3,
		label: 'SPECIAL OFFERS',
		title: 'Great Products, Better Choices',
		description: 'Find something you will love at Borcelle.',
		button: 'Discover More',
		image:
			'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
		tone: 'hero-tone-dark',
	},
];

const Hero = () => {
	const navigate = useNavigate();
	const { userInfo } = useContext(AuthContext);
	const [categories, setCategories] = useState([]);
	const [isLoadingCategory, setIsLoadingCategory] = useState(false);
	const user = userInfo?.data;
	const isLoggedIn = Boolean(user);

	// Get authentication token
	const getToken = () => {
		try {
			const parsedData = JSON.parse(localStorage.getItem('userData'));

			return parsedData?.data?.token;
		} catch {
			return null;
		}
	};

	// Navigation
	const goToProducts = () => {
		navigate('/products');
	};

	const goToCategory = id => {
		navigate(`/products?category=${id}`);
	};

	// Fetch categories
	const callCategoryApi = async (page = 1, signal) => {
		setIsLoadingCategory(true);

		try {
			const token = getToken();

			const response = await fetch(
				`${BASE_URL}${ENDPOINTS.CATEGORY}?page=${page}`,
				{
					method: 'GET',
					headers: {
						Accept: 'application/json',
						...(token && {
							Authorization: `Bearer ${token}`,
						}),
					},
					signal,
				},
			);

			if (!response.ok) {
				throw new Error('Unable to load categories.');
			}

			const data = await response.json();

			if (Array.isArray(data?.data)) {
				setCategories(
					data.data.filter(category => category?.name).slice(1, 10),
				);
			}
		} catch (err) {
			if (err.name !== 'AbortError') {
				console.error('Error fetching categories:', err);
			}
		} finally {
			if (!signal?.aborted) {
				setIsLoadingCategory(false);
			}
		}
	};

	useEffect(() => {
		const controller = new AbortController();

		callCategoryApi(1, controller.signal);

		return () => controller.abort();
	}, []);

	return (
		<section className="hero-section">
			{/* Main Hero */}
			<Container>
				<Row className="g-3">
					{/* Desktop Categories */}
					<Col lg={3} className="hero-col-fill d-none d-lg-block">
						<div className="hero-categories">
							<div className="hero-categories-head">
								<h5>Categories</h5>
							</div>

							{isLoadingCategory ? (
								<div className="d-flex flex-column justify-content-center align-items-center gap-2 py-5">
									<Spinner animation="border" size="md" variant="danger" />
									<p className="text-muted">Loading categories...</p>
								</div>
							) : (
								<>
									<ul className="hero-categories-list custom-scrollbar">
										{categories.map(category => (
											<li key={category.id}>
												<button onClick={() => goToCategory(category.id)}>
													{category.name}
												</button>
											</li>
										))}
									</ul>

									<button
										className="hero-categories-all"
										onClick={goToProducts}
									>
										See all →
									</button>
								</>
							)}
						</div>
					</Col>

					{/* Main Slider */}
					<Col lg={6} className="hero-col-fill">
						<Swiper
							modules={[Autoplay, Pagination, EffectFade]}
							effect="fade"
							fadeEffect={{ crossFade: false }}
							loop
							speed={800}
							autoplay={{
								delay: 4500,
								disableOnInteraction: false,
								pauseOnMouseEnter: true,
							}}
							pagination={{ clickable: true }}
							className="main-hero-slider"
						>
							{slides.map(slide => (
								<SwiperSlide key={slide.id}>
									<div
										className={`hero-slide ${slide.tone}`}
										style={{
											backgroundImage: `url("${slide.image}")`,
										}}
									>
										<div className="hero-slide-overlay">
											<div className="hero-slide-content">
												<span className="hero-slide-label">{slide.label}</span>

												<h1>{slide.title}</h1>

												<p>{slide.description}</p>

												<Button
													className="hero-slide-button"
													onClick={goToProducts}
												>
													{slide.button}
													<span aria-hidden="true"> →</span>
												</Button>
											</div>
										</div>
									</div>
								</SwiperSlide>
							))}
						</Swiper>
					</Col>

					{/* User + Promos */}
					<Col lg={3} className="d-none d-lg-flex flex-column">
						<div className="hero-sidebar">
							{/* User Card */}
							<div className="hero-user-card">
								{isLoggedIn ? (
									<>
										<img
											src={user.image || DEFAULT_AVATAR}
											alt="User profile"
											className="hero-user-avatar"
											onError={e => {
												e.currentTarget.onerror = null;
												e.currentTarget.src = DEFAULT_AVATAR;
											}}
										/>

										<h5>
											Hello, <span>{user.name || 'there'}!</span>
										</h5>

										<p>Welcome back to Borcelle.</p>

										<Button
											className="hero-btn-primary"
											onClick={() => navigate('/user/profile')}
										>
											My Account
										</Button>
									</>
								) : (
									<>
										<PersonCircle className="hero-guest-icon" />

										<h5>Welcome to Borcelle!</h5>

										<p>Join us and discover your favorites.</p>

										<div className="hero-auth-buttons">
											<Button
												className="hero-btn-primary"
												onClick={() => navigate('/user/signUp')}
											>
												Join now
											</Button>

											<Button
												className="hero-btn-outline"
												onClick={() => navigate('/user/login')}
											>
												Log in
											</Button>
										</div>
									</>
								)}
							</div>

							{/* Promo 1 */}
							<div className="hero-promo-card hero-promo-pink">
								<span>EXCLUSIVE DEAL</span>

								<h5>Discover great offers</h5>

								<p>Find products you will love.</p>

								<button onClick={goToProducts}>Explore now →</button>
							</div>

							{/* Promo 2 */}
							<div className="hero-promo-card hero-promo-dark">
								<span>SHOP WITH EASE</span>

								<h5>Your favorites, all in one place</h5>

								<p>Explore the Borcelle collection.</p>

								<button onClick={goToProducts}>Shop now →</button>
							</div>
						</div>
					</Col>
				</Row>
			</Container>
		</section>
	);
};

export default Hero;
