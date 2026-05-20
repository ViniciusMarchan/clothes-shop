import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { useCartStore } from '../../store/cart.store'
import type { Product } from '../../types/product.types'

const MOCK_PRODUCTS: Record<string, Product> = {
  'tenis-esportivo-ultra-confort-pro': {
    id: '1',
    name: 'Tênis Esportivo Ultra Confort Pro',
    slug: 'tenis-esportivo-ultra-confort-pro',
    description:
      'Tênis desenvolvido para alta performance. Solado com amortecimento tecnológico, cabedal respirável e design moderno. Ideal para corridas e atividades físicas intensas.',
    price: 189.9,
    comparePrice: 249.9,
    images: [
      'https://placehold.co/600x600?text=Tenis+Principal',
      'https://placehold.co/600x600?text=Lateral',
      'https://placehold.co/600x600?text=Solado',
    ],
    category: 'Calçados',
    stock: 10,
    isDropshipping: false,
    isActive: true,
    createdAt: '',
    updatedAt: '',
  },
  'mochila-executiva-notebook': {
    id: '2',
    name: 'Mochila Executiva com Compartimento para Notebook',
    slug: 'mochila-executiva-notebook',
    description:
      'Mochila resistente com compartimento acolchoado para notebooks até 15,6". Múltiplos bolsos organizadores, alças ergonômicas e material impermeável.',
    price: 129.9,
    comparePrice: null,
    images: ['https://placehold.co/600x600?text=Mochila'],
    category: 'Bolsas',
    stock: null,
    isDropshipping: true,
    isActive: true,
    createdAt: '',
    updatedAt: '',
  },
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const addItem = useCartStore((s) => s.addItem)
  const [selectedImage, setSelectedImage] = useState(0)
  const [added, setAdded] = useState(false)

  const product = slug ? MOCK_PRODUCTS[slug] : null

  if (!product) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-slate-900 mb-4">
          Produto não encontrado
        </h1>
        <Link to="/produtos">
          <Button variant="primary">Ver produtos</Button>
        </Link>
      </main>
    )
  }

  const discountPercent =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round((1 - product.price / product.comparePrice) * 100)
      : null

  function handleAddToCart() {
    addItem({
      productId: product!.id,
      name: product!.name,
      slug: product!.slug,
      image: product!.images[0] ?? '',
      price: product!.price,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <main className="bg-[#f8fafc] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm font-body text-slate-500">
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link to="/produtos" className="hover:text-primary transition-colors">
            Produtos
          </Link>
          <span>/</span>
          <span className="text-slate-900 line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Imagens */}
          <div className="flex flex-col gap-3">
            <div className="aspect-square rounded-card overflow-hidden bg-white shadow-card">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-16 h-16 rounded-btn overflow-hidden border-2 transition-colors ${
                      selectedImage === idx ? 'border-primary' : 'border-transparent'
                    }`}
                    aria-label={`Ver imagem ${idx + 1}`}
                  >
                    <img
                      src={img}
                      alt={`Imagem ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Detalhes */}
          <div className="flex flex-col gap-5">
            <div>
              {product.category && (
                <Badge variant="info" className="mb-2">
                  {product.category}
                </Badge>
              )}
              <h1 className="font-heading text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
                {product.name}
              </h1>
            </div>

            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="font-heading text-3xl font-bold text-primary">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                }).format(product.price)}
              </span>
              {product.comparePrice && (
                <span className="font-body text-lg text-slate-400 line-through">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  }).format(product.comparePrice)}
                </span>
              )}
              {discountPercent && (
                <Badge variant="danger">-{discountPercent}%</Badge>
              )}
            </div>

            {product.stock !== null && product.stock > 0 && (
              <p className="font-body text-sm text-success font-medium">
                Em estoque ({product.stock} disponíveis)
              </p>
            )}

            <Button
              variant="cta"
              size="lg"
              className="w-full md:w-auto"
              onClick={handleAddToCart}
              disabled={!product.isDropshipping && product.stock === 0}
            >
              {added
                ? 'Adicionado!'
                : !product.isDropshipping && product.stock === 0
                  ? 'Esgotado'
                  : 'Adicionar ao Carrinho'}
            </Button>

            {product.description && (
              <div className="border-t border-slate-200 pt-5">
                <h2 className="font-heading font-semibold text-slate-900 mb-2">
                  Descrição
                </h2>
                <p className="font-body text-slate-600 leading-relaxed text-sm">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
