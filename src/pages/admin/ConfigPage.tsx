import { useState } from 'react'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'

/* ── Section card ─────────────────────────────────────────────────────── */
function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white border border-slate-200 p-6">
      <div className="mb-5">
        <h2 className="font-heading text-sm font-bold text-dark uppercase tracking-widest">
          {title}
        </h2>
        {description && (
          <p className="text-xs font-body text-slate-500 mt-1">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
}

/* ── Env variable display ─────────────────────────────────────────────── */
function EnvRow({
  name,
  description,
  isSet,
}: {
  name: string
  description: string
  isSet: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-slate-50 last:border-0">
      <div className="flex-1 min-w-0">
        <code className="text-xs font-mono text-dark">{name}</code>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
      <Badge variant={isSet ? 'success' : 'neutral'}>
        {isSet ? 'Configurado' : 'Não definido'}
      </Badge>
    </div>
  )
}

const ENV_VARS = [
  { name: 'DB_HOST', description: 'Host do banco PostgreSQL', category: 'database' },
  { name: 'DB_PORT', description: 'Porta do banco PostgreSQL (padrão: 5432)', category: 'database' },
  { name: 'DB_NAME', description: 'Nome do banco de dados', category: 'database' },
  { name: 'DB_USER', description: 'Usuário do banco de dados', category: 'database' },
  { name: 'DB_PASSWORD', description: 'Senha do banco de dados', category: 'database' },
  { name: 'REDIS_HOST', description: 'Host do Redis (padrão: localhost)', category: 'cache' },
  { name: 'REDIS_PORT', description: 'Porta do Redis (padrão: 6379)', category: 'cache' },
  { name: 'JWT_SECRET', description: 'Segredo para tokens JWT de acesso', category: 'auth' },
  { name: 'JWT_REFRESH_SECRET', description: 'Segredo para tokens JWT de refresh', category: 'auth' },
  { name: 'JWT_EXPIRES_IN', description: 'Validade do token de acesso (ex: 15m)', category: 'auth' },
  { name: 'CORS_ORIGINS', description: 'Origens permitidas no CORS (separadas por vírgula)', category: 'auth' },
  { name: 'MELHOR_ENVIO_TOKEN', description: 'Token de acesso à API do Melhor Envio', category: 'shipping' },
  { name: 'MELHOR_ENVIO_FROM_POSTAL_CODE', description: 'CEP de origem para cálculo de frete', category: 'shipping' },
  { name: 'MELHOR_ENVIO_FROM_NAME', description: 'Nome do remetente (sua loja)', category: 'shipping' },
  { name: 'MELHOR_ENVIO_FROM_DOCUMENT', description: 'CPF/CNPJ do remetente', category: 'shipping' },
  { name: 'WHATSAPP_TOKEN', description: 'Token de acesso à API WhatsApp Business', category: 'notifications' },
  { name: 'WHATSAPP_PHONE_ID', description: 'ID do número de telefone no WhatsApp Business', category: 'notifications' },
  { name: 'META_ADS_TOKEN', description: 'Token de acesso às APIs Meta (Facebook/Instagram)', category: 'ads' },
  { name: 'META_ADS_ACCOUNT_ID', description: 'ID da conta de anúncios Meta', category: 'ads' },
  { name: 'TIKTOK_ADS_TOKEN', description: 'Token de acesso à API TikTok ADS', category: 'ads' },
  { name: 'TIKTOK_ADS_ADVERTISER_IDS', description: 'IDs dos anunciantes TikTok (separados por vírgula)', category: 'ads' },
  { name: 'GOOGLE_ANALYTICS_MEASUREMENT_ID', description: 'ID de medição GA4 (G-XXXXXXXXXX)', category: 'ads' },
  { name: 'GOOGLE_ANALYTICS_PROPERTY_ID', description: 'ID da propriedade GA4', category: 'ads' },
  { name: 'GOOGLE_ANALYTICS_API_SECRET', description: 'Segredo para a API de dados GA4', category: 'ads' },
  { name: 'APIFY_TOKEN', description: 'Token de acesso à plataforma Apify (scrapper)', category: 'ads' },
]

const CATEGORIES: { key: string; label: string }[] = [
  { key: 'all', label: 'Todas' },
  { key: 'database', label: 'Banco de Dados' },
  { key: 'cache', label: 'Cache (Redis)' },
  { key: 'auth', label: 'Autenticação' },
  { key: 'shipping', label: 'Frete' },
  { key: 'notifications', label: 'Notificações' },
  { key: 'ads', label: 'ADS / Analytics' },
]

export default function ConfigPage() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [showGuide, setShowGuide] = useState(false)

  const filtered = ENV_VARS.filter(
    (v) => activeCategory === 'all' || v.category === activeCategory,
  )

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold text-dark uppercase tracking-widest">
        Configurações
      </h1>

      {/* Store info (static for now) */}
      <Section
        title="Informações da Loja"
        description="Nome e dados básicos exibidos na loja e nas notificações."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nome da Loja"
            defaultValue="LUXE."
            disabled
          />
          <Input
            label="E-mail de Contato"
            type="email"
            defaultValue="contato@loja.com"
            disabled
          />
        </div>
        <p className="text-xs text-slate-400 mt-3">
          Para alterar os dados da loja, edite o arquivo <code className="font-mono">.env</code> no servidor backend.
        </p>
      </Section>

      {/* Variables status */}
      <Section
        title="Variáveis de Ambiente"
        description="Status das configurações do servidor. Edite o arquivo .env e reinicie o backend para aplicar mudanças."
      >
        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={[
                'px-3 py-1.5 text-xs font-heading font-semibold uppercase tracking-wider border transition-colors',
                activeCategory === cat.key
                  ? 'bg-dark text-white border-dark'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400',
              ].join(' ')}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-50">
          {filtered.map((v) => (
            <EnvRow
              key={v.name}
              name={v.name}
              description={v.description}
              isSet={false}
            />
          ))}
        </div>
      </Section>

      {/* .env template */}
      <Section
        title="Template do .env"
        description="Copie e cole no arquivo .env do backend. Nunca comite este arquivo no controle de versão."
      >
        <button
          onClick={() => setShowGuide(!showGuide)}
          className="text-sm font-heading font-semibold text-primary hover:underline mb-4 block"
        >
          {showGuide ? '▲ Ocultar template' : '▼ Ver template .env completo'}
        </button>

        {showGuide && (
          <pre className="bg-slate-950 text-green-400 text-xs font-mono p-4 overflow-x-auto rounded-sm leading-relaxed select-all">
{`# Aplicação
PORT=3000
NODE_ENV=production
CORS_ORIGINS=https://sualoja.com

# Banco de dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce
DB_USER=postgres
DB_PASSWORD=senha-segura

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=segredo-muito-longo-e-aleatorio
JWT_REFRESH_SECRET=outro-segredo-muito-longo
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Bcrypt
BCRYPT_SALT_ROUNDS=12

# Melhor Envio
MELHOR_ENVIO_TOKEN=seu-token-aqui
MELHOR_ENVIO_BASE_URL=https://melhorenvio.com.br/api/v2
MELHOR_ENVIO_FROM_POSTAL_CODE=01310100
MELHOR_ENVIO_FROM_NAME=Nome da Sua Loja
MELHOR_ENVIO_FROM_DOCUMENT=12345678901

# WhatsApp Business
WHATSAPP_TOKEN=seu-token-aqui
WHATSAPP_PHONE_ID=seu-phone-id-aqui

# Meta ADS
META_ADS_TOKEN=seu-token-aqui
META_ADS_ACCOUNT_ID=123456789

# TikTok ADS
TIKTOK_ADS_TOKEN=seu-token-aqui
TIKTOK_ADS_ADVERTISER_IDS=id1,id2

# Google Analytics GA4
GOOGLE_ANALYTICS_MEASUREMENT_ID=G-XXXXXXXXXX
GOOGLE_ANALYTICS_PROPERTY_ID=properties/123456789
GOOGLE_ANALYTICS_API_SECRET=seu-api-secret

# Apify (Scrapper)
APIFY_TOKEN=seu-token-aqui`}
          </pre>
        )}
      </Section>

      {/* Quick links */}
      <Section title="Links Úteis">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { label: 'Melhor Envio (Sandbox)', href: 'https://sandbox.melhorenvio.com.br' },
            { label: 'Meta for Developers', href: 'https://developers.facebook.com' },
            { label: 'TikTok Marketing API', href: 'https://business-api.tiktok.com' },
            { label: 'Google Analytics', href: 'https://analytics.google.com' },
            { label: 'WhatsApp Business', href: 'https://business.facebook.com' },
            { label: 'Apify Platform', href: 'https://apify.com' },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-4 py-3 border border-slate-200 text-sm font-body text-slate-700 hover:border-dark hover:text-dark transition-colors"
            >
              {link.label}
              <span className="text-slate-400 text-xs">↗</span>
            </a>
          ))}
        </div>
      </Section>
    </div>
  )
}
