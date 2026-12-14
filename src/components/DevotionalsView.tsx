import React, { useState } from 'react';
import { BookOpen, Check, Share2, Video } from 'lucide-react';
import { useChurch } from '../context/ChurchContext';
import { DEVOTIONAL_COVER_IMAGE } from '../types/church';

export const DevotionalsView: React.FC = () => {
  const { devotionals, config } = useChurch();
  const [selectedId, setSelectedId] = useState<string>(devotionals[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const active = devotionals.find((d) => d.id === selectedId) ?? devotionals[0];

  const handleShare = async (title: string, scripture: string, content: string, id: string) => {
    const text = `${title} (${scripture})\n\n${content}\n\n— ${config.churchName}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="church-page space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">Alimento Diário</p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
          Palavra Pastoral & Devocionais
        </h1>
      </div>

      {devotionals.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          Nenhum devocional publicado ainda.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Article list */}
          <div className="lg:col-span-4 space-y-3">
            {devotionals.map((dev) => {
              const isSelected = active?.id === dev.id;
              return (
                <button
                  key={dev.id}
                  onClick={() => setSelectedId(dev.id)}
                  className={`w-full text-left p-5 rounded-2xl border transition-colors ${
                    isSelected
                      ? 'bg-white border-slate-900'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{dev.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dev.scripture}</span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 mt-1.5 line-clamp-2">
                    {dev.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-2">{dev.author}</p>
                </button>
              );
            })}
          </div>

          {/* Reading Pane */}
          {active && (
            <article className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="aspect-[16/7] w-full bg-slate-100 relative">
                <img
                  src={DEVOTIONAL_COVER_IMAGE}
                  alt={active.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-10 space-y-6">
                <div className="space-y-3 border-b border-slate-100 pb-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <BookOpen className="w-4 h-4" />
                    <span>{active.scripture}</span>
                    <span aria-hidden="true">·</span>
                    <span>{active.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{active.author}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 text-balance">
                    {active.title}
                  </h2>
                </div>

                <div className="text-base text-slate-700 leading-[1.75] whitespace-pre-line max-w-[68ch]">
                  {active.content}
                </div>

                <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <button
                    onClick={() => handleShare(active.title, active.scripture, active.content, active.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-50 min-h-[40px]"
                  >
                    {copiedId === active.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Texto copiado</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        <span>Compartilhar devocional</span>
                      </>
                    )}
                  </button>

                  {active.videoUrl && (
                    <a
                      href={active.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 min-h-[40px]"
                    >
                      <Video className="w-4 h-4" />
                      <span>Assistir pregação</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
};
