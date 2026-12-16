import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Database,
  Edit3,
  Heart,
  Landmark,
  MapPin,
  Palette,
  Pause,
  Play,
  Plus,
  Radio,
  Save,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { useChurch } from '../context/ChurchContext';
import {
  BLUEPRINT_LIMITS,
  type Campus,
  type ChurchConfig,
  type ChurchEvent,
  type CredentialStatus,
  type Devotional,
  type EventCategory,
  HERO_FALLBACK_IMAGE,
  type MemberRole,
  THEME_PALETTES,
  type ThemeColorKey,
} from '../types/church';

export type AdminSection =
  | 'identity'
  | 'radio'
  | 'giving'
  | 'events'
  | 'devotionals'
  | 'campuses'
  | 'members'
  | 'prayers'
  | 'admins';

interface AdminDashboardViewProps {
  initialSection?: AdminSection;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  initialSection = 'identity',
}) => {
  const {
    user,
    isAdmin,
    isMasterAdmin,
    config,
    isConfigFromDb,
    theme,
    events,
    devotionals,
    campuses,
    prayerRequests,
    allMembers,
    admins,
    loginWithGoogle,
    saveChurchConfig,
    seedInitialContent,
    importInitialDevotionals,
    saveEvent,
    deleteEvent,
    saveDevotional,
    deleteDevotional,
    saveCampus,
    deleteCampus,
    updatePrayerStatus,
    adminUpdateMember,
    addAdminUser,
    removeAdminUser,
    isRadioPlaying,
    isRadioBuffering,
    radioError,
    toggleRadio,
  } = useChurch();

  const [section, setSection] = useState<AdminSection>(initialSection);
  const [formConfig, setFormConfig] = useState<ChurchConfig>(config);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configFeedback, setConfigFeedback] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [importingDevotionals, setImportingDevotionals] = useState(false);

  // Event editor state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState<EventCategory>('Culto');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('19:30');
  const [eventLocation, setEventLocation] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventFeatured, setEventFeatured] = useState(false);
  const [eventPublished, setEventPublished] = useState(true);

  // Devotional editor state
  const [editingDevId, setEditingDevId] = useState<string | null>(null);
  const [devTitle, setDevTitle] = useState('');
  const [devAuthor, setDevAuthor] = useState('');
  const [devScripture, setDevScripture] = useState('');
  const [devContent, setDevContent] = useState('');
  const [devVideoUrl, setDevVideoUrl] = useState('');
  const [devDateLabel, setDevDateLabel] = useState('Hoje');
  const [devPublished, setDevPublished] = useState(true);

  // Campus editor state
  const [editingCampusId, setEditingCampusId] = useState<string | null>(null);
  const [campusName, setCampusName] = useState('');
  const [campusLeader, setCampusLeader] = useState('');
  const [campusAddress, setCampusAddress] = useState('');
  const [campusSchedule, setCampusSchedule] = useState('');
  const [campusWhatsapp, setCampusWhatsapp] = useState('');
  const [campusActive, setCampusActive] = useState(true);

  // Members search
  const [memberSearch, setMemberSearch] = useState('');

  // Prayer pastoral notes draft
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // New Admin form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('Secretaria');
  const [adminFeedback, setAdminFeedback] = useState<string | null>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    setFormConfig(config);
  }, [config]);

  if (!user) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-lg mx-auto text-center space-y-5">
        <Shield className="w-10 h-10 text-slate-800 mx-auto" />
        <h1 className="text-2xl font-semibold text-slate-900">
          Login do Administrador
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Faça login com sua conta Google de administrador para editar todos os textos, cores, URL do streaming de rádio, agenda, devocionais, membros e pedidos de oração.
        </p>
        <button
          onClick={loginWithGoogle}
          style={{ backgroundColor: theme.primary }}
          className="px-6 py-3 rounded-xl text-white text-sm font-medium hover:opacity-95 transition-opacity min-h-[44px]"
        >
          Entrar como Administrador (Google)
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-lg mx-auto space-y-4">
        <div className="flex items-center gap-3 text-slate-900">
          <Shield className="w-6 h-6 shrink-0" />
          <h1 className="text-xl font-semibold">Acesso Restrito à Administração</h1>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Você está conectado como <strong>{user.email}</strong>, que atualmente tem perfil de membro. Para liberar o acesso administrativo a esta conta, o administrador principal pode adicionar o seu UID abaixo na aba Equipe Admin:
        </p>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 break-all">
          UID: {user.uid}
        </div>
      </div>
    );
  }

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigFeedback(null);
    try {
      await saveChurchConfig(formConfig);
      setConfigFeedback('Alterações salvas e publicadas para toda a igreja.');
    } catch (err) {
      setConfigFeedback(err instanceof Error ? err.message : 'Erro ao salvar configurações.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialContent();
      setConfigFeedback('Banco de dados inicializado com os dados padrão.');
    } finally {
      setSeeding(false);
    }
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventTitle('');
    setEventCategory('Culto');
    setEventDate('');
    setEventTime('19:30');
    setEventLocation('');
    setEventDescription('');
    setEventFeatured(false);
    setEventPublished(true);
  };

  const startEditEvent = (ev: ChurchEvent) => {
    setEditingEventId(ev.id);
    setEventTitle(ev.title);
    setEventCategory(ev.category);
    setEventDate(ev.dateLabel);
    setEventTime(ev.timeLabel);
    setEventLocation(ev.location);
    setEventDescription(ev.description);
    setEventFeatured(ev.featured);
    setEventPublished(ev.published);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveEvent(
      {
        id: editingEventId ?? '',
        title: eventTitle,
        category: eventCategory,
        dateLabel: eventDate,
        timeLabel: eventTime,
        location: eventLocation,
        description: eventDescription,
        featured: eventFeatured,
        published: eventPublished,
        sortOrder: events.length + 1,
      },
      !editingEventId
    );
    resetEventForm();
  };

  const resetDevForm = () => {
    setEditingDevId(null);
    setDevTitle('');
    setDevAuthor(config.pastorName);
    setDevScripture('');
    setDevContent('');
    setDevVideoUrl('');
    setDevDateLabel('Hoje');
    setDevPublished(true);
  };

  const startEditDev = (dev: Devotional) => {
    setEditingDevId(dev.id);
    setDevTitle(dev.title);
    setDevAuthor(dev.author);
    setDevScripture(dev.scripture);
    setDevContent(dev.content);
    setDevVideoUrl(dev.videoUrl);
    setDevDateLabel(dev.dateLabel);
    setDevPublished(dev.published);
  };

  const handleSaveDev = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveDevotional(
      {
        id: editingDevId ?? '',
        title: devTitle,
        author: devAuthor,
        scripture: devScripture,
        content: devContent,
        videoUrl: devVideoUrl,
        dateLabel: devDateLabel,
        published: devPublished,
      },
      !editingDevId
    );
    resetDevForm();
  };

  const resetCampusForm = () => {
    setEditingCampusId(null);
    setCampusName('');
    setCampusLeader('');
    setCampusAddress('');
    setCampusSchedule('');
    setCampusWhatsapp('');
    setCampusActive(true);
  };

  const startEditCampus = (camp: Campus) => {
    setEditingCampusId(camp.id);
    setCampusName(camp.name);
    setCampusLeader(camp.leader);
    setCampusAddress(camp.address);
    setCampusSchedule(camp.schedule);
    setCampusWhatsapp(camp.whatsapp);
    setCampusActive(camp.active);
  };

  const handleSaveCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCampus(
      {
        id: editingCampusId ?? '',
        name: campusName,
        leader: campusLeader,
        address: campusAddress,
        schedule: campusSchedule,
        whatsapp: campusWhatsapp,
        active: campusActive,
      },
      !editingCampusId
    );
    resetCampusForm();
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminFeedback(null);
    try {
      await addAdminUser(newAdminUid, newAdminEmail, newAdminName, newAdminRole);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      setAdminFeedback('Administrador adicionado com sucesso.');
    } catch (err) {
      setAdminFeedback(err instanceof Error ? err.message : 'Erro ao adicionar administrador.');
    }
  };

  const navItems: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
    { id: 'identity', label: 'Identidade & Textos', icon: <Palette className="w-4 h-4" /> },
    { id: 'radio', label: 'Rádio & Streaming', icon: <Radio className="w-4 h-4" /> },
    { id: 'giving', label: 'PIX & Finanças', icon: <Landmark className="w-4 h-4" /> },
    { id: 'events', label: 'Agenda & Cultos', icon: <Calendar className="w-4 h-4" /> },
    { id: 'devotionals', label: 'Palavra & Estudos', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'campuses', label: 'Congregações', icon: <MapPin className="w-4 h-4" /> },
    { id: 'members', label: 'Membros & Carteirinhas', icon: <Users className="w-4 h-4" /> },
    { id: 'prayers', label: 'Pedidos de Oração', icon: <Heart className="w-4 h-4" /> },
    ...(isMasterAdmin
      ? [{ id: 'admins' as const, label: 'Equipe Admin', icon: <Shield className="w-4 h-4" /> }]
      : []),
  ];

  const filteredMembers = allMembers.filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.credentialCode.toLowerCase().includes(q)
    );
  });

  return (
    <div className="church-page church-admin space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Painel do Administrador · {user.email}
          </p>
          <h1 className="text-3xl font-semibold text-slate-900 mt-1">
            Gerenciar Todo o Aplicativo
          </h1>
        </div>

        {!isConfigFromDb && (
          <button
            onClick={handleSeed}
            disabled={seeding}
            style={{ backgroundColor: theme.primary }}
            className="px-4 py-2.5 rounded-xl text-white text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Database className="w-4 h-4" />
            <span>{seeding ? 'Publicando...' : 'Publicar Conteúdo Inicial no Banco'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                style={active ? { backgroundColor: theme.primary, color: '#FFFFFF' } : undefined}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 text-left min-h-[40px] ${
                  active ? '' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {(section === 'identity' || section === 'radio' || section === 'giving') && (
            <form
              onSubmit={handleSaveConfig}
              className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              {section === 'identity' && (
                <>
                  <div className="border-b border-slate-100 pb-4">
                    <h2 className="text-xl font-semibold text-slate-900">
                      Identidade, Cores e Textos da Igreja
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Altere o nome, paleta visual, versículo, boas-vindas e contatos exibidos para todos os membros.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Nome da Igreja *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={BLUEPRINT_LIMITS.CHURCH_NAME_MAX}
                        value={formConfig.churchName}
                        onChange={(e) => setFormConfig({ ...formConfig, churchName: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Pastor Responsável
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.PASTOR_NAME_MAX}
                        value={formConfig.pastorName}
                        onChange={(e) => setFormConfig({ ...formConfig, pastorName: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Subtítulo / Slogan
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.TAGLINE_MAX}
                        value={formConfig.tagline}
                        onChange={(e) => setFormConfig({ ...formConfig, tagline: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Mensagem de Boas-Vindas (Tela Inicial)
                      </label>
                      <textarea
                        rows={3}
                        maxLength={BLUEPRINT_LIMITS.WELCOME_MESSAGE_MAX}
                        value={formConfig.welcomeMessage}
                        onChange={(e) => setFormConfig({ ...formConfig, welcomeMessage: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-2">
                        Cor Principal do Aplicativo
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        {(Object.keys(THEME_PALETTES) as ThemeColorKey[]).map((key) => {
                          const p = THEME_PALETTES[key];
                          const selected = formConfig.themeColor === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setFormConfig({ ...formConfig, themeColor: key })}
                              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium min-h-[40px] ${
                                selected ? 'border-slate-900 bg-slate-50 text-slate-900' : 'border-slate-200 text-slate-700'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full shrink-0"
                                style={{ backgroundColor: p.primary }}
                              />
                              <span>{p.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        URL da Foto de Capa do Templo (opcional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={BLUEPRINT_LIMITS.URL_MAX}
                          value={formConfig.heroImageUrl}
                          onChange={(e) => setFormConfig({ ...formConfig, heroImageUrl: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => setFormConfig({ ...formConfig, heroImageUrl: HERO_FALLBACK_IMAGE })}
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                        >
                          Usar Padrão
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Versículo em Destaque
                      </label>
                      <textarea
                        rows={2}
                        maxLength={BLUEPRINT_LIMITS.VERSE_TEXT_MAX}
                        value={formConfig.verseText}
                        onChange={(e) => setFormConfig({ ...formConfig, verseText: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Referência Bíblica
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.VERSE_REF_MAX}
                        value={formConfig.verseReference}
                        onChange={(e) => setFormConfig({ ...formConfig, verseReference: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Resumo de Horários dos Cultos
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.SCHEDULE_TEXT_MAX}
                        value={formConfig.serviceScheduleText}
                        onChange={(e) => setFormConfig({ ...formConfig, serviceScheduleText: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Endereço da Sede
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.ADDRESS_MAX}
                        value={formConfig.address}
                        onChange={(e) => setFormConfig({ ...formConfig, address: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        WhatsApp Oficial (somente números com DDI)
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.WHATSAPP_MAX}
                        value={formConfig.whatsapp}
                        onChange={(e) => setFormConfig({ ...formConfig, whatsapp: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Instagram
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.SOCIAL_MAX}
                        value={formConfig.instagram}
                        onChange={(e) => setFormConfig({ ...formConfig, instagram: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Canal do YouTube
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.SOCIAL_MAX}
                        value={formConfig.youtube}
                        onChange={(e) => setFormConfig({ ...formConfig, youtube: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>
                  </div>
                </>
              )}

              {section === 'radio' && (
                <>
                  <div className="border-b border-slate-100 pb-4">
                    <h2 className="text-xl font-semibold text-slate-900">
                      Configuração da Rádio Streaming & Vídeo Ao Vivo
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Adicione aqui a URL do streaming de áudio da rádio da sua igreja (Icecast, Shoutcast, MP3 ou AAC HTTPS).
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-900 mb-1.5">
                        URL do Streaming de Rádio (Audio Stream URL) *
                      </label>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.URL_MAX}
                        value={formConfig.radioStreamUrl}
                        onChange={(e) => setFormConfig({ ...formConfig, radioStreamUrl: e.target.value })}
                        placeholder="https://servidor-da-radio.com.br:8000/stream"
                        className="w-full px-3.5 py-3 text-sm border border-slate-300 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        Dica: Use preferencialmente endereço HTTPS direto do fluxo de áudio (MP3/AAC) para compatibilidade no Android, iOS Safari e Windows.
                      </p>
                    </div>

                    {/* Quick Radio Stream Test */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs">
                        <p className="font-semibold text-slate-900">Teste do Player de Rádio</p>
                        <p className="text-slate-500 mt-0.5">
                          Salve as alterações abaixo e clique em testar para validar o áudio ao vivo.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={toggleRadio}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-100 min-h-[40px]"
                      >
                        {isRadioBuffering ? (
                          <span>Conectando...</span>
                        ) : isRadioPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pausar Teste</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Testar Streaming Salvo</span>
                          </>
                        )}
                      </button>
                    </div>

                    {radioError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                        {radioError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1.5">
                          Nome da Rádio
                        </label>
                        <input
                          type="text"
                          maxLength={BLUEPRINT_LIMITS.RADIO_NAME_MAX}
                          value={formConfig.radioName}
                          onChange={(e) => setFormConfig({ ...formConfig, radioName: e.target.value })}
                          placeholder="Rádio Esperança Web"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1.5">
                          Slogan / Programa Atual
                        </label>
                        <input
                          type="text"
                          maxLength={BLUEPRINT_LIMITS.RADIO_TAGLINE_MAX}
                          value={formConfig.radioTagline}
                          onChange={(e) => setFormConfig({ ...formConfig, radioTagline: e.target.value })}
                          placeholder="Louvor e Palavra 24h"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formConfig.radioLive}
                        onChange={(e) => setFormConfig({ ...formConfig, radioLive: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      <span className="text-xs font-medium text-slate-800">
                        Exibir status “No ar 24 horas” no aplicativo dos membros
                      </span>
                    </label>

                    <div className="pt-2 border-t border-slate-100">
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        URL da Transmissão de Culto em Vídeo (YouTube Live / Link)
                      </label>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.URL_MAX}
                        value={formConfig.liveVideoUrl}
                        onChange={(e) => setFormConfig({ ...formConfig, liveVideoUrl: e.target.value })}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                </>
              )}

              {section === 'giving' && (
                <>
                  <div className="border-b border-slate-100 pb-4">
                    <h2 className="text-xl font-semibold text-slate-900">
                      Dízimos, Ofertas e Chave PIX
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Configure a chave PIX oficial e os dados bancários da igreja.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Chave PIX (CNPJ, E-mail, Telefone ou Aleatória)
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.PIX_KEY_MAX}
                        value={formConfig.pixKey}
                        onChange={(e) => setFormConfig({ ...formConfig, pixKey: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Nome do Favorecido / Igreja
                      </label>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.PIX_BENEFICIARY_MAX}
                        value={formConfig.pixBeneficiary}
                        onChange={(e) => setFormConfig({ ...formConfig, pixBeneficiary: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Dados Bancários Completos
                      </label>
                      <textarea
                        rows={3}
                        maxLength={BLUEPRINT_LIMITS.BANK_INFO_MAX}
                        value={formConfig.bankInfo}
                        onChange={(e) => setFormConfig({ ...formConfig, bankInfo: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono text-xs"
                      />
                    </div>
                  </div>
                </>
              )}

              {configFeedback && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{configFeedback}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingConfig}
                  style={{ backgroundColor: theme.primary }}
                  className="px-6 py-3 rounded-xl text-white text-sm font-medium inline-flex items-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-50 min-h-[44px]"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingConfig ? 'Salvando...' : 'Salvar Todas as Configurações'}</span>
                </button>
              </div>
            </form>
          )}

          {/* EVENTS CRUD */}
          {section === 'events' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveEvent}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingEventId ? 'Editar Evento / Culto' : 'Adicionar Novo Culto ou Evento'}
                  </h2>
                  {editingEventId && (
                    <button
                      type="button"
                      onClick={resetEventForm}
                      className="text-xs text-slate-500 hover:text-slate-900"
                    >
                      Cancelar edição
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Título *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.EVENT_TITLE_MAX}
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      placeholder="Ex.: Culto de Celebração"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Categoria</label>
                    <select
                      value={eventCategory}
                      onChange={(e) => setEventCategory(e.target.value as EventCategory)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
                    >
                      {(['Culto', 'Ensino', 'Jovens', 'Célula', 'Conferência', 'Ação Social'] as EventCategory[]).map(
                        (c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Dia / Data *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.DATE_LABEL_MAX}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      placeholder="Ex.: Domingo ou 25 de Outubro"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Horário *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.TIME_LABEL_MAX}
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      placeholder="19:30"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Local *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.LOCATION_MAX}
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                      placeholder="Templo Sede"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Descrição</label>
                    <textarea
                      rows={2}
                      maxLength={BLUEPRINT_LIMITS.EVENT_DESC_MAX}
                      value={eventDescription}
                      onChange={(e) => setEventDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={eventFeatured}
                      onChange={(e) => setEventFeatured(e.target.checked)}
                    />
                    <span>Destacar evento</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={eventPublished}
                      onChange={(e) => setEventPublished(e.target.checked)}
                    />
                    <span>Publicado na agenda</span>
                  </label>
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: theme.primary }}
                  className="px-5 py-2.5 rounded-xl text-white text-xs font-medium inline-flex items-center gap-2 min-h-[40px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingEventId ? 'Salvar Alterações' : 'Publicar Evento'}</span>
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {events.map((ev) => (
                  <div key={ev.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{ev.title}</p>
                      <p className="text-xs text-slate-500">
                        {ev.category} · {ev.dateLabel} às {ev.timeLabel} · {ev.published ? 'Publicado' : 'Rascunho'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => startEditEvent(ev)}
                        className="p-2 text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200"
                        aria-label="Editar evento"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => void deleteEvent(ev.id)}
                        className="p-2 text-slate-600 hover:text-rose-600 rounded-lg border border-slate-200"
                        aria-label="Excluir evento"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DEVOTIONALS CRUD */}
          {section === 'devotionals' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-2">
                <h2 className="text-sm font-semibold text-blue-950">Pacote de 30 devocionais bíblicos</h2>
                <p className="text-xs text-blue-900 leading-relaxed">Conteúdo original preparado com referências bíblicas, reflexão contextual e oração. A importação adiciona somente os documentos que ainda não existem e não substitui seus conteúdos atuais.</p>
                <button
                  type="button"
                  disabled={importingDevotionals}
                  onClick={async () => {
                    setImportingDevotionals(true);
                    setConfigFeedback(null);
                    try {
                      const count = await importInitialDevotionals();
                      setConfigFeedback(count > 0 ? `${count} devocionais bíblicos importados com sucesso.` : 'Os 30 devocionais já existem; nenhum conteúdo foi duplicado.');
                    } catch (error) {
                      setConfigFeedback(error instanceof Error ? error.message : 'Não foi possível importar os devocionais.');
                    } finally {
                      setImportingDevotionals(false);
                    }
                  }}
                  style={{ backgroundColor: theme.primary }}
                  className="px-4 py-2.5 rounded-xl text-white text-xs font-medium disabled:opacity-60 min-h-[40px]"
                >
                  {importingDevotionals ? 'Importando...' : 'Importar 30 devocionais bíblicos'}
                </button>
                {configFeedback && <p className="text-xs text-blue-950" role="status">{configFeedback}</p>}
              </div>
              <form
                onSubmit={handleSaveDev}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingDevId ? 'Editar Devocional' : 'Publicar Novo Devocional / Palavra'}
                  </h2>
                  {editingDevId && (
                    <button
                      type="button"
                      onClick={resetDevForm}
                      className="text-xs text-slate-500 hover:text-slate-900"
                    >
                      Cancelar edição
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Título *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.DEVOTIONAL_TITLE_MAX}
                      value={devTitle}
                      onChange={(e) => setDevTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Autor *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.AUTHOR_MAX}
                      value={devAuthor}
                      onChange={(e) => setDevAuthor(e.target.value)}
                      placeholder={config.pastorName}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Referência Bíblica *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.SCRIPTURE_MAX}
                      value={devScripture}
                      onChange={(e) => setDevScripture(e.target.value)}
                      placeholder="Ex.: Salmos 91:1-2"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Data / Rótulo *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.DATE_STR_MAX}
                      value={devDateLabel}
                      onChange={(e) => setDevDateLabel(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Link de Vídeo (opcional)</label>
                    <input
                      type="url"
                      maxLength={BLUEPRINT_LIMITS.URL_MAX}
                      value={devVideoUrl}
                      onChange={(e) => setDevVideoUrl(e.target.value)}
                      placeholder="https://youtube.com/..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Texto da Mensagem *</label>
                    <textarea
                      rows={5}
                      required
                      maxLength={BLUEPRINT_LIMITS.DEVOTIONAL_CONTENT_MAX}
                      value={devContent}
                      onChange={(e) => setDevContent(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={devPublished}
                    onChange={(e) => setDevPublished(e.target.checked)}
                  />
                  <span>Publicado para os membros</span>
                </label>

                <button
                  type="submit"
                  style={{ backgroundColor: theme.primary }}
                  className="px-5 py-2.5 rounded-xl text-white text-xs font-medium inline-flex items-center gap-2 min-h-[40px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingDevId ? 'Salvar Devocional' : 'Publicar Devocional'}</span>
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {devotionals.map((dev) => (
                  <div key={dev.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{dev.title}</p>
                      <p className="text-xs text-slate-500">
                        {dev.scripture} · {dev.author} · {dev.published ? 'Publicado' : 'Rascunho'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => startEditDev(dev)}
                        className="p-2 text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200"
                        aria-label="Editar devocional"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => void deleteDevotional(dev.id)}
                        className="p-2 text-slate-600 hover:text-rose-600 rounded-lg border border-slate-200"
                        aria-label="Excluir devocional"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CAMPUSES CRUD */}
          {section === 'campuses' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveCampus}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingCampusId ? 'Editar Congregação / Célula' : 'Adicionar Congregação ou Célula'}
                  </h2>
                  {editingCampusId && (
                    <button
                      type="button"
                      onClick={resetCampusForm}
                      className="text-xs text-slate-500 hover:text-slate-900"
                    >
                      Cancelar edição
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Nome do Local *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.CAMPUS_NAME_MAX}
                      value={campusName}
                      onChange={(e) => setCampusName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Líder / Pastor *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.AUTHOR_MAX}
                      value={campusLeader}
                      onChange={(e) => setCampusLeader(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Endereço *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.CAMPUS_ADDRESS_MAX}
                      value={campusAddress}
                      onChange={(e) => setCampusAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Horários *</label>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.CAMPUS_SCHEDULE_MAX}
                      value={campusSchedule}
                      onChange={(e) => setCampusSchedule(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">WhatsApp</label>
                    <input
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.WHATSAPP_MAX}
                      value={campusWhatsapp}
                      onChange={(e) => setCampusWhatsapp(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={campusActive}
                    onChange={(e) => setCampusActive(e.target.checked)}
                  />
                  <span>Ativa no diretório público</span>
                </label>

                <button
                  type="submit"
                  style={{ backgroundColor: theme.primary }}
                  className="px-5 py-2.5 rounded-xl text-white text-xs font-medium inline-flex items-center gap-2 min-h-[40px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingCampusId ? 'Salvar Congregação' : 'Adicionar Congregação'}</span>
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {campuses.map((camp) => (
                  <div key={camp.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{camp.name}</p>
                      <p className="text-xs text-slate-500">
                        {camp.leader} · {camp.schedule}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => startEditCampus(camp)}
                        className="p-2 text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200"
                        aria-label="Editar congregação"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => void deleteCampus(camp.id)}
                        className="p-2 text-slate-600 hover:text-rose-600 rounded-lg border border-slate-200"
                        aria-label="Excluir congregação"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MEMBERS MANAGEMENT */}
          {section === 'members' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    Membros & Validação de Carteirinhas
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {allMembers.length} cadastros sincronizados
                  </p>
                </div>
                <input
                  type="search"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Buscar nome, e-mail ou código..."
                  className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl w-full sm:w-64"
                />
              </div>

              {filteredMembers.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  Nenhum membro cadastrado ainda. Quando um membro preencher a ficha na aba Carteirinha, aparecerá aqui.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredMembers.map((member) => (
                    <div key={member.uid} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{member.fullName}</span>
                          <span className="text-xs font-mono text-slate-500">{member.credentialCode}</span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {member.email} · {member.phone || 'Sem telefone'} · {member.campusName}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={member.memberRole}
                          onChange={(e) =>
                            void adminUpdateMember(member.uid, { memberRole: e.target.value as MemberRole })
                          }
                          aria-label={`Cargo de ${member.fullName}`}
                          className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                        >
                          {(['Membro', 'Diácono', 'Presbítero', 'Evangelista', 'Pastor', 'Líder'] as MemberRole[]).map(
                            (r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            )
                          )}
                        </select>

                        <select
                          value={member.credentialStatus}
                          onChange={(e) =>
                            void adminUpdateMember(member.uid, {
                              credentialStatus: e.target.value as CredentialStatus,
                            })
                          }
                          aria-label={`Status da carteirinha de ${member.fullName}`}
                          className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                        >
                          <option value="pending">Pendente</option>
                          <option value="active">Credencial Ativa</option>
                          <option value="inactive">Inativa</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PRAYERS MANAGEMENT */}
          {section === 'prayers' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-semibold text-slate-900">
                  Gestão de Pedidos de Oração
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Inclui pedidos confidenciais enviados apenas à liderança pastoral.
                </p>
              </div>

              {prayerRequests.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">Nenhum pedido de oração recebido ainda.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {prayerRequests.map((req) => (
                    <div key={req.id} className="py-5 space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>
                          <strong className="text-slate-900">{req.authorName}</strong>
                          {req.isPrivate ? ' · Confidencial' : ' · Mural Público'}
                          {' · '}
                          {req.status === 'prayed' ? 'Orado' : req.status === 'archived' ? 'Arquivado' : 'Pendente'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800">{req.requestText}</p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          maxLength={BLUEPRINT_LIMITS.PASTORAL_NOTE_MAX}
                          value={noteDrafts[req.id] ?? req.pastoralNote}
                          onChange={(e) => setNoteDrafts({ ...noteDrafts, [req.id]: e.target.value })}
                          placeholder="Escreva uma resposta pastoral opcional..."
                          className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl"
                        />
                        <button
                          onClick={() =>
                            void updatePrayerStatus(req.id, 'prayed', noteDrafts[req.id] ?? req.pastoralNote)
                          }
                          style={{ backgroundColor: theme.primary }}
                          className="px-4 py-2 rounded-xl text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Marcar Orado & Responder</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADMINS DELEGATION */}
          {section === 'admins' && isMasterAdmin && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddAdmin}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <div className="border-b border-slate-100 pb-3">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Autorizar Outro Administrador / Secretaria
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Você é o Administrador Principal ({user.email}). Informe o UID exibido na conta da pessoa para conceder acesso total ao painel.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">UID do Usuário *</label>
                    <input
                      type="text"
                      required
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">E-mail Google *</label>
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Nome Completo *</label>
                    <input
                      type="text"
                      required
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Função</label>
                    <input
                      type="text"
                      value={newAdminRole}
                      onChange={(e) => setNewAdminRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                {adminFeedback && (
                  <p className="text-xs text-slate-700">{adminFeedback}</p>
                )}

                <button
                  type="submit"
                  style={{ backgroundColor: theme.primary }}
                  className="px-5 py-2.5 rounded-xl text-white text-xs font-medium inline-flex items-center gap-2 min-h-[40px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Administrador</span>
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                {admins.map((a) => (
                  <div key={a.uid} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{a.displayName}</p>
                      <p className="text-xs text-slate-500">
                        {a.email} · {a.roleLabel}
                      </p>
                    </div>
                    <button
                      onClick={() => void removeAdminUser(a.uid)}
                      className="p-2 text-slate-600 hover:text-rose-600 rounded-lg border border-slate-200"
                      aria-label="Remover administrador"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
