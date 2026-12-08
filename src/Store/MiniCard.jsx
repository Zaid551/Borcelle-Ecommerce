import React from 'react'
import './MiniCard.css'

export const MiniCard = ({product}) => {
  return (
    <div className="recommend-card-wrapper h-100">
      <div className="custom-animated-card">
        <div className="card-inner-content mini-card-body">

          <div className="mini-card-image">
            <img
              src={product.image || product.img}
              alt={product.description}
              loading="lazy"
            />
          </div>

          <div className="d-flex flex-column flex-grow-1">
            <h6 className="fw-bold text-dark mini-card-price">${product.price}</h6>
            <p className="text-muted mini-card-desc">
              {product.description}
            </p>
          </div>

        </div>
      </div>
    </div>
  )
}