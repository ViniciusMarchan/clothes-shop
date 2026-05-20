import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/auth.store'
import { useCartStore } from '../../store/cart.store'

const NAV_LINKS = [
  { label: 'HOME', to: '/' },
  { label: 'PRODUTOS', to: '/produtos' },
  { label: 'MODA', to: '/produtos?category=Moda' },
  { label: 'ELETRÔNICOS', to: '/produtos?category=Eletronicos' },
  { label: 'ACESSÓRIOS', to: '/produtos?category=Acessorios' },
]

function IconSearch() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
    </svg>
  )
}
function IconHeart() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  )
}
function IconCart() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  )
}
function IconUser() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  )
}
function IconMenu() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}
function IconX() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

export function Header() {
  const { isAuthenticated, clearAuth } = useAuthStore()
  const itemCount = useCartStore((s) => s.itemCount)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const navigate = useNavigate()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchValue.trim()) {
      navigate(`/produtos?search=${encodeURIComponent(searchValue.trim())}`)
      setSearchOpen(false)
      setSearchValue('')
    }
  }

  return (
    <>
      {/* Barra de anúncio */}
      <div className="bg-[#111] text-white text-xs text-center py-2 px-4 font-body tracking-wide">
        <span>Frete grátis em compras acima de R$&nbsp;200</span>
        <span className="mx-3 opacity-40">|</span>
        <span>Parcelamento em até <span className="text-cta font-semibold">12x</span> sem juros</span>
        <span className="mx-3 opacity-40 hidden sm:inline">|</span>
        <span className="hidden sm:inline">Devolução grátis em 30 dias</span>
      </div>

      {/* Header principal */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>

        {/* Linha superior: logo + ações */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Mobile: hamburger */}
            <button
              className="md:hidden p-2 text-[#111] hover:text-primary transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <IconX /> : <IconMenu />}
            </button>

            {/* Logo */}
            <Link
              to="/"
              className="font-heading font-black text-2xl tracking-[0.12em] text-[#111] hover:text-primary transition-colors uppercase"
              aria-label="Página inicial"
            >
              LUXE<span className="text-primary">.</span>
            </Link>

            {/* Nav desktop (centro) */}
            <nav className="hidden md:flex items-center gap-8" aria-label="Navegação principal">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="font-heading text-xs font-semibold tracking-widest text-[#444] hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Ações direita */}
            <div className="flex items-center gap-1">
              {/* Busca */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2.5 text-[#444] hover:text-primary transition-colors rounded-full hover:bg-gray-50"
                aria-label="Buscar"
              >
                <IconSearch />
              </button>

              {/* Wishlist */}
              <button className="p-2.5 text-[#444] hover:text-danger transition-colors rounded-full hover:bg-gray-50 hidden sm:flex" aria-label="Lista de desejos">
                <IconHeart />
              </button>

              {/* Conta */}
              <Link
                to="/conta"
                className="p-2.5 text-[#444] hover:text-primary transition-colors rounded-full hover:bg-gray-50 hidden sm:flex"
                aria-label="Minha conta"
                onClick={isAuthenticated ? () => clearAuth() : undefined}
              >
                <IconUser />
              </Link>

              {/* Carrinho */}
              <Link
                to="/carrinho"
                className="relative p-2.5 text-[#444] hover:text-primary transition-colors rounded-full hover:bg-gray-50"
                aria-label={`Ver carrinho${itemCount() > 0 ? ` — ${itemCount()} ${itemCount() === 1 ? 'item' : 'itens'}` : ''}`}
              >
                <IconCart />
                {itemCount() > 0 && (
                  <span
                    key={itemCount()}
                    className="animate-badge-pop absolute -top-0.5 -right-0.5 bg-cta text-white text-[10px] font-heading font-bold rounded-full flex items-center justify-center leading-none min-w-[18px] min-h-[18px] px-1"
                  >
                    {itemCount() > 99 ? '99+' : itemCount()}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Barra de busca expandível */}
        {searchOpen && (
          <div className="border-t border-gray-100 bg-gray-50">
            <form onSubmit={handleSearch} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-2">
              <input
                autoFocus
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="O que você está procurando?"
                className="flex-1 px-4 py-2 border border-gray-300 text-sm font-body focus:outline-none focus:border-primary transition-colors bg-white"
              />
              <button
                type="submit"
                className="px-6 py-2 bg-[#111] text-white text-sm font-heading font-semibold tracking-wide hover:bg-primary transition-colors"
              >
                BUSCAR
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="px-3 py-2 text-gray-400 hover:text-gray-700 transition-colors"
                aria-label="Fechar busca"
              >
                <IconX />
              </button>
            </form>
          </div>
        )}

        {/* Menu mobile */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white">
            <nav className="px-4 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="font-heading text-sm font-semibold tracking-widest text-[#333] hover:text-primary py-2.5 border-b border-gray-50 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/conta"
                onClick={() => setMobileOpen(false)}
                className="font-heading text-sm font-semibold tracking-widest text-[#333] hover:text-primary py-2.5 transition-colors mt-1"
              >
                MINHA CONTA
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  )
}
