import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Input } from '../../components/ui/Input'
import { ProductCard } from '../../components/ui/ProductCard'

import type { Product } from '../../types/product.types'

const ALL_PRODUCTS: Product[] = [
  { id: '1', name: 'Óculos de Sol Polarizado UV400 Premium', slug: 'oculos-sol-polarizado', description: 'Proteção UV400 com lentes polarizadas de alta qualidade.', price: 149.9, comparePrice: 219.9, images: ['https://placehold.co/400x520/1a1a1a/fff?text=Oculos'], category: 'Acessórios', stock: 8, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '2', name: 'Vestido Feminino Midi Elegant Collection', slug: 'vestido-feminino-midi', description: null, price: 189.9, comparePrice: null, images: ['https://placehold.co/400x520/2d1b69/fff?text=Vestido'], category: 'Moda', stock: null, isDropshipping: true, isActive: true, createdAt: '', updatedAt: '' },
  { id: '3', name: 'Bolsa Executiva Couro Sintético Blue', slug: 'bolsa-executiva-azul', description: null, price: 229.0, comparePrice: 320.0, images: ['https://placehold.co/400x520/1e3a5f/fff?text=Bolsa'], category: 'Acessórios', stock: 4, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '4', name: 'Tênis Esportivo Feminino Ultra Comfort', slug: 'tenis-feminino-ultra', description: null, price: 189.9, comparePrice: 269.9, images: ['https://placehold.co/400x520/111/fff?text=Tenis'], category: 'Calçados', stock: 12, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '5', name: 'Camiseta Premium Dry-Fit Sport', slug: 'camiseta-dry-fit', description: null, price: 79.9, comparePrice: null, images: ['https://placehold.co/400x520/f5f5f5/333?text=Camiseta'], category: 'Moda', stock: 20, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '6', name: 'Jaqueta Couro Feminina Black Edition', slug: 'jaqueta-couro-black', description: null, price: 349.0, comparePrice: 490.0, images: ['https://placehold.co/400x520/222/fff?text=Jaqueta'], category: 'Moda', stock: 5, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '7', name: 'Relógio Smartwatch Fitness Pro Max', slug: 'smartwatch-fitness-pro', description: null, price: 299.0, comparePrice: 399.0, images: ['https://placehold.co/400x520/0ea5e9/fff?text=Relogio'], category: 'Eletrônicos', stock: 7, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '8', name: 'Sandália Plataforma Trendy Summer', slug: 'sandalia-plataforma', description: null, price: 129.9, comparePrice: null, images: ['https://placehold.co/400x520/c8a97a/fff?text=Sandalia'], category: 'Calçados', stock: null, isDropshipping: true, isActive: true, createdAt: '', updatedAt: '' },
  { id: '9', name: 'Brincos Gold Premium Collection', slug: 'brincos-gold-premium', description: null, price: 59.9, comparePrice: 89.9, images: ['https://placehold.co/400x520/b8860b/fff?text=Brincos'], category: 'Joias', stock: 15, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '10', name: 'Calça Alfaiataria Wide Leg Premium', slug: 'calca-wide-leg', description: null, price: 219.0, comparePrice: 299.0, images: ['https://placehold.co/400x520/3d3d3d/fff?text=Calca'], category: 'Moda', stock: 9, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '11', name: 'Carregador Portátil 20000mAh Ultra Fast', slug: 'carregador-portatil-20k', description: null, price: 89.9, comparePrice: 149.9, images: ['https://placehold.co/400x520/333/fff?text=Carregador'], category: 'Eletrônicos', stock: 18, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '12', name: 'Garrafa Térmica Aço Inox 1L Premium', slug: 'garrafa-termica-1l', description: null, price: 69.9, comparePrice: null, images: ['https://placehold.co/400x520/silver/333?text=Garrafa'], category: 'Casa', stock: 25, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
]

const CATEGORIES = ['Todas', 'Moda', 'Acessórios', 'Calçados', 'Eletrônicos', 'Joias', 'Casa']

const SORT_OPTIONS = [
  { value: 'default', label: 'Relevância' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'discount', label: 'Maior desconto' },
]

export default function CatalogPage() {
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [category, setCategory] = useState(searchParams.get('category') ?? 'Todas')
  const [sort, setSort] = useState('default')
  const [grid, setGrid] = useState<3 | 4>(4)

  let filtered = ALL_PRODUCTS.filter((p) => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'Todas' || p.category === category
    return matchSearch && matchCat
  })

  if (sort === 'price_asc') filtered = [...filtered].sort((a, b) => a.price - b.price)
  if (sort === 'price_desc') filtered = [...filtered].sort((a, b) => b.price - a.price)
  if (sort === 'discount') filtered = [...filtered].sort((a, b) => {
    const dA = a.comparePrice ? (1 - a.price / a.comparePrice) : 0
    const dB = b.comparePrice ? (1 - b.price / b.comparePrice) : 0
    return dB - dA
  })

  return (
    <main className="bg-[#f5f5f5] min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="text-xs font-body text-gray-400 flex items-center gap-2">
            <a href="/" className="hover:text-primary transition-colors">Home</a>
            <span>/</span>
            <span className="text-[#111] font-medium">Produtos</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Título + filtro */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-3xl font-black text-[#111] tracking-wide uppercase">
              Produtos
            </h1>
            <p className="font-body text-sm text-gray-400 mt-1">{filtered.length} produto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="w-full sm:w-72">
            <Input
              placeholder="Buscar produtos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar produtos"
            />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar filtros */}
          <aside className="lg:w-52 flex-shrink-0">
            <div className="bg-white p-5">
              <h2 className="font-heading text-xs font-bold tracking-widest text-[#111] mb-4 uppercase">Categorias</h2>
              <ul className="flex flex-col gap-1">
                {CATEGORIES.map((c) => (
                  <li key={c}>
                    <button
                      onClick={() => setCategory(c)}
                      className={`w-full text-left font-body text-sm py-1.5 px-2 transition-colors flex items-center justify-between group ${
                        category === c
                          ? 'text-primary font-semibold'
                          : 'text-gray-600 hover:text-primary'
                      }`}
                    >
                      <span>{c}</span>
                      {category === c && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Faixa de preço (decorativo) */}
            <div className="bg-white p-5 mt-3">
              <h2 className="font-heading text-xs font-bold tracking-widest text-[#111] mb-4 uppercase">Preço</h2>
              <div className="flex items-center gap-2 text-sm font-body text-gray-500">
                <span>R$ 0</span>
                <div className="flex-1 h-px bg-gray-200 relative">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary border-2 border-white shadow" />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary border-2 border-white shadow" />
                </div>
                <span>R$ 500</span>
              </div>
            </div>
          </aside>

          {/* Grid de produtos */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="bg-white px-4 py-3 flex items-center justify-between mb-4 border-b-2 border-[#111]">
              <div className="flex items-center gap-2">
                <span className="font-body text-xs text-gray-400">Ordenar por:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="font-heading text-xs font-semibold text-[#111] bg-transparent border-none focus:outline-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <span className="font-body text-xs text-gray-400">Grid:</span>
                {([3, 4] as const).map((n) => (
                  <button
                    key={n}
                    onClick={() => setGrid(n)}
                    className={`w-7 h-7 flex items-center justify-center transition-colors ${grid === n ? 'bg-[#111] text-white' : 'text-gray-400 hover:text-[#111]'}`}
                    aria-label={`${n} colunas`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                      {n === 4
                        ? <><rect x="0" y="0" width="3" height="7" rx="0.5" /><rect x="4.3" y="0" width="3" height="7" rx="0.5" /><rect x="8.6" y="0" width="3" height="7" rx="0.5" /><rect x="12.9" y="0" width="3" height="7" rx="0.5" /><rect x="0" y="8" width="3" height="8" rx="0.5" /><rect x="4.3" y="8" width="3" height="8" rx="0.5" /><rect x="8.6" y="8" width="3" height="8" rx="0.5" /><rect x="12.9" y="8" width="3" height="8" rx="0.5" /></>
                        : <><rect x="0" y="0" width="4.5" height="7" rx="0.5" /><rect x="5.75" y="0" width="4.5" height="7" rx="0.5" /><rect x="11" y="0" width="5" height="7" rx="0.5" /><rect x="0" y="8" width="4.5" height="8" rx="0.5" /><rect x="5.75" y="8" width="4.5" height="8" rx="0.5" /><rect x="11" y="8" width="5" height="8" rx="0.5" /></>
                      }
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="bg-white py-20 text-center">
                <p className="font-heading text-lg font-bold text-gray-300 tracking-widest">NENHUM PRODUTO</p>
                <p className="font-body text-sm text-gray-400 mt-2">Tente ajustar os filtros de busca.</p>
              </div>
            ) : (
              <div className={`grid gap-px bg-gray-200 ${grid === 4 ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-2 lg:grid-cols-3'}`}>
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} className="bg-white" />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
