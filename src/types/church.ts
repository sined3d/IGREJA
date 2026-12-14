export type ThemeColorKey = 'navy' | 'olive' | 'wine' | 'gold' | 'slate';

export type EventCategory = 'Culto' | 'Conferência' | 'Célula' | 'Jovens' | 'Ação Social' | 'Ensino';

export type PrayerStatus = 'pending' | 'prayed' | 'archived';

export type MemberRole = 'Membro' | 'Diácono' | 'Presbítero' | 'Evangelista' | 'Pastor' | 'Líder';

export type CredentialStatus = 'pending' | 'active' | 'inactive';

export interface ThemePalette {
  key: ThemeColorKey;
  label: string;
  primary: string;
  primaryHover: string;
  softBg: string;
  softText: string;
  accentBorder: string;
  ring: string;
}

export const THEME_PALETTES: Record<ThemeColorKey, ThemePalette> = {
  navy: {
    key: 'navy',
    label: 'Azul Santuário',
    primary: '#1E3A5F',
    primaryHover: '#162C49',
    softBg: '#EEF3F8',
    softText: '#1E3A5F',
    accentBorder: '#C7D6E6',
    ring: '#1E3A5F',
  },
  olive: {
    key: 'olive',
    label: 'Verde Oliveira',
    primary: '#2F4F3E',
    primaryHover: '#233C2E',
    softBg: '#EFF5F1',
    softText: '#2F4F3E',
    accentBorder: '#C9DBD0',
    ring: '#2F4F3E',
  },
  wine: {
    key: 'wine',
    label: 'Vinho Ministerial',
    primary: '#6B2435',
    primaryHover: '#521A28',
    softBg: '#F9EFF2',
    softText: '#6B2435',
    accentBorder: '#E5C6CE',
    ring: '#6B2435',
  },
  gold: {
    key: 'gold',
    label: 'Âmbar Litúrgico',
    primary: '#8A5A19',
    primaryHover: '#6E4612',
    softBg: '#FBF5EA',
    softText: '#8A5A19',
    accentBorder: '#E8D6B5',
    ring: '#8A5A19',
  },
  slate: {
    key: 'slate',
    label: 'Grafite Contemporâneo',
    primary: '#1F2937',
    primaryHover: '#111827',
    softBg: '#F3F4F6',
    softText: '#1F2937',
    accentBorder: '#D1D5DB',
    ring: '#1F2937',
  },
};

export const BLUEPRINT_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  CHURCH_NAME_MAX: 120,
  TAGLINE_MAX: 200,
  PASTOR_NAME_MAX: 120,
  WELCOME_MESSAGE_MAX: 2000,
  URL_MAX: 600,
  VERSE_TEXT_MAX: 600,
  VERSE_REF_MAX: 120,
  RADIO_NAME_MAX: 120,
  RADIO_TAGLINE_MAX: 200,
  PIX_KEY_MAX: 200,
  PIX_BENEFICIARY_MAX: 150,
  BANK_INFO_MAX: 500,
  ADDRESS_MAX: 250,
  WHATSAPP_MAX: 40,
  SOCIAL_MAX: 120,
  SCHEDULE_TEXT_MAX: 600,
  EVENT_TITLE_MAX: 140,
  DATE_LABEL_MAX: 60,
  TIME_LABEL_MAX: 40,
  LOCATION_MAX: 160,
  EVENT_DESC_MAX: 1000,
  DEVOTIONAL_TITLE_MAX: 160,
  AUTHOR_MAX: 100,
  SCRIPTURE_MAX: 120,
  DEVOTIONAL_CONTENT_MAX: 4000,
  CAMPUS_NAME_MAX: 120,
  CAMPUS_ADDRESS_MAX: 220,
  CAMPUS_SCHEDULE_MAX: 160,
  PRAYER_TEXT_MAX: 1000,
  PASTORAL_NOTE_MAX: 500,
  FULL_NAME_MAX: 120,
  EMAIL_MAX: 160,
  PHONE_MAX: 40,
  DATE_STR_MAX: 20,
  MINISTRY_MAX: 100,
  CREDENTIAL_CODE_MAX: 40,
} as const;

export interface ChurchConfig {
  churchName: string;
  tagline: string;
  pastorName: string;
  welcomeMessage: string;
  heroImageUrl: string;
  logoUrl: string;
  themeColor: ThemeColorKey;
  verseText: string;
  verseReference: string;
  radioStreamUrl: string;
  radioName: string;
  radioTagline: string;
  radioLive: boolean;
  liveVideoUrl: string;
  pixKey: string;
  pixBeneficiary: string;
  bankInfo: string;
  address: string;
  whatsapp: string;
  instagram: string;
  youtube: string;
  serviceScheduleText: string;
  updatedAt?: unknown;
}

export interface ChurchEvent {
  id: string;
  title: string;
  category: EventCategory;
  dateLabel: string;
  timeLabel: string;
  location: string;
  description: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Devotional {
  id: string;
  title: string;
  author: string;
  scripture: string;
  content: string;
  videoUrl: string;
  dateLabel: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Campus {
  id: string;
  name: string;
  leader: string;
  address: string;
  schedule: string;
  whatsapp: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrayerRequest {
  id: string;
  userId: string;
  authorName: string;
  requestText: string;
  isPrivate: boolean;
  status: PrayerStatus;
  pastoralNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MemberProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  baptismDate: string;
  address: string;
  campusName: string;
  ministry: string;
  memberRole: MemberRole;
  credentialStatus: CredentialStatus;
  credentialCode: string;
  photoUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  roleLabel: string;
  createdAt?: unknown;
}

import heroFallbackAsset from '../assets/images/church_hero_sanctuary_1797196481336.jpg';
import radioCoverAsset from '../assets/images/church_radio_cover_1797196482370.jpg';

export const HERO_FALLBACK_IMAGE = heroFallbackAsset;
export const RADIO_COVER_IMAGE = radioCoverAsset;
export const DEVOTIONAL_COVER_IMAGE = '/src/assets/images/church_devotional_bible_1797196482261.jpg';

export const DEFAULT_CHURCH_CONFIG: ChurchConfig = {
  // Identidade correta da igreja: nunca exibir dados fictícios da configuração anterior.
  churchName: 'Templo Evangélico O Espírito Santo Cura',
  tagline: 'Uma comunidade de fé, comunhão e serviço.',
  pastorName: '',
  welcomeMessage:
    'Seja bem-vindo! Aqui você encontra informações, programação e conteúdos da nossa igreja.',
  heroImageUrl: HERO_FALLBACK_IMAGE,
  logoUrl: '',
  themeColor: 'navy',
  verseText: 'O Senhor é o meu pastor; nada me faltará.',
  verseReference: 'Salmos 23:1',
  radioStreamUrl: '',
  radioName: 'Rádio da Igreja',
  radioTagline: '',
  radioLive: false,
  liveVideoUrl: '',
  pixKey: '',
  pixBeneficiary: '',
  bankInfo: '',
  address: '',
  whatsapp: '',
  instagram: '',
  youtube: '',
  serviceScheduleText: '',
};

export const INITIAL_EVENTS: Omit<ChurchEvent, 'createdAt' | 'updatedAt'>[] = [];

export const INITIAL_DEVOTIONALS: Omit<Devotional, 'createdAt' | 'updatedAt'>[] = [];

export const INITIAL_CAMPUSES: Omit<Campus, 'createdAt' | 'updatedAt'>[] = [];
