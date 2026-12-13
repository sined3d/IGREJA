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

export const HERO_FALLBACK_IMAGE = '/src/assets/images/church_hero_sanctuary_1797196481336.jpg';
export const RADIO_COVER_IMAGE = '/src/assets/images/church_radio_cover_1797196482370.jpg';
export const DEVOTIONAL_COVER_IMAGE = '/src/assets/images/church_devotional_bible_1797196482261.jpg';

export const DEFAULT_CHURCH_CONFIG: ChurchConfig = {
  churchName: 'Igreja Nova Esperança',
  tagline: 'Comunidade de fé, palavra viva e serviço à cidade',
  pastorName: 'Pr. Ricardo Santos',
  welcomeMessage:
    'Seja bem-vindo à nossa casa. Aqui você encontra cultos presenciais e ao vivo, devocionais diários, nossa web rádio 24 horas e um canal direto para caminhar em comunhão conosco.',
  heroImageUrl: HERO_FALLBACK_IMAGE,
  logoUrl: '',
  themeColor: 'navy',
  verseText: 'O Senhor é o meu pastor; nada me faltará. Ele me faz repousar em pastos verdejantes e me conduz a águas tranquilas.',
  verseReference: 'Salmos 23:1-2',
  radioStreamUrl: '',
  radioName: 'Rádio Esperança FM Web',
  radioTagline: 'Louvor, palavra e oração 24 horas no ar',
  radioLive: true,
  liveVideoUrl: '',
  pixKey: 'contato@igrejanovaesperanca.org.br',
  pixBeneficiary: 'Igreja Cristã Nova Esperança',
  bankInfo: 'Banco do Brasil · Ag. 0001 · C/C 12345-6 · CNPJ 00.000.000/0001-00',
  address: 'Av. das Nações Unidas, 1450 · Centro',
  whatsapp: '5511999999999',
  instagram: '@igrejanovaesperanca',
  youtube: '@igrejanovaesperanca',
  serviceScheduleText: 'Domingos 09h e 18h30 · Quartas 20h00 · Sábados Jovens 19h30',
};

export const INITIAL_EVENTS: Omit<ChurchEvent, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'culto-familia-domingo',
    title: 'Culto da Família & Ceia do Senhor',
    category: 'Culto',
    dateLabel: 'Domingo',
    timeLabel: '18:30',
    location: 'Templo Sede · Santuário Principal',
    description: 'Momento de adoração congregacional, ministração da Palavra e celebração da Santa Ceia com toda a família.',
    featured: true,
    published: true,
    sortOrder: 1,
  },
  {
    id: 'quarta-palavra-oracao',
    title: 'Quarta-Feira de Ensino & Oração',
    category: 'Ensino',
    dateLabel: 'Quarta-feira',
    timeLabel: '20:00',
    location: 'Templo Sede · Auditório Central',
    description: 'Estudo expositivo nas Escrituras seguido de clamor pela igreja, famílias e missões.',
    featured: false,
    published: true,
    sortOrder: 2,
  },
  {
    id: 'encontro-jovens-sabado',
    title: 'Rede de Jovens — Propósito & Chamado',
    category: 'Jovens',
    dateLabel: 'Sábado',
    timeLabel: '19:30',
    location: 'Espaço Conviver · Piso Superior',
    description: 'Noite de comunhão, louvor acústico e diálogo bíblico para jovens e universitários.',
    featured: false,
    published: true,
    sortOrder: 3,
  },
  {
    id: 'acao-social-mes',
    title: 'Mutirão Solidário & Cestas Básicas',
    category: 'Ação Social',
    dateLabel: 'Último Sábado',
    timeLabel: '09:00',
    location: 'Pátio da Igreja · Atendimento Comunitário',
    description: 'Distribuição de alimentos, atendimento fraterno e oração pelas famílias cadastradas do bairro.',
    featured: false,
    published: true,
    sortOrder: 4,
  },
];

export const INITIAL_DEVOTIONALS: Omit<Devotional, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'devocional-paz-que-excede',
    title: 'A paz que guarda o coração em tempos de pressa',
    author: 'Pr. Ricardo Santos',
    scripture: 'Filipenses 4:6-7',
    content:
      'A ansiedade nasce quando tentamos carregar sozinhos o peso do amanhã. Paulo nos convida a substituir a inquietação pela oração acompanhada de ações de graças. Quando entregamos nossos pedidos diante de Deus, Sua paz — que não depende das circunstâncias — monta guarda ao redor da nossa mente e do nosso coração em Cristo Jesus.',
    videoUrl: '',
    dateLabel: 'Hoje',
    published: true,
  },
  {
    id: 'devocional-mesa-preparada',
    title: 'Permanecer na videira gera frutos duradouros',
    author: 'Pra. Helena Oliveira',
    scripture: 'João 15:4-5',
    content:
      'Antes de produzir qualquer resultado visível, o ramo precisa apenas estar unido à seiva da videira. Nossa agenda espiritual não começa com ativismo, mas com permanência diária na Palavra e na comunhão com os irmãos.',
    videoUrl: '',
    dateLabel: 'Esta Semana',
    published: true,
  },
];

export const INITIAL_CAMPUSES: Omit<Campus, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'sede-centro',
    name: 'Templo Sede — Centro',
    leader: 'Pr. Ricardo Santos',
    address: 'Av. das Nações Unidas, 1450 · Centro',
    schedule: 'Domingos 09h e 18h30 · Quartas 20h00',
    whatsapp: '5511999999999',
    active: true,
  },
  {
    id: 'congregacao-zona-sul',
    name: 'Congregação Jardim das Oliveiras',
    leader: 'Ev. Marcos Almeida',
    address: 'Rua das Acácias, 312 · Zona Sul',
    schedule: 'Domingos 18h00 · Quintas 19h30',
    whatsapp: '5511988888888',
    active: true,
  },
  {
    id: 'celula-esperanca-norte',
    name: 'Célula Vida Nova — Zona Norte',
    leader: 'Dc. Camila & Rafael Ferreira',
    address: 'Rua Serra Dourada, 88 · Bairro Esperança',
    schedule: 'Terças-feiras às 20h00',
    whatsapp: '5511977777777',
    active: true,
  },
];
