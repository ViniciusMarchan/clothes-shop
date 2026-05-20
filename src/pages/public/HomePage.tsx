import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ProductCard } from '../../components/ui/ProductCard'
import type { Product } from '../../types/product.types'

/* ─── Dados mock ─────────────────────────────────────────────── */
const MOCK_FEATURED: Product[] = [
  { id: '1', name: 'Óculos de Sol Polarizado UV400 Premium', slug: 'oculos-sol-polarizado', description: null, price: 149.9, comparePrice: 219.9, images: ['https://placehold.co/400x520/1a1a1a/fff?text=Oculos'], category: 'Acessórios', stock: 8, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '2', name: 'Vestido Feminino Midi Elegant Collection', slug: 'vestido-feminino-midi', description: null, price: 189.9, comparePrice: null, images: ['https://placehold.co/400x520/2d1b69/fff?text=Vestido'], category: 'Moda', stock: null, isDropshipping: true, isActive: true, createdAt: '', updatedAt: '' },
  { id: '3', name: 'Bolsa Executiva Couro Sintético Blue', slug: 'bolsa-executiva-azul', description: null, price: 229.0, comparePrice: 320.0, images: ['https://placehold.co/400x520/1e3a5f/fff?text=Bolsa'], category: 'Acessórios', stock: 4, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '4', name: 'Tênis Esportivo Feminino Ultra Comfort', slug: 'tenis-feminino-ultra', description: null, price: 189.9, comparePrice: 269.9, images: ['https://placehold.co/400x520/111/fff?text=Tenis'], category: 'Calçados', stock: 12, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
]

const MOCK_NEW_ARRIVALS: Product[] = [
  { id: '5', name: 'Camiseta Premium Dry-Fit Sport', slug: 'camiseta-dry-fit', description: null, price: 79.9, comparePrice: null, images: ['https://placehold.co/400x520/f5f5f5/333?text=Camiseta'], category: 'Moda', stock: 20, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '6', name: 'Jaqueta Couro Feminina Black Edition', slug: 'jaqueta-couro-black', description: null, price: 349.0, comparePrice: 490.0, images: ['https://placehold.co/400x520/222/fff?text=Jaqueta'], category: 'Moda', stock: 5, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '7', name: 'Relógio Smartwatch Fitness Pro Max', slug: 'smartwatch-fitness-pro', description: null, price: 299.0, comparePrice: 399.0, images: ['https://placehold.co/400x520/0ea5e9/fff?text=Relogio'], category: 'Eletrônicos', stock: 7, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
  { id: '8', name: 'Sandália Plataforma Trendy Summer', slug: 'sandalia-plataforma', description: null, price: 129.9, comparePrice: null, images: ['https://placehold.co/400x520/c8a97a/fff?text=Sandalia'], category: 'Calçados', stock: null, isDropshipping: true, isActive: true, createdAt: '', updatedAt: '' },
  { id: '9', name: 'Brincos Gold Premium Collection', slug: 'brincos-gold-premium', description: null, price: 59.9, comparePrice: 89.9, images: ['https://placehold.co/400x520/b8860b/fff?text=Brincos'], category: 'Joias', stock: 15, isDropshipping: false, isActive: true, createdAt: '', updatedAt: '' },
]

const CATEGORIES = [
  { label: 'ÓCULOS', sub: 'Coleção Exclusiva', bg: 'bg-[#1a1a1a]', to: '/produtos?category=Acessorios', img: 'https://placehold.co/500x360/1a1a1a/ffffff?text=OCULOS' },
  { label: 'MODA FEMININA', sub: 'Novas Tendências', bg: 'bg-[#2d1b69]', to: '/produtos?category=Moda', img: 'https://placehold.co/500x360/2d1b69/ffffff?text=MODA' },
  { label: 'BOLSAS', sub: 'Estilo & Elegância', bg: 'bg-[#1e3a5f]', to: '/produtos?category=Acessorios', img: 'https://placehold.co/500x360/1e3a5f/ffffff?text=BOLSAS' },
]

const TRUST = [
  { icon: '🚚', title: 'Frete Grátis', sub: 'Em pedidos acima de R$ 200' },
  { icon: '↩️', title: '100% Devolução', sub: 'Garantia de 30 dias' },
  { icon: '🔒', title: 'Pagamento Seguro', sub: 'Criptografia SSL' },
  { icon: '💬', title: 'Suporte 24/7', sub: 'Atendimento especializado' },
]

/* ─── Hero Slides ─────────────────────────────────────────────── */
const SLIDES = [
  {
    eyebrow: 'EXCLUSIVO',
    title: 'Nova Coleção\nVerão 2026',
    sub: 'Preços incríveis na moda feminina e acessórios premium.',
    cta: 'COMPRAR AGORA',
    ctaTo: '/produtos',
    bg: 'from-[#0f0f1a] via-[#1a1a2e] to-[#111]',
    accent: '#0ea5e9',
  },
  {
    eyebrow: 'OFERTA ESPECIAL',
    title: 'Até 70%\nde Desconto',
    sub: 'Aproveite os melhores preços em toda a nova coleção.',
    cta: 'VER OFERTAS',
    ctaTo: '/produtos',
    bg: 'from-[#1a0a00] via-[#2d1200] to-[#111]',
    accent: '#f59e0b',
  },
]

/* ─── Componentes ─────────────────────────────────────────────── */
function SectionTitle({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="text-center mb-8">
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#111] tracking-wide uppercase">
        {children}
      </h2>
      <div className="flex items-center justify-center gap-3 mt-2">
        <span className="h-px w-12 bg-gray-300" />
        <span className="w-2 h-2 rounded-full bg-primary" />
        <span className="h-px w-12 bg-gray-300" />
      </div>
      {sub && <p className="font-body text-sm text-gray-500 mt-2">{sub}</p>}
    </div>
  )
}

/* ─── Página ─────────────────────────────────────────────────── */
export default function HomePage() {
  const [slide, setSlide] = useState(0)
  const current = SLIDES[slide]

  return (
    <main className="bg-[#f5f5f5] min-h-screen">

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className={`relative bg-gradient-to-br ${current.bg} overflow-hidden`} style={{ minHeight: '520px' }}>
        {/* Padrão decorativo */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)', backgroundSize: '20px 20px' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center min-h-[520px]">
          <div className="animate-fadeInUp max-w-xl py-20">
            <span className="font-heading text-xs font-bold tracking-[0.3em] uppercase mb-3 block" style={{ color: current.accent }}>
              {current.eyebrow}
            </span>
            <h1 className="font-heading text-5xl md:text-6xl font-black text-white leading-none mb-4 whitespace-pre-line">
              {current.title}
            </h1>
            <p className="font-body text-gray-400 text-base mb-8 leading-relaxed max-w-sm">
              {current.sub}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={current.ctaTo}
                className="inline-block px-8 py-3.5 font-heading text-sm font-bold tracking-widest text-white transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5"
                style={{ backgroundColor: current.accent }}
              >
                {current.cta}
              </Link>
              <Link
                to="/produtos"
                className="inline-block px-8 py-3.5 font-heading text-sm font-bold tracking-widest text-white border border-white/30 hover:border-white/60 transition-all duration-200"
              >
                VER COLEÇÃO
              </Link>
            </div>
          </div>

          {/* Imagem hero (decorativa) */}
          <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-1/2 overflow-hidden">
            <img
              src="https://placehold.co/700x520/ffffff08/ffffff20?text=."
              alt=""
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-current to-transparent" style={{ color: 'transparent' }} />
          </div>
        </div>

        {/* Dots de navegação */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`w-6 h-1 transition-all duration-300 ${i === slide ? 'bg-white' : 'bg-white/30'}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ── Trust badges ─────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-gray-100">
            {TRUST.map((t) => (
              <div key={t.title} className="flex items-center gap-3 py-4 px-4 lg:px-6">
                <span className="text-2xl flex-shrink-0">{t.icon}</span>
                <div>
                  <p className="font-heading text-sm font-bold text-[#111] tracking-wide">{t.title}</p>
                  <p className="font-body text-xs text-gray-500 leading-tight">{t.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categorias ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              to={cat.to}
              className="group relative overflow-hidden block"
              style={{ aspectRatio: '5/3.6' }}
            >
              <img
                src={cat.img}
                alt={cat.label}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/90" />

              {/* Label */}
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="font-body text-xs text-white/70 tracking-widest uppercase mb-1">{cat.sub}</p>
                <p className="font-heading text-xl font-bold text-white tracking-wide">{cat.label}</p>
                <span className="inline-block mt-2 font-heading text-xs font-semibold tracking-widest text-white border-b border-white/0 group-hover:border-white pb-0.5 transition-all duration-300">
                  COMPRAR →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Produtos em Destaque ─────────────────────────── */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle sub="Peças selecionadas para você">
            PRODUTOS EM DESTAQUE
          </SectionTitle>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-gray-200">
            {MOCK_FEATURED.map((p) => (
              <ProductCard key={p.id} product={p} className="bg-white" />
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/produtos"
              className="inline-block px-10 py-3.5 border-2 border-[#111] text-[#111] font-heading text-xs font-bold tracking-widest hover:bg-[#111] hover:text-white transition-all duration-200"
            >
              VER TODOS OS PRODUTOS
            </Link>
          </div>
        </div>
      </section>

      {/* ── Promo Banner ─────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#111] py-20 px-4">
        {/* Padrão */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'repeating-linear-gradient(-45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)', backgroundSize: '24px 24px' }} />

        <div className="relative max-w-7xl mx-auto text-center">
          <span className="font-body text-xs text-gray-400 tracking-[0.3em] uppercase block mb-3">Oferta por tempo limitado</span>
          <h2 className="font-heading text-5xl md:text-6xl font-black text-white tracking-tight leading-none mb-2">
            SPECIAL <span className="text-cta italic">PROMO</span>
          </h2>
          <p className="font-heading text-2xl md:text-3xl font-light text-white/80 mb-6">
            Até <span className="font-bold text-cta">70% OFF</span> na nova coleção
          </p>
          <p className="font-body text-sm text-gray-400 mb-8">Válido até o fim do estoque. Aproveite!</p>
          <Link
            to="/produtos"
            className="inline-block px-10 py-4 bg-cta text-white font-heading text-sm font-bold tracking-widest hover:bg-cta-dark transition-colors duration-200 hover:-translate-y-0.5"
          >
            COMPRAR AGORA →
          </Link>
        </div>

        {/* Dots decorativos */}
        <div className="flex justify-center gap-2 mt-10">
          <span className="w-6 h-1 bg-cta" />
          <span className="w-2 h-1 bg-white/20" />
          <span className="w-2 h-1 bg-white/20" />
        </div>
      </section>

      {/* ── Novidades ────────────────────────────────────── */}
      <section className="bg-[#f5f5f5] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle sub="Acabaram de chegar na nossa loja">
            NOVIDADES
          </SectionTitle>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {MOCK_NEW_ARRIVALS.map((p) => (
              <ProductCard key={p.id} product={p} className="bg-white" />
            ))}
          </div>
        </div>
      </section>

      {/* ── Editorial Split ──────────────────────────────── */}
      <section className="grid grid-cols-1 md:grid-cols-2 min-h-[380px]">
        {/* Feminino */}
        <div className="relative overflow-hidden bg-[#1a0f2e] flex items-end p-8 md:p-12 group cursor-pointer min-h-[300px]">
          <img
            src="https://placehold.co/700x380/1a0f2e/ffffff15?text=."
            alt="Moda feminina"
            className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="relative z-10">
            <p className="font-body text-xs text-white/60 tracking-widest uppercase mb-2">Nova Coleção</p>
            <h3 className="font-heading text-3xl md:text-4xl font-black text-white leading-tight mb-1">
              MODA<br />FEMININA
            </h3>
            <p className="font-body text-sm text-white/60 mb-5">Até 40% de desconto</p>
            <Link
              to="/produtos?category=Moda"
              className="inline-block px-6 py-2.5 border border-white text-white font-heading text-xs font-bold tracking-widest hover:bg-white hover:text-[#1a0f2e] transition-all duration-200"
            >
              COMPRAR →
            </Link>
          </div>
        </div>

        {/* Masculino / Acessórios */}
        <div className="relative overflow-hidden bg-[#0f1a0f] flex items-end p-8 md:p-12 group cursor-pointer min-h-[300px]">
          <img
            src="https://placehold.co/700x380/0f1a0f/ffffff15?text=."
            alt="Acessórios"
            className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="relative z-10">
            <p className="font-body text-xs text-white/60 tracking-widest uppercase mb-2">Hot &amp; Tendência</p>
            <h3 className="font-heading text-3xl md:text-4xl font-black text-white leading-tight mb-1">
              PARA<br />VOCÊ
            </h3>
            <p className="font-body text-sm text-white/60 mb-5">Até 50% de desconto</p>
            <Link
              to="/produtos?category=Acessorios"
              className="inline-block px-6 py-2.5 border border-white text-white font-heading text-xs font-bold tracking-widest hover:bg-white hover:text-[#0f1a0f] transition-all duration-200"
            >
              COMPRAR →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer simples ───────────────────────────────── */}
      <footer className="bg-[#111] text-white pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            {/* Logo + tagline */}
            <div className="col-span-2 md:col-span-1">
              <p className="font-heading font-black text-2xl tracking-[0.12em] mb-3">
                LUXE<span className="text-primary">.</span>
              </p>
              <p className="font-body text-xs text-gray-400 leading-relaxed max-w-[200px]">
                Moda, estilo e acessórios premium com os melhores preços do mercado.
              </p>
            </div>

            {/* Links */}
            {[
              { title: 'LOJA', links: ['Produtos', 'Novidades', 'Promoções', 'Marcas'] },
              { title: 'CONTA', links: ['Minha Conta', 'Pedidos', 'Rastreamento', 'Devoluções'] },
              { title: 'EMPRESA', links: ['Sobre Nós', 'Blog', 'Contato', 'Trabalhe Conosco'] },
            ].map((col) => (
              <div key={col.title}>
                <p className="font-heading text-xs font-bold tracking-widest mb-4 text-gray-300">{col.title}</p>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="font-body text-xs text-gray-500 hover:text-white transition-colors">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="font-body text-xs text-gray-600">© 2026 LUXE. Todos os direitos reservados.</p>
            <div className="flex items-center gap-4">
              {['VISA', 'MASTER', 'PIX', 'BOLETO'].map((p) => (
                <span key={p} className="font-heading text-[10px] font-bold text-gray-500 border border-gray-700 px-2 py-0.5">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
