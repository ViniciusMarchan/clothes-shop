import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminProductsService, type CreateProductPayload } from '../../features/products/services/admin-products.service'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import type { Product } from '../../types/product.types'

/* ── Schema ────────────────────────────────────────────────────────────── */
const productSchema = z.object({
  name: z.string().min(2, 'Nome muito curto'),
  description: z.string().optional(),
  price: z.number().positive('Deve ser positivo'),
  comparePrice: z.number().positive().optional().or(z.literal(0).transform(() => undefined)),
  category: z.string().optional(),
  stock: z.number().int().min(0).optional(),
  isDropshipping: z.boolean(),
  supplierUrl: z.string().url('URL inválida').optional().or(z.literal('').transform(() => undefined)),
  images: z.string().optional(),
})

type ProductForm = z.infer<typeof productSchema>

/* ── Modal ─────────────────────────────────────────────────────────────── */
function ProductModal({
  product,
  onClose,
}: {
  product?: Product
  onClose: () => void
}) {
  const qc = useQueryClient()
  const isEditing = !!product

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description ?? '',
          price: product.price,
          comparePrice: product.comparePrice ?? 0,
          category: product.category ?? '',
          stock: product.stock ?? 0,
          isDropshipping: product.isDropshipping,
          supplierUrl: '',
          images: product.images.join(', '),
        }
      : {
          isDropshipping: false,
          stock: 0,
        },
  })

  const isDropshipping = watch('isDropshipping')

  const createMutation = useMutation({
    mutationFn: (data: CreateProductPayload) => adminProductsService.create(data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'products'] })
      onClose()
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<CreateProductPayload>) =>
      adminProductsService.update(product!.id, data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'products'] })
      onClose()
    },
  })

  function onSubmit(data: ProductForm) {
    const payload: CreateProductPayload = {
      name: data.name,
      description: data.description,
      price: data.price,
      comparePrice: data.comparePrice,
      category: data.category,
      stock: data.stock,
      isDropshipping: data.isDropshipping,
      supplierUrl: data.supplierUrl,
      images: data.images
        ? data.images.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    }
    if (isEditing) {
      updateMutation.mutate(payload)
    } else {
      createMutation.mutate(payload)
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending
  const isError = createMutation.isError || updateMutation.isError

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl my-4 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-heading font-bold text-dark text-lg">
            {isEditing ? 'Editar Produto' : 'Novo Produto'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-dark text-2xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Nome do produto"
            placeholder="Camiseta Premium"
            error={errors.name?.message}
            {...register('name')}
          />

          <div>
            <label className="text-sm font-body font-medium text-slate-700 block mb-1">
              Descrição (opcional)
            </label>
            <textarea
              rows={3}
              placeholder="Descreva o produto..."
              className="w-full px-4 py-2 border border-slate-300 bg-white font-body text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              {...register('description')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Preço (R$)"
              type="number"
              step="0.01"
              placeholder="99.90"
              error={errors.price?.message}
              {...register('price', { valueAsNumber: true })}
            />
            <Input
              label="Preço original (R$)"
              type="number"
              step="0.01"
              placeholder="129.90 (opcional)"
              error={errors.comparePrice?.message}
              {...register('comparePrice', { valueAsNumber: true })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Categoria"
              placeholder="Moda, Eletrônicos..."
              {...register('category')}
            />
            <Input
              label="Estoque"
              type="number"
              placeholder="0"
              error={errors.stock?.message}
              {...register('stock', { valueAsNumber: true })}
            />
          </div>

          <div>
            <label className="text-sm font-body font-medium text-slate-700 block mb-1">
              URLs das imagens (separadas por vírgula)
            </label>
            <textarea
              rows={2}
              placeholder="https://..., https://..."
              className="w-full px-4 py-2 border border-slate-300 bg-white font-body text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              {...register('images')}
            />
          </div>

          {/* Dropshipping toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-dark"
              {...register('isDropshipping')}
            />
            <span className="text-sm font-body text-slate-700">
              Produto em dropshipping (sem estoque próprio)
            </span>
          </label>

          {isDropshipping && (
            <Input
              label="URL do fornecedor"
              placeholder="https://fornecedor.com/produto"
              error={errors.supplierUrl?.message}
              {...register('supplierUrl')}
            />
          )}

          {isError && (
            <p className="text-sm text-danger">Erro ao salvar produto. Tente novamente.</p>
          )}

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button className="flex-1" type="submit" disabled={isPending}>
              {isPending ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Criar Produto'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ── Delete confirm ────────────────────────────────────────────────────── */
function ConfirmDelete({
  product,
  onClose,
}: {
  product: Product
  onClose: () => void
}) {
  const qc = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: () => adminProductsService.remove(product.id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'products'] })
      onClose()
    },
  })

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm p-6 space-y-4">
        <h2 className="font-heading font-bold text-dark">Remover produto?</h2>
        <p className="text-sm font-body text-slate-600">
          "{product.name}" será desativado. Esta ação pode ser revertida pelo banco de dados.
        </p>
        {deleteMutation.isError && (
          <p className="text-sm text-danger">Erro ao remover. Tente novamente.</p>
        )}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Removendo...' : 'Remover'}
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ── Main page ──────────────────────────────────────────────────────────── */
export default function ProductsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [modalProduct, setModalProduct] = useState<Product | 'new' | null>(null)
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'products', page, search],
    queryFn: () => adminProductsService.getAll({ page, limit: 20, search: search || undefined }),
    staleTime: 15_000,
  })

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setSearch(searchInput)
    setPage(1)
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest">
          Produtos
        </h1>
        <Button onClick={() => setModalProduct('new')} size="sm">
          + Novo Produto
        </Button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Buscar produto..."
          className="flex-1 h-10 px-4 border border-slate-300 bg-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <Button type="submit" size="sm">Buscar</Button>
        {search && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => { setSearch(''); setSearchInput(''); setPage(1) }}
          >
            Limpar
          </Button>
        )}
      </form>

      {/* Table */}
      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              {['Produto', 'Preço', 'Estoque', 'Tipo', 'Status', ''].map((h) => (
                <th
                  key={h}
                  className="text-left px-4 py-3 font-heading font-semibold text-xs uppercase tracking-widest text-slate-500"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              [...Array(5)].map((_, i) => (
                <tr key={i} className="border-b border-slate-50">
                  {[...Array(6)].map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="animate-pulse h-4 bg-slate-100 rounded" />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading && data?.data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}

            {!isLoading &&
              data?.data.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-slate-50 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {product.images[0] && (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-10 h-10 object-cover flex-shrink-0 bg-slate-100"
                        />
                      )}
                      <div>
                        <p className="font-body text-dark text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-slate-400">{product.category ?? '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-heading font-semibold text-dark">
                      {product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                    {product.comparePrice && (
                      <p className="text-xs text-slate-400 line-through">
                        {product.comparePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {product.isDropshipping ? '—' : (product.stock ?? 0)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={product.isDropshipping ? 'warning' : 'info'}>
                      {product.isDropshipping ? 'Dropshipping' : 'Estoque'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={product.isActive ? 'success' : 'neutral'}>
                      {product.isActive ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <button
                        onClick={() => setModalProduct(product)}
                        className="text-xs font-heading font-semibold text-primary hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => setDeleteProduct(product)}
                        className="text-xs font-heading font-semibold text-danger hover:underline"
                      >
                        Remover
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data && data.lastPage > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-slate-500">
            {data.total} produto{data.total !== 1 ? 's' : ''}
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>
              ← Anterior
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= data.lastPage}>
              Próxima →
            </Button>
          </div>
        </div>
      )}

      {/* Modals */}
      {modalProduct !== null && (
        <ProductModal
          product={modalProduct === 'new' ? undefined : modalProduct}
          onClose={() => setModalProduct(null)}
        />
      )}
      {deleteProduct && (
        <ConfirmDelete product={deleteProduct} onClose={() => setDeleteProduct(null)} />
      )}
    </div>
  )
}
