import { api } from '../../../lib/axios'

export interface AdsFilters {
  inicio?: string
  fim?: string
  plataformas?: string[]
  uf?: string
}

export interface AdsResumo {
  periodo: { inicio: string; fim: string }
  google?: {
    sessions: number
    pageViews: number
    conversions: number
    revenue: number
    bounceRate: number
    averageSessionDuration: number
  }
  meta?: {
    totalSpend: number
    totalImpressions: number
    totalClicks: number
    totalConversions: number
  }
  tiktok?: {
    totalSpend: number
    totalImpressions: number
    totalClicks: number
    totalConversions: number
  }
}

export interface MetaCampaign {
  id: string
  name: string
  status: string
  spend: number
  impressions: number
  clicks: number
  ctr: number
  cpm: number
  conversions: number
  costPerConversion: number
}

export interface TikTokCampaign {
  id: string
  name: string
  status: string
  spend: number
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  costPerConversion: number
}

export interface AdsCampanhas {
  periodo: { inicio: string; fim: string }
  meta?: MetaCampaign[]
  tiktok?: TikTokCampaign[]
}

export interface Estado {
  sigla: string
  nome: string
}

export const adsService = {
  getResumo: async (filters: AdsFilters = {}): Promise<AdsResumo> => {
    const { data } = await api.get<AdsResumo>('/ads/resumo', { params: filters })
    return data
  },

  getCampanhas: async (filters: AdsFilters = {}): Promise<AdsCampanhas> => {
    const { data } = await api.get<AdsCampanhas>('/ads/campanhas', { params: filters })
    return data
  },

  getEstados: async (): Promise<Estado[]> => {
    const { data } = await api.get<Estado[]>('/ads/estados')
    return data
  },
}
