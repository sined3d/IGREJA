import React from 'react';
import { CalendarDays, Church, PlayCircle, Radio, Tv } from 'lucide-react';
import { useChurch } from '../context/ChurchContext';

/**
 * Página preparada para o futuro canal de TV da igreja.
 * Quando o serviço de streaming estiver contratado, o player poderá ser
 * conectado aqui usando a URL HLS (.m3u8) ou o player/iframe fornecido.
 */
export const TVView: React.FC = () => {
  const { config, theme } = useChurch();

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section
        className="relative overflow-hidden rounded-3xl p-6 sm:p-10 text-white shadow-xl"
        style={{ background: `linear-gradient(135deg, ${theme.primary}, #10264f 68%, #07152e)` }}
      >
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-50">
              <Tv className="h-4 w-4" /> CANAL OFICIAL
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">TV {config.churchName || 'O Espírito Santo Cura'}</h1>
            <p className="max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
              Um espaço para acompanhar os cultos, mensagens, eventos e a programação especial da nossa igreja.
            </p>
          </div>
          <div className="hidden shrink-0 rounded-2xl border border-white/15 bg-white/10 p-5 sm:block">
            <Tv className="h-16 w-16 text-white" strokeWidth={1.3} />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-lg">
        <div className="flex aspect-video flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,_#1e3a63_0%,_#0b1830_58%,_#050b16_100%)] px-5 text-center text-white">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-lg">
            <PlayCircle className="h-12 w-12 text-white" strokeWidth={1.4} />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-300/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200">
              <span className="h-2 w-2 rounded-full bg-amber-300" /> Em breve
            </span>
            <h2 className="text-xl font-bold sm:text-2xl">Nossa TV estará no ar em breve!</h2>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-300">
              Estamos preparando o canal de televisão da igreja. Assim que a transmissão estiver disponível, este espaço exibirá a programação ao vivo.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-white/10 bg-slate-900 px-4 py-4 text-xs font-medium text-slate-300 sm:text-sm">
          <span className="inline-flex items-center gap-2"><Radio className="h-4 w-4 text-blue-300" /> Cultos ao vivo</span>
          <span className="inline-flex items-center gap-2"><Church className="h-4 w-4 text-blue-300" /> Programação da igreja</span>
          <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-blue-300" /> Eventos especiais</span>
        </div>
      </section>

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
        <h3 className="font-semibold text-slate-900">Canal em preparação</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          Esta página já faz parte do aplicativo. Quando a igreja definir o serviço de streaming e fornecer o endereço da transmissão, será possível conectar o player sem precisar criar outra página.
        </p>
      </div>
    </div>
  );
};
