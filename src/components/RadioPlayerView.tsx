import React from 'react';
import {
  Calendar,
  ExternalLink,
  Headphones,
  HeartHandshake,
  Pause,
  Play,
  Radio,
  Settings,
  Volume2,
  VolumeX,
  Video,
} from 'lucide-react';
import { useChurch } from '../context/ChurchContext';
import { RADIO_COVER_IMAGE } from '../types/church';

interface RadioPlayerViewProps {
  onGoToAdminRadio: () => void;
}

export const RadioPlayerView: React.FC<RadioPlayerViewProps> = ({ onGoToAdminRadio }) => {
  const {
    config,
    theme,
    isAdmin,
    isRadioPlaying,
    isRadioBuffering,
    radioVolume,
    isRadioMuted,
    radioError,
    toggleRadio,
    setRadioVolume,
    toggleRadioMute,
  } = useChurch();

  const hasStream = Boolean(config.radioStreamUrl.trim());
  const hasVideo = Boolean(config.liveVideoUrl.trim());

  const getYoutubeEmbedUrl = (url: string): string | null => {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes('youtube.com')) {
        const v = parsed.searchParams.get('v');
        if (v) return `https://www.youtube.com/embed/${v}`;
        if (parsed.pathname.includes('/live/')) {
          const id = parsed.pathname.split('/live/')[1]?.split('/')[0];
          if (id) return `https://www.youtube.com/embed/${id}`;
        }
      }
      if (parsed.hostname === 'youtu.be') {
        const id = parsed.pathname.slice(1);
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
    } catch {
      return null;
    }
    return null;
  };

  const embedUrl = hasVideo ? getYoutubeEmbedUrl(config.liveVideoUrl) : null;

  return (
    <div className="church-page space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Transmissão da Igreja · Áudio e Vídeo
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 mt-1 text-balance">
            {config.radioName || 'Rádio Web da Igreja'}
          </h1>
        </div>
        {isAdmin && (
          <button
            onClick={onGoToAdminRadio}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Settings className="w-4 h-4" />
            <span>Editar URL da Rádio</span>
          </button>
        )}
      </div>

      {/* Main Web Radio Player */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 bg-slate-900 relative min-h-[240px]">
            <img
              src={RADIO_COVER_IMAGE}
              alt={config.radioName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <div className="flex items-center gap-2 text-xs font-medium text-white/90">
                {isRadioPlaying ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Transmitindo agora</span>
                  </>
                ) : config.radioLive ? (
                  <span>No ar 24 horas</span>
                ) : (
                  <span>Programação pausada</span>
                )}
              </div>
              <p className="text-lg font-semibold mt-1">{config.radioName}</p>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Radio className="w-4 h-4 text-slate-700" />
                <span>Web Rádio Oficial</span>
                <span aria-hidden="true">·</span>
                <span>Continua tocando enquanto você navega</span>
              </div>
              <h2 className="text-2xl font-semibold text-slate-900 text-balance">
                {config.radioTagline || 'Louvor, palavra e oração em tempo real'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                {hasStream
                  ? 'Ouça nossa programação diretamente do aplicativo no Android, iOS ou Windows sem interrupções ao trocar de página.'
                  : 'O administrador ainda não inseriu o endereço de streaming da rádio. Assim que a URL for salva no Painel Admin, o player reproduzirá imediatamente.'}
              </p>
            </div>

            {radioError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {radioError}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={toggleRadio}
                  disabled={!hasStream && !isRadioPlaying}
                  style={{ backgroundColor: hasStream ? theme.primary : '#94A3B8' }}
                  className="h-14 px-6 rounded-xl text-white font-medium text-sm inline-flex items-center gap-3 hover:opacity-95 transition-opacity disabled:cursor-not-allowed min-w-[168px] justify-center"
                >
                  {isRadioBuffering ? (
                    <span>Conectando...</span>
                  ) : isRadioPlaying ? (
                    <>
                      <Pause className="w-5 h-5" />
                      <span>Pausar Rádio</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      <span>Ouvir Agora</span>
                    </>
                  )}
                </button>

                {/* Real live equalizer bars only when actively playing */}
                {isRadioPlaying && (
                  <div className="flex items-end gap-1 h-6 px-2" aria-label="Áudio em reprodução">
                    <span className="w-1 bg-slate-800 rounded-full h-3 animate-bounce" />
                    <span className="w-1 bg-slate-800 rounded-full h-5 animate-bounce [animation-delay:120ms]" />
                    <span className="w-1 bg-slate-800 rounded-full h-4 animate-bounce [animation-delay:240ms]" />
                    <span className="w-1 bg-slate-800 rounded-full h-6 animate-bounce [animation-delay:360ms]" />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={toggleRadioMute}
                  aria-label={isRadioMuted ? 'Ativar som' : 'Silenciar'}
                  className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  {isRadioMuted || radioVolume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isRadioMuted ? 0 : radioVolume}
                  onChange={(e) => setRadioVolume(Number(e.target.value))}
                  aria-label="Volume da rádio"
                  className="w-28 accent-slate-900 cursor-pointer"
                />
                <span className="text-xs font-mono tabular-nums text-slate-500 w-9 text-right">
                  {Math.round((isRadioMuted ? 0 : radioVolume) * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Video Stream Section */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Video className="w-4 h-4" />
              <span>Cultos e Transmissões em Vídeo</span>
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mt-1">
              Transmissão de Culto Ao Vivo
            </h3>
          </div>
          {hasVideo && (
            <a
              href={config.liveVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4"
            >
              <span>Abrir transmissão externa</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {embedUrl ? (
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
            <iframe
              src={embedUrl}
              title="Transmissão ao vivo da igreja"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : hasVideo ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-700">
              Transmissão configurada para link externo: <span className="font-mono text-xs">{config.liveVideoUrl}</span>
            </p>
            <a
              href={config.liveVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: theme.primary }}
              className="px-4 py-2.5 rounded-xl text-white text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Assistir agora</span>
            </a>
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-medium text-slate-900">Nenhuma transmissão de vídeo ativa no momento</p>
              <p className="text-xs text-slate-500 mt-1">
                Horários habituais: {config.serviceScheduleText}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="w-4 h-4" />
                <span>Rádio 24h disponível acima</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>{config.youtube || 'YouTube Oficial'}</span>
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Listening note */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
          <h4 className="font-semibold text-slate-900">Compatibilidade Universal de Streaming</h4>
          <p className="text-xs leading-relaxed text-slate-600">
            Suporta URLs diretas de Icecast, Shoutcast, MP3, AAC e fluxos HTTPS de web rádios evangélicas configuradas pelo administrador.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
          <h4 className="font-semibold text-slate-900">Pedido de Louvor & Oração</h4>
          <p className="text-xs leading-relaxed text-slate-600">
            Envie seu pedido na aba Oração para que nossa equipe pastoral e intercessores apresentem sua família durante a programação.
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800 pt-1">
            <HeartHandshake className="w-4 h-4" />
            <span>Intercessão diária pela comunidade</span>
          </span>
        </div>
      </div>
    </div>
  );
};
