import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Heart,
  MapPin,
  Pause,
  Play,
  QrCode,
  Radio,
  Tv,
  Sparkles,
} from 'lucide-react';
import { useChurch } from '../context/ChurchContext';
import { HERO_FALLBACK_IMAGE } from '../types/church';
import { PWAInstallButton } from './PWAInstallBanner';

export type AppTab = 'home' | 'radio' | 'tv' | 'agenda' | 'word' | 'prayer' | 'member' | 'admin';

interface HomeViewProps {
  onNavigate: (tab: AppTab) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const {
    config,
    theme,
    events,
    devotionals,
    campuses,
    isAdmin,
    isRadioPlaying,
    isRadioBuffering,
    toggleRadio,
  } = useChurch();

  const heroImage = config.heroImageUrl.trim() || HERO_FALLBACK_IMAGE;
  const featuredEvents = events.slice(0, 3);
  const latestDevotional = devotionals[0];

  return (
    <div className="space-y-10">
      {/* Hero Asymmetric 2-Column Split */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span>Comunidade Cristã</span>
                <span aria-hidden="true">·</span>
                <span>{config.pastorName}</span>
                {config.address && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[220px]">{config.address}</span>
                  </>
                )}
              </div>

              <h1 className="text-3xl sm:text-5xl font-semibold text-slate-900 leading-[1.12] tracking-tight text-balance">
                {config.churchName}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {config.tagline}
              </p>

              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl pt-1">
                {config.welcomeMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('radio')}
                style={{ backgroundColor: theme.primary }}
                className="px-5 py-3 rounded-xl text-white text-sm font-medium inline-flex items-center gap-2.5 hover:opacity-95 transition-opacity min-h-[44px] whitespace-nowrap shrink-0"
              >
                <Radio className="w-4 h-4" />
                <span>Ouvir Rádio & Ao Vivo</span>
              </button>

              <button
                onClick={() => onNavigate('tv')}
                className="px-5 py-3 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 text-sm font-semibold inline-flex items-center gap-2 hover:bg-blue-100 transition-colors min-h-[44px] whitespace-nowrap shrink-0"
              >
                <Tv className="w-4 h-4" />
                <span>TV da Igreja</span>
              </button>

              <button
                onClick={() => onNavigate('member')}
                className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-medium inline-flex items-center gap-2 hover:bg-slate-50 transition-colors min-h-[44px] whitespace-nowrap shrink-0"
              >
                <QrCode className="w-4 h-4" />
                <span>Carteirinha & Dízimos</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => onNavigate('admin')}
                  className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium inline-flex items-center gap-2 hover:bg-slate-100 transition-colors min-h-[44px] whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Editar Igreja (Admin)</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-900">
            <img
              src={heroImage}
              alt={config.churchName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white space-y-1">
              <p className="text-xs font-medium text-white/80">Horários de Culto</p>
              <p className="text-sm font-medium leading-snug">
                {config.serviceScheduleText}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Quick Action Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Web Rádio</p>
              <h2 className="text-base font-semibold text-slate-900 mt-0.5 line-clamp-1">
                {config.radioName || 'Rádio da Igreja'}
              </h2>
            </div>
            <button
              onClick={toggleRadio}
              aria-label={isRadioPlaying ? 'Pausar rádio' : 'Tocar rádio'}
              style={{ backgroundColor: config.radioStreamUrl ? theme.primary : '#E2E8F0', color: config.radioStreamUrl ? '#FFFFFF' : '#475569' }}
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-opacity hover:opacity-90"
            >
              {isRadioPlaying || isRadioBuffering ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          </div>
          <button
            onClick={() => onNavigate('radio')}
            className="text-xs font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1.5"
          >
            <span>{isRadioPlaying ? 'Tocando agora · Abrir player' : 'Abrir player e transmissão'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={() => onNavigate('agenda')}
          className="bg-white border border-slate-200 rounded-2xl p-5 text-left flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Agenda & Cultos</p>
            <h2 className="text-base font-semibold text-slate-900 mt-0.5">
              {events.length} programações ativas
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-700 inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Ver horários e locais</span>
          </span>
        </button>

        <button
          onClick={() => onNavigate('prayer')}
          className="bg-white border border-slate-200 rounded-2xl p-5 text-left flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Intercessão</p>
            <h2 className="text-base font-semibold text-slate-900 mt-0.5">
              Pedidos de Oração
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-700 inline-flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5" />
            <span>Enviar pedido à pastoral</span>
          </span>
        </button>

        <button
          onClick={() => onNavigate('member')}
          className="bg-white border border-slate-200 rounded-2xl p-5 text-left flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Portal do Membro</p>
            <h2 className="text-base font-semibold text-slate-900 mt-0.5">
              Credencial Digital & PIX
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-700 inline-flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5" />
            <span>Acessar carteirinha</span>
          </span>
        </button>
      </section>

      {/* Verse of the Day & Latest Devotional Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-slate-500">Versículo em Destaque</p>
            <blockquote className="font-display text-xl sm:text-2xl text-slate-900 leading-relaxed">
              “{config.verseText}”
            </blockquote>
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{config.verseReference}</span>
            <span>{config.churchName}</span>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          {latestDevotional ? (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <BookOpen className="w-4 h-4" />
                  <span>Devocional</span>
                  <span aria-hidden="true">·</span>
                  <span>{latestDevotional.dateLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{latestDevotional.scripture}</span>
                </div>
                <h2 className="text-2xl font-semibold text-slate-900 text-balance">
                  {latestDevotional.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-4">
                  {latestDevotional.content}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">Por {latestDevotional.author}</span>
                <button
                  onClick={() => onNavigate('word')}
                  className="text-xs font-semibold text-slate-900 hover:underline inline-flex items-center gap-1.5"
                >
                  <span>Ler palavra completa</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="text-sm text-slate-500 py-8">
              Nenhum devocional publicado ainda. O administrador pode publicar pela aba Admin.
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Events + Campuses */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Próximos Cultos e Eventos</h2>
              <p className="text-xs text-slate-500 mt-0.5">Programação oficial atualizada pela secretaria</p>
            </div>
            <button
              onClick={() => onNavigate('agenda')}
              className="text-xs font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Ver todos
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {featuredEvents.map((ev) => (
              <div key={ev.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{ev.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{ev.dateLabel} às {ev.timeLabel}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{ev.title}</h3>
                  <p className="text-xs text-slate-500">{ev.location}</p>
                </div>
                <button
                  onClick={() => onNavigate('agenda')}
                  className="text-xs font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1 whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <span>Detalhes</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-semibold text-slate-900">Congregações & Células</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {campuses.length} locais ativos para comunhão
              </p>
            </div>
            <div className="space-y-4">
              {campuses.slice(0, 3).map((campus) => (
                <div key={campus.id} className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>{campus.name}</span>
                  </div>
                  <p className="text-xs text-slate-600 pl-6">{campus.address}</p>
                  <p className="text-xs text-slate-500 pl-6">{campus.schedule}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
            <p className="text-xs text-slate-600">
              Instale este aplicativo no Android, iPhone (iOS) ou Windows para acesso rápido à Rádio e à Carteirinha.
            </p>
            <PWAInstallButton variant="card" />
          </div>
        </div>
      </section>
    </div>
  );
};
