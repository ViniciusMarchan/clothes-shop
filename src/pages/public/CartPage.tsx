import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { useCartStore } from '../../store/cart.store'

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, itemCount } = useCartStore()

  if (items.length === 0) {
    return (
      <main className="bg-[#f8fafc] min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="text-6xl mb-6">🛒</div>
          <h1 className="font-heading text-2xl font-bold text-slate-900 mb-3">
            Seu carrinho está vazio
          </h1>
          <p className="font-body text-slate-500 mb-8">
            Adicione produtos ao carrinho para continuar comprando.
          </p>
          <Link to="/produtos">
            <Button variant="primary" size="lg">
              Ver Produtos
            </Button>
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-[#f8fafc] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-heading text-3xl font-bold text-slate-900 mb-8">
          Carrinho ({itemCount()} {itemCount() === 1 ? 'item' : 'itens'})
        </h1>

        <div className="flex flex-col gap-4 mb-8">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center gap-4 rounded-card bg-white shadow-card p-4"
            >
              {/* Imagem */}
              <img
                src={item.image}
                alt={item.name}
                className="h-20 w-20 rounded-btn object-cover flex-shrink-0"
              />

              {/* Nome + preço */}
              <div className="flex-1 min-w-0">
                <Link
                  to={`/produtos/${item.slug}`}
                  className="font-body font-medium text-slate-900 hover:text-primary transition-colors line-clamp-2 text-sm"
                >
                  {item.name}
                </Link>
                <p className="font-heading font-bold text-primary mt-1">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  }).format(item.price)}
                </p>
              </div>

              {/* Controles de quantidade */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() =>
                    updateQuantity(item.productId, item.quantity - 1)
                  }
                  className="h-8 w-8 rounded-btn border border-slate-300 flex items-center justify-center font-heading font-bold hover:bg-slate-100 transition-colors"
                  aria-label="Diminuir quantidade"
                >
                  -
                </button>
                <span className="font-body w-6 text-center text-slate-900">
                  {item.quantity}
                </span>
                <button
                  onClick={() =>
                    updateQuantity(item.productId, item.quantity + 1)
                  }
                  className="h-8 w-8 rounded-btn border border-slate-300 flex items-center justify-center font-heading font-bold hover:bg-slate-100 transition-colors"
                  aria-label="Aumentar quantidade"
                >
                  +
                </button>
              </div>

              {/* Subtotal do item */}
              <p className="font-heading font-bold text-slate-900 w-20 text-right flex-shrink-0 text-sm hidden sm:block">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                }).format(item.price * item.quantity)}
              </p>

              {/* Remover */}
              <button
                onClick={() => removeItem(item.productId)}
                className="text-danger hover:text-danger/80 transition-colors flex-shrink-0"
                aria-label={`Remover ${item.name}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* Total e CTA */}
        <div className="rounded-card bg-white shadow-card p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="font-body text-sm text-slate-500">Total</p>
            <p className="font-heading text-2xl font-bold text-primary">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              }).format(total())}
            </p>
          </div>
          <Link to="/checkout" className="w-full sm:w-auto">
            <Button variant="cta" size="lg" className="w-full">
              Finalizar Compra
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
