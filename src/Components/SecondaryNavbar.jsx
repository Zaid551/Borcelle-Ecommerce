import React, { useEffect, useState } from 'react';
import {
	Col,
	Container,
	Nav,
	NavDropdown,
	Row,
	Spinner,
} from 'react-bootstrap';

import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { SearchBar } from './SearchBar';
import SearchList from './SearchList';

import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/free-mode';

import { api_config } from '../Config/API';

const { BASE_URL, ENDPOINTS } = api_config;

const SecondaryNavbar = () => {
	const [isMobile, setIsMobile] = useState(window.innerWidth < 992);

	const [results, setResults] = useState([]);
	const [showResults, setShowResults] = useState(false);
	const [input, setInput] = useState('');

	const [categories, setCategories] = useState([]);

	const location = useLocation();
	const navigate = useNavigate();

	const isHomeOrProducts =
		location.pathname === '/' || location.pathname === '/products';

	const selectedCategory =
		Number(new URLSearchParams(location.search).get('category')) || null;

	// Responsive
	useEffect(() => {
		const handleResize = () => {
			setIsMobile(window.innerWidth < 992);
		};

		window.addEventListener('resize', handleResize);

		return () => window.removeEventListener('resize', handleResize);
	}, []);

	// Fetch Categories
	useEffect(() => {
		if (!isMobile || !isHomeOrProducts) return;

		const controller = new AbortController();

		const fetchCategories = async () => {
			try {
				let token = null;

				try {
					const userData = JSON.parse(localStorage.getItem('userData'));
					token = userData?.data?.token;
				} catch {
					token = null;
				}

				const response = await fetch(
					`${BASE_URL}${ENDPOINTS.CATEGORY}?page=1`,
					{
						method: 'GET',
						headers: {
							Accept: 'application/json',
							...(token && {
								Authorization: `Bearer ${token}`,
							}),
						},
						signal: controller.signal,
					},
				);

				if (!response.ok) {
					throw new Error('Unable to load categories.');
				}

				const result = await response.json();

				if (Array.isArray(result?.data)) {
					setCategories(
						result.data.filter(category => category?.name).slice(1, 10),
					);
				}
			} catch (error) {
				if (error.name !== 'AbortError') {
					console.error('Categories error:', error);
				}
			}
		};

		fetchCategories();

		return () => controller.abort();
	}, [isMobile, isHomeOrProducts]);

	// Category Navigation
	const goToCategory = id => {
		navigate(`/products?category=${id}`);
	};

	const goToAllProducts = () => {
		navigate('/products');
	};

	return (
		<>
			{isMobile ? (
				<div className="bg-white pb-1">
					{/* Search */}
					<Container>
						<Row>
							<Col xs={12}>
								<div className="search-bar-container">
									<SearchBar
										input={input}
										setInput={setInput}
										setResults={setResults}
										setShowResults={setShowResults}
										variant="secondary"
									/>

									{showResults && input.length > 0 && (
										<SearchList
											results={results}
											setShowResults={setShowResults}
										/>
									)}
								</div>
							</Col>
						</Row>
					</Container>

					{/* Mobile Categories */}
					{isHomeOrProducts && categories.length > 0 && (
						<Container fluid>
							<Row>
								<Col xs={12}>
									<div className="categories-container mt-3">
										<Swiper
											modules={[FreeMode]}
											freeMode={{
												enabled: true,
												sticky: false,
											}}
											slidesPerView="auto"
											spaceBetween={10}
											grabCursor={true}
											className="category-swiper mb-3 px-3"
										>
											{categories.map(category => (
												<SwiperSlide
													key={category.id}
													className="category-item"
												>
													<button
														className={`category-btn ${
															selectedCategory === category.id ? 'active' : ''
														}`}
														onClick={() => goToCategory(category.id)}
													>
														{category.name}
													</button>
												</SwiperSlide>
											))}

											<SwiperSlide className="category-item">
												<button
													className="category-btn category-btn--all"
													onClick={goToAllProducts}
												>
													See all →
												</button>
											</SwiperSlide>
										</Swiper>
									</div>
								</Col>
							</Row>
						</Container>
					)}
				</div>
			) : (
				<div className="border-top py-0">
					<Container>
						<Row>
							<Col lg={12}>
								<div className="d-flex justify-content-between align-items-center">
									<Nav className="nav-link d-flex justify-content-start align-items-center flex-grow-1 fw-medium pe-3 gap-2">
										<Nav.Link
											as={NavLink}
											className="nav-item secondary-nav flex-row fs-6"
											to="/products"
										>
											Products
										</Nav.Link>

										<Nav.Link
											as={NavLink}
											className="nav-item fs-6 secondary-nav"
											to="/about"
										>
											About Us
										</Nav.Link>

										<Nav.Link
											as={NavLink}
											className="nav-item fs-6 secondary-nav"
											to="/help/contact"
										>
											Contact Us
										</Nav.Link>

										<Nav.Link
											as={NavLink}
											className="nav-item fs-6 secondary-nav"
											to="/blogs"
										>
											Blogs
										</Nav.Link>

										<NavDropdown
											title="Help"
											id="basic-nav-dropdown"
											className="secondary-nav"
										>
											<NavDropdown.Item
												href="/help/faq"
												className="fs-6 secondary-nav"
											>
												FAQ
											</NavDropdown.Item>

											<NavDropdown.Item
												href="/help/privacy"
												className="fs-6 secondary-nav"
											>
												Privacy
											</NavDropdown.Item>

											<NavDropdown.Divider />

											<NavDropdown.Item
												href="/help/terms"
												className="fs-6 secondary-nav"
											>
												Terms
											</NavDropdown.Item>
										</NavDropdown>
									</Nav>
								</div>
							</Col>
						</Row>
					</Container>
				</div>
			)}
		</>
	);
};

export default SecondaryNavbar;
