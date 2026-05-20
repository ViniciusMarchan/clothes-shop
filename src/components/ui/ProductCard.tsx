import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'
import { useCartStore } from '../../store/cart.store'
import type { Product } from '../../types/product.types'

interface ProductCardProps {
  product: Product
  className?: string
}

const STAR = '★'
const STAR_EMPTY = '☆'

function StarRating({ rating = 4 }: { rating?: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`Avaliação: ${rating} de 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`text-xs ${i < rating ? 'text-cta' : 'text-gray-300'}`}>
          {i < rating ? STAR : STAR_EMPTY}
        </span>
      ))}
    </div>
  )
}

export function ProductCard({ product, className }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem)
  const [added, setAdded] = useState(false)
  const [wishlist, setWishlist] = useState(false)

  const image = product.images[0] ?? 'https://placehold.co/400x500/f5f5f5/999?text=Produto'

  const discountPercent =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round((1 - product.price / product.comparePrice) * 100)
      : null

  const isNew = !discountPercent

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    if (!product.isDropshipping && product.stock === 0) return
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image,
      price: product.price,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div className={cn('group relative bg-white flex flex-col overflow-hidden', className)}>
      {/* Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {discountPercent && (
          <span className="bg-danger text-white text-[10px] font-heading font-bold px-2 py-0.5 tracking-wide">
            -{discountPercent}%
          </span>
        )}
        {isNew && product.isActive && (
          <span className="bg-[#111] text-white text-[10px] font-heading font-bold px-2 py-0.5 tracking-wide">
            NEW
          </span>
        )}
        {product.isDropshipping && (
          <span className="bg-primary text-white text-[10px] font-heading font-bold px-2 py-0.5 tracking-wide">
            DROP
          </span>
        )}
      </div>

      {/* Wishlist */}
      <button
        onClick={(e) => { e.preventDefault(); setWishlist(!wishlist) }}
        className="absolute top-2 right-2 z-10 w-8 h-8 bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-white"
        aria-label="Adicionar à lista de desejos"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill={wishlist ? '#ef4444' : 'none'} viewBox="0 0 24 24" stroke={wishlist ? '#ef4444' : '#666'} strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>

      {/* Imagem */}
      <Link
        to={`/produtos/${product.slug}`}
        className="block relative overflow-hidden bg-gray-50"
        tabIndex={-1}
      >
        <div className="aspect-[3/4] overflow-hidden">
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
            loading="lazy"
          />
        </div>

        {/* Overlay esgotado */}
        {!product.isDropshipping && product.stock === 0 && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="font-heading text-xs font-bold tracking-widest text-gray-500 border border-gray-400 px-3 py-1">
              ESGOTADO
            </span>
          </div>
        )}

        {/* Add to cart overlay (desktop hover) */}
        <div className="absolute bottom-0 left-0 right-0 bg-[#111] text-white text-xs font-heading font-semibold tracking-widest py-3 text-center translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden md:flex items-center justify-center gap-2 cursor-pointer"
          onClick={handleAddToCart}
        >
          {added ? (
            <><span className="text-success">✓</span> ADICIONADO</>
          ) : (
            <><svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg> ADICIONAR AO CARRINHO</>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <StarRating rating={4} />

        <Link to={`/produtos/${product.slug}`}>
          <p className="font-body text-sm text-gray-700 line-clamp-2 leading-snug hover:text-primary transition-colors">
            {product.name}
          </p>
        </Link>

        <div className="flex items-center gap-2 mt-auto pt-1">
          <span className="font-heading font-bold text-base text-[#111]">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
          </span>
          {product.comparePrice && (
            <span className="font-body text-xs text-gray-400 line-through">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.comparePrice)}
            </span>
          )}
        </div>

        {/* Botão mobile */}
        <button
          onClick={handleAddToCart}
          disabled={!product.isDropshipping && product.stock === 0}
          className="md:hidden mt-2 w-full py-2 bg-[#111] text-white text-xs font-heading font-semibold tracking-widest hover:bg-primary transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {added ? '✓ ADICIONADO' : 'ADICIONAR'}
        </button>
      </div>
    </div>
  )
}
