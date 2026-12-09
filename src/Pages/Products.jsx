import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
	Breadcrumb,
	Col,
	Container,
	Row,
	Card,
	Button,
	Accordion,
	Form,
	ButtonGroup,
	Spinner,
	Offcanvas,
} from 'react-bootstrap';
import {
	Grid3x3GapFill,
	ListUl,
	Filter,
	SearchHeart,
} from 'react-bootstrap-icons';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';
import RecommendedItems from '../Pages/Home/RecommendedItems';
import Product from '../Components/Product';
import Pagination from '../Components/Pagination';
import { ProductService } from '../Services/ProductsServices';
import { Link, useSearchParams } from 'react-router-dom';
import { api_config } from '../Config/API';

const Products = () => {
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingCategory, setIsLoadingCategory] = useState(false);
	const [meta, setMeta] = useState(null);
	const [sortBy, setSortBy] = useState('featured');
	const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
	useEffect(() => {
		const handleResize = () => setIsMobile(window.innerWidth < 992);
		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	}, []);
	const [viewMode, setViewMode] = useState(() => {
		return localStorage.getItem('productView') || 'list';
	});
	const handleViewChange = mode => {
		setViewMode(mode);
		localStorage.setItem('productView', mode);
	};
	const DEFAULT_PRICE_RANGE = [0, 100000];

	const [priceRange, setPriceRange] = useState(DEFAULT_PRICE_RANGE);
	const [appliedPriceRange, setAppliedPriceRange] =
		useState(DEFAULT_PRICE_RANGE);

	const [showMobileFilters, setShowMobileFilters] = useState(false);

	const handleInputChange = (index, e) => {
		const rawValue = e.target.value;

		// Ignore empty values while editing
		if (rawValue === '') return;

		const value = Number(rawValue);

		if (!Number.isFinite(value)) return;

		const newRange = [...priceRange];

		if (index === 0) {
			// Minimum price
			newRange[0] = Math.max(0, Math.min(value, priceRange[1]));
		} else {
			// Maximum price
			newRange[1] = Math.min(100000, Math.max(value, priceRange[0]));
		}

		setPriceRange(newRange);
	};
	/////////////
	const getToken = () => {
		const parsedData = JSON.parse(localStorage.getItem('userData'));
		return parsedData?.data?.token;
	};
	const token = getToken();
	const base_url = api_config.BASE_URL;
	const categoryPath = api_config.ENDPOINTS.CATEGORY;
	const [categories, setCategories] = useState([]);
	const [searchParams, setSearchParams] = useSearchParams();
	const selectedCategory = Number(searchParams.get('category')) || null;
	const setSelectedCategory = id => {
		const params = new URLSearchParams(searchParams);

		if (id) {
			params.set('category', id);
		} else {
			params.delete('category');
		}

		setSearchParams(params);
	};

	const callCategoryApi = async (page = 1, signal) => {
		setIsLoadingCategory(true);

		try {
			const response = await fetch(`${base_url}${categoryPath}?page=${page}`, {
				method: 'GET',
				headers: {
					Accept: 'application/json',
					Authorization: `Bearer ${token}`,
				},
				signal,
			});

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

	///// Call Products

	const [allProducts, setAllProducts] = useState([]);

	const latestRequest = useRef(0);

	const callProductApi = useCallback(
		(page = 1, range = appliedPriceRange) => {
			const requestId = ++latestRequest.current;

			setIsLoading(true);

			ProductService.getAllProducts({
				page,
				categoryId: selectedCategory,
				minPrice: range[0],
				maxPrice: range[1],
				token,
			})
				.then(data => {
					if (requestId !== latestRequest.current) return;

					if (Array.isArray(data.data)) {
						setAllProducts(data.data);
						setMeta(data.meta);
					}
				})
				.catch(err => {
					if (requestId === latestRequest.current) {
						console.error('Error fetching products:', err);
					}
				})
				.finally(() => {
					if (requestId === latestRequest.current) {
						setIsLoading(false);
					}
				});
		},
		[selectedCategory, token, appliedPriceRange],
	);

	useEffect(() => {
		callProductApi(1);
	}, [callProductApi]);

	const displayProducts = useMemo(() => {
		return allProducts.filter(product => {
			const price = Number(product.price);

			return price >= appliedPriceRange[0] && price <= appliedPriceRange[1];
		});
	}, [allProducts, appliedPriceRange]);

	const sortedProducts = useMemo(() => {
		if (sortBy === 'featured') {
			return displayProducts;
		}

		const products = [...displayProducts];

		switch (sortBy) {
			case 'price-low':
				return products.sort((a, b) => Number(a.price) - Number(b.price));

			case 'price-high':
				return products.sort((a, b) => Number(b.price) - Number(a.price));

			default:
				return products;
		}
	}, [displayProducts, sortBy]);

	const activeFiltersCount = [
		selectedCategory !== null,
		appliedPriceRange[0] !== DEFAULT_PRICE_RANGE[0] ||
			appliedPriceRange[1] !== DEFAULT_PRICE_RANGE[1],
	].filter(Boolean).length;

	const handleApplyFilters = () => {
		setAppliedPriceRange([...priceRange]);
		setShowMobileFilters(false);
	};

	const handleResetFilters = () => {
		setPriceRange([...DEFAULT_PRICE_RANGE]);
		setAppliedPriceRange([...DEFAULT_PRICE_RANGE]);
		setSelectedCategory(null);
		setShowMobileFilters(false);
	};
	return (
		<>
			{isMobile ? (
				<div className="bg-white">
					<Container>
						{/* Mobile Toolbar */}
						<Row className="bg-white border-top border-bottom mb-3 py-2 px-1 mx-0">
							<Col xs={12} className="px-0">
								<div className="d-flex align-items-center justify-content-between flex-nowrap gap-1">
									<div
										className="flex-grow-1 flex-shrink-1"
										style={{
											minWidth: '120px',
											maxWidth: '160px',
										}}
									>
										<Form className="d-flex justify-content-center align-items-center border border-1 rounded-2 text-dark bg-white">
											<Form.Select
												size="sm"
												value={sortBy}
												onChange={e => setSortBy(e.target.value)}
												className="border-0 shadow-none bg-transparent ps-2 pe-0 py-2"
												style={{ fontSize: '13px' }}
												aria-label="Sort products"
											>
												<option value="featured">Sort: Featured</option>
												<option value="price-low">Price: Low</option>
												<option value="price-high">Price: High</option>
											</Form.Select>
										</Form>
									</div>

									<div className="d-flex align-items-center flex-nowrap gap-1 flex-shrink-0">
										<Button
											variant="white"
											onClick={() => setShowMobileFilters(true)}
											className="d-flex justify-content-between align-items-center border rounded-2 px-2 text-dark flex-shrink-0"
											style={{
												height: '36px',
												minWidth: '85px',
												fontSize: '13px',
											}}
										>
											Filter ({activeFiltersCount})
											<Filter size={26} className="text-secondary ms-1" />
										</Button>

										<ButtonGroup
											size="sm"
											className="border rounded shadow-sm bg-white"
											style={{ height: '36px' }}
										>
											<Button
												variant={viewMode === 'grid' ? 'light' : 'white'}
												onClick={() => handleViewChange('grid')}
												className="border-end px-2 d-flex align-items-center"
												style={{
													backgroundColor:
														viewMode === 'grid' ? '#d3d6db' : '#FFFFFF',
												}}
											>
												<Grid3x3GapFill className="text-dark" size={15} />
											</Button>

											<Button
												variant={viewMode === 'list' ? 'light' : 'white'}
												onClick={() => handleViewChange('list')}
												className="px-2 d-flex align-items-center"
												style={{
													backgroundColor:
														viewMode === 'list' ? '#d3d6db' : '#FFFFFF',
												}}
											>
												<ListUl className="text-dark" size={15} />
											</Button>
										</ButtonGroup>
									</div>
								</div>
							</Col>
						</Row>

						<Offcanvas
							show={showMobileFilters}
							onHide={() => setShowMobileFilters(false)}
							placement="end"
							className="product-filter-offcanvas"
						>
							<Offcanvas.Header closeButton className="border-bottom">
								<Offcanvas.Title className="fw-bold">Filters</Offcanvas.Title>
							</Offcanvas.Header>

							<Offcanvas.Body className="d-flex flex-column">
								<Accordion defaultActiveKey={['0', '1']} alwaysOpen flush>
									{/* Category Filter */}
									<Accordion.Item eventKey="0">
										<Accordion.Header>Category</Accordion.Header>

										<Accordion.Body>
											{isLoadingCategory ? (
												<div className="text-center py-4">
													<Spinner
														animation="border"
														size="sm"
														variant="danger"
													/>
												</div>
											) : (
												<ul className="list-unstyled mb-0">
													{categories.map(cat => (
														<li key={cat.id}>
															<Button
																variant="link"
																onClick={() => setSelectedCategory(cat.id)}
																className={`nav-link py-2 ps-0 ${
																	selectedCategory === cat.id
																		? 'fw-semibold pink'
																		: 'text-secondary'
																}`}
															>
																{cat.name}
															</Button>
														</li>
													))}

													<li>
														<Button
															variant="link"
															className="nav-link pink py-2 ps-0 fw-medium"
															onClick={() => setSelectedCategory(null)}
														>
															See all
														</Button>
													</li>
												</ul>
											)}
										</Accordion.Body>
									</Accordion.Item>

									{/* Price Filter */}
									<Accordion.Item eventKey="1">
										<Accordion.Header>Price Range</Accordion.Header>

										<Accordion.Body>
											<Row className="px-2 mb-4">
												<Col xs={12}>
													<Slider
														range
														min={0}
														max={100000}
														value={priceRange}
														onChange={setPriceRange}
														trackStyle={[{ backgroundColor: '#F0345D' }]}
														handleStyle={[
															{
																borderColor: '#F0345D',
																backgroundColor: '#fff',
																boxShadow: 'none',
															},
															{
																borderColor: '#F0345D',
																backgroundColor: '#fff',
																boxShadow: 'none',
															},
														]}
													/>
												</Col>
											</Row>

											<Row className="g-2">
												<Col>
													<Form.Label className="small">Min</Form.Label>

													<Form.Control
														type="number"
														min={0}
														max={priceRange[1]}
														size="sm"
														value={priceRange[0]}
														onChange={e => {
															const value = Number(e.target.value);

															setPriceRange([
																Math.max(0, Math.min(value, priceRange[1])),
																priceRange[1],
															]);
														}}
													/>
												</Col>

												<Col>
													<Form.Label className="small">Max</Form.Label>

													<Form.Control
														type="number"
														min={priceRange[0]}
														max={100000}
														size="sm"
														value={priceRange[1]}
														onChange={e => {
															const value = Number(e.target.value);

															setPriceRange([
																priceRange[0],
																Math.max(
																	priceRange[0],
																	Math.min(value, 100000),
																),
															]);
														}}
													/>
												</Col>
											</Row>
										</Accordion.Body>
									</Accordion.Item>
								</Accordion>

								<div className="mt-auto pt-4 border-top">
									<div className="d-flex gap-2">
										<Button
											variant="outline-secondary"
											className="flex-grow-1"
											onClick={handleResetFilters}
										>
											Reset
										</Button>

										<Button
											variant="danger"
											className="flex-grow-1"
											onClick={handleApplyFilters}
										>
											Apply Filters
										</Button>
									</div>
								</div>
							</Offcanvas.Body>
						</Offcanvas>
					</Container>
				</div>
			) : (
				<div>
					<Container className="py-lg-4 py-0">
						<Row className="d-none d-lg-block">
							<Col lg={12}>
								<Breadcrumb>
									<Breadcrumb.Item linkAs={Link} linkProps={{ to: '/' }}>
										{' '}
										Home
									</Breadcrumb.Item>
									<Breadcrumb.Item active>
										{selectedCategory
											? categories.find(cat => cat.id === selectedCategory)
													?.name
											: 'All Categories'}
									</Breadcrumb.Item>
								</Breadcrumb>
							</Col>
						</Row>
						<Row>
							<Col lg={3}>
								<div
									className="sidebar-container"
									style={{ maxWidth: '250px' }}
								>
									<Accordion
										defaultActiveKey={['0', '1']}
										alwaysOpen
										className="border-top"
									>
										<Accordion.Item
											eventKey="0"
											className="border-0 border-bottom bg-light"
										>
											<Accordion.Header className="fw-semibold ">
												Category
											</Accordion.Header>
											<Accordion.Body className="p-0 pb-3">
												{isLoadingCategory ? (
													<div className="d-flex flex-column justify-content-center align-items-center gap-2 py-5">
														<Spinner
															animation="border"
															size="md"
															variant="danger"
														/>
														<p className="text-muted">Loading categories...</p>
													</div>
												) : (
													<ul className="list-unstyled mb-0">
														{categories.map(cat => (
															<li key={cat.id}>
																<Button
																	variant="link"
																	onClick={() => setSelectedCategory(cat.id)}
																	className={`nav-link py-1 ps-0 ${selectedCategory === cat.id ? 'fw-semibold pink' : 'text-secondary'}`}
																>
																	{cat.name}
																</Button>
															</li>
														))}
														<li>
															<Button
																variant="link"
																className="nav-link pink py-1 ps-0 fw-medium"
																onClick={() => setSelectedCategory(null)}
															>
																See all
															</Button>
														</li>
													</ul>
												)}
											</Accordion.Body>
										</Accordion.Item>
										<Accordion.Item
											eventKey="1"
											className="border-0 border-bottom bg-light"
										>
											<Accordion.Header className="fw-semibold">
												Price range
											</Accordion.Header>
											<Accordion.Body className="p-0 pb-3">
												<Form>
													<Row className="px-2 mb-3">
														<Col xs={12}>
															<Slider
																range
																min={0}
																max={100000}
																value={priceRange}
																onChange={setPriceRange}
																trackStyle={[{ backgroundColor: '#F0345D' }]}
																handleStyle={[
																	{
																		borderColor: '#F0345D',
																		backgroundColor: '#fff',
																		opacity: 1,
																		boxShadow: 'none',
																	},
																	{
																		borderColor: '#F0345D',
																		backgroundColor: '#fff',
																		opacity: 1,
																		boxShadow: 'none',
																	},
																]}
															/>
														</Col>
													</Row>
													<Row className="g-2 mb-3">
														<Col>
															<Form.Label
																className="small"
																style={{ color: '#1C1C1C' }}
															>
																Min
															</Form.Label>
															<Form.Control
																className="input-nonFocus"
																type="number"
																value={priceRange[0]}
																onChange={e => handleInputChange(0, e)}
																size="sm"
															/>
														</Col>
														<Col>
															<Form.Label
																className="small"
																style={{ color: '#1C1C1C' }}
															>
																Max
															</Form.Label>
															<Form.Control
																className="input-nonFocus"
																type="number"
																value={priceRange[1]}
																onChange={e => handleInputChange(1, e)}
																size="sm"
															/>
														</Col>
													</Row>
													<Button
														variant="light"
														className="btn btn-outline-danger w-100"
														style={{ border: '1px solid #ddd' }}
														onClick={handleApplyFilters}
													>
														Apply
													</Button>
												</Form>
											</Accordion.Body>
										</Accordion.Item>
									</Accordion>
								</div>
							</Col>
							<Col lg={9}>
								<Card className="mb-3 p-3 border shadow-sm d-flex flex-row align-items-center justify-content-between flex-wrap gap-3">
									<div>
										Showing <strong>{displayProducts.length} </strong>
										products on this page
										<span className="text-muted ms-2">
											({meta?.total || 0} total results)
										</span>
									</div>
									<div className="d-flex align-items-center gap-3 flex-wrap">
										<Form.Select
											size="sm"
											value={sortBy}
											onChange={e => setSortBy(e.target.value)}
											className="shadow-none w-auto border text-dark"
											style={{ minWidth: '120px' }}
										>
											<option value="featured">Featured</option>
											<option value="price-low">Price: Low to High</option>
											<option value="price-high">Price: High to Low</option>
										</Form.Select>
										<ButtonGroup size="sm" className="border rounded">
											<Button
												variant={viewMode === 'grid' ? 'light' : 'white'}
												onClick={() => handleViewChange('grid')}
												className="border-end px-2"
												style={{
													backgroundColor:
														viewMode === 'grid' ? '#d3d6db' : '#FFFFFF',
												}}
											>
												<Grid3x3GapFill className="text-dark" size={15} />
											</Button>
											<Button
												variant={viewMode === 'list' ? 'light' : 'white'}
												onClick={() => handleViewChange('list')}
												className="px-2"
												style={{
													backgroundColor:
														viewMode === 'list' ? '#d3d6db' : '#FFFFFF',
												}}
											>
												<ListUl className="text-dark" size={15} />
											</Button>
										</ButtonGroup>
									</div>
								</Card>
								<Row>
									{isLoading ? (
										<div className="d-flex flex-column justify-content-center align-items-center gap-2 py-5">
											<Spinner animation="border" size="md" variant="danger" />
											<p className="text-muted">Loading Products...</p>
										</div>
									) : (
										<>
											{displayProducts.length > 0 ? (
												<Product viewMode={viewMode} data={sortedProducts} />
											) : (
												<Col xs={12} className="text-center py-5 my-5 fade-in">
													<div className="empty-state-container">
														<div className="mb-4">
															<SearchHeart
																style={{ fontSize: '4rem', opacity: 0.5 }}
															/>
														</div>
														<h3 className="fw-bold text-dark">
															We couldn't find what you were looking for!
														</h3>
														<p
															className="text-secondary mx-auto"
															style={{ maxWidth: '400px' }}
														>
															Try changing the price range or choosing another
															category; you're sure to find something that suits
															you in another place in our store.
														</p>
														<Button
															variant="outline-danger"
															className="mt-3 px-4 py-2 rounded-pill"
															onClick={handleResetFilters}
														>
															Reset filters
														</Button>
													</div>
												</Col>
											)}
										</>
									)}
								</Row>
								<div>
									<Pagination
										meta={meta}
										onPageChange={page => callProductApi(page)}
										showingCount={displayProducts.length}
									/>
								</div>
							</Col>
						</Row>
					</Container>
				</div>
			)}
			<Container className="pb-lg-4 py-0">
				{isMobile && (
					<>
						{isLoading ? (
							<div className="text-center py-5">
								<Spinner animation="border" size="md" variant="danger" />
								<p className="mt-3 text-muted">Loading products...</p>
							</div>
						) : sortedProducts.length > 0 ? (
							<Row className="g-3 mb-4">
								<Product viewMode={viewMode} data={sortedProducts} />
							</Row>
						) : (
							<div className="text-center py-5">
								<h5>No products found</h5>
								<p className="text-muted">
									Try changing your filters or resetting them.
								</p>
								<Button
									variant="outline-danger"
									className="mt-3 px-4 py-2 rounded-pill"
									onClick={handleResetFilters}
								>
									Reset Filters
								</Button>
							</div>
						)}

						{!isLoading && sortedProducts.length > 0 && (
							<Pagination
								meta={meta}
								onPageChange={page => callProductApi(page)}
								showingCount={displayProducts.length}
							/>
						)}
					</>
				)}

				<Row>
					<Col xs={12}>
						<RecommendedItems title="You may also like" />
					</Col>
				</Row>
			</Container>
		</>
	);
};

export default Products;
