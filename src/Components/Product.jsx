import { Col, Card, Button } from 'react-bootstrap';
import {
	Cart,
	Heart,
	StarFill,
	InfoCircle,
	HeartFill,
	Bag,
} from 'react-bootstrap-icons';
import { useCart } from '../Contexts/CartContext';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { WishlistContext } from '../Contexts/WishlistContext';

const Product = ({ viewMode, data }) => {
	const { toggleWishlist, isInWishlist } = useContext(WishlistContext);
	const navigate = useNavigate();
	const isGrid = viewMode === 'grid';

	const { addToCart } = useCart();
	return (
		<>
			{data?.map(product => (
				<Col
					key={product.id}
					xs={isGrid ? 6 : 12}
					sm={isGrid ? 6 : 12}
					md={isGrid ? 4 : 12}
					lg={isGrid ? 4 : 12}
					className="mb-4 fade-in"
				>
					<Card
						className={`h-100 empty-state-container ${isGrid ? 'modern-product-card' : 'border shadow-sm'}`}
					>
						{isGrid ? (
							<>
								<div className="modern-card-image-wrapper">
									<Card.Img
										src={product.image}
										className="modern-card-image"
										alt={product.name}
										loading="lazy"
									/>
								</div>
								<Card.Body className="modern-card-body">
									<div className="modern-card-price-row">
										<div className="d-flex align-items-baseline gap-1 flex-wrap">
											<h4 className="modern-price">
												${product.price.toLocaleString()}
											</h4>
											{product.oldPrice && (
												<span className="modern-old-price">
													${product.oldPrice.toLocaleString()}
												</span>
											)}
										</div>

										<Button
											onClick={() => toggleWishlist(product)}
											variant="link"
											className="modern-wishlist-btn"
											aria-label="Toggle wishlist"
										>
											{isInWishlist(product.id) ? <HeartFill /> : <Heart />}
										</Button>
									</div>

									<div className="modern-rating-row">
										<div className="modern-stars">
											{[...Array(5)].map((_, i) => (
												<StarFill
													key={i}
													className={i < 4 ? 'star-color' : 'star-nonColor'}
												/>
											))}
										</div>
										<span className="modern-rating-text">
											{product.rating || 7.5}
										</span>
									</div>

									<Card.Title className="modern-product-title">
										{product.name}
									</Card.Title>

									<div className="modern-card-actions">
										<Button
											onClick={() => addToCart(product)}
											className="modern-add-btn"
										>
											<Bag />
											Add
										</Button>
										<Button
											onClick={() => navigate(`/products/${product.id}`)}
											variant="outline-secondary"
											className="modern-view-btn"
											aria-label="View details"
										>
											<InfoCircle />
										</Button>
									</div>
								</Card.Body>
							</>
						) : (
							<div className="row g-0 align-items-center flex-nowrap">
								<div className="col-4 col-md-3 p-2 p-md-3 text-center">
									<Card.Img
										src={product.image}
										className="product-img prod-img-list"
									/>
								</div>
								<div className="col-8 col-md-9">
									<Card.Body className="position-relative p-2">
										<Button
											onClick={() => toggleWishlist(product)}
											variant="outline-primary"
											className="position-absolute top-0 end-0 mt-1 me-1 p-1 px-2 border-0 bg-white"
										>
											{isInWishlist(product.id) ? (
												<HeartFill size={18} className="pink wish-btn" />
											) : (
												<Heart size={18} className="pink wish-btn" />
											)}
										</Button>

										<Card.Title className="prod-title fw-medium mb-2 mt-1 pe-4">
											{product.name}
										</Card.Title>

										<div className="d-flex align-items-baseline gap-2 mb-2">
											<h4 className="prod-price fw-semibold mb-0">
												${product.price.toLocaleString()}
											</h4>
											{product.oldPrice && (
												<span className="gray text-decoration-line-through small">
													${product.oldPrice}
												</span>
											)}
										</div>

										<div className="prod-meta d-flex align-items-center mb-2 flex-wrap">
											<div className="me-2 d-flex align-items-center">
												{[...Array(5)].map((_, i) => (
													<StarFill
														key={i}
														className={i < 4 ? 'star-color' : 'star-nonColor'}
													/>
												))}
												<span className="ms-1 star-color">
													{product.rating || 7.5}
												</span>
											</div>
											<span className="gray mx-1">•</span>
											<span className="gray">
												{product.orders || 154} orders
											</span>
											<span className="gray mx-1 d-none d-sm-inline">•</span>
											<span className="text-success d-none d-sm-inline">
												Free Shipping
											</span>
										</div>

										<Card.Text className="gray-600 small mb-3 d-none d-lg-block">
											{product.description}
										</Card.Text>

										<div className="prod-actions d-flex justify-content-between gap-2">
											<Button
												onClick={() => navigate(`/products/${product.id}`)}
												variant="link"
												className="prod-link text-decoration-none pink-color mt-2 p-0 save-for-later-btn"
											>
												<InfoCircle className="me-1" />
												<span className="d-none d-sm-inline">View details</span>
												<span className="d-sm-none">Details</span>
											</Button>

											<Button
												onClick={() => addToCart(product)}
												variant="link"
												className="prod-link text-decoration-none pink-color mt-2 p-0 save-for-later-btn me-lg-5"
											>
												<Cart className="me-1" />
												<span className="d-none d-sm-inline">Add to Cart</span>
												<span className="d-sm-none">Add</span>
											</Button>
										</div>
									</Card.Body>
								</div>
							</div>
						)}
					</Card>
				</Col>
			))}
		</>
	);
};

export default Product;
