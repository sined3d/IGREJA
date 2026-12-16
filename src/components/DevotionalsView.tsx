import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, BookText, Check, Share2, Video } from "lucide-react";
import { BibleView } from "./BibleView";
import { useChurch } from "../context/ChurchContext";
import { DEVOTIONAL_COVER_IMAGE } from "../types/church";

// Converte os formatos possíveis do Firestore para milissegundos sem alterar os dados.
const getCreatedAtMillis = (value: unknown): number => {
  if (value && typeof value === "object") {
    const timestamp = value as { toMillis?: () => number; seconds?: number };
    if (typeof timestamp.toMillis === "function") return timestamp.toMillis();
    if (typeof timestamp.seconds === "number") return timestamp.seconds * 1000;
  }
  if (value instanceof Date) return value.getTime();
  return 0;
};

const getLocalDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDayNumber = (date: Date): number =>
  Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );

export const DevotionalsView: React.FC = () => {
  const { devotionals, config } = useChurch();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [activeTab, setActiveTab] = useState<"devotional" | "bible">(
    "devotional",
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [todayKey, setTodayKey] = useState(() => getLocalDateKey(new Date()));

  // Mantém a data atualizada mesmo quando o aplicativo fica aberto durante a virada do dia.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const nextKey = getLocalDateKey(new Date());
      setTodayKey((current) => (current === nextKey ? current : nextKey));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Ao virar o dia, volta automaticamente para o conteúdo diário, não para uma leitura antiga.
  useEffect(() => {
    setSelectedId(null);
  }, [todayKey]);

  // A ordem é determinística: data de criação crescente e ID como critério de desempate.
  const orderedDevotionals = useMemo(
    () =>
      [...devotionals].sort((a, b) => {
        const difference =
          getCreatedAtMillis(a.createdAt) - getCreatedAtMillis(b.createdAt);
        return difference || a.id.localeCompare(b.id);
      }),
    [devotionals],
  );

  const today = useMemo(() => {
    const [year, month, day] = todayKey.split("-").map(Number);
    return new Date(year, month - 1, day);
  }, [todayKey]);

  const dailyIndex = orderedDevotionals.length
    ? ((getDayNumber(today) % orderedDevotionals.length) +
        orderedDevotionals.length) %
      orderedDevotionals.length
    : 0;
  const dailyDevotional = orderedDevotionals[dailyIndex];
  const active =
    (selectedId && orderedDevotionals.find((d) => d.id === selectedId)) ||
    dailyDevotional;
  const isShowingToday = !selectedId || selectedId === dailyDevotional?.id;
  const formattedToday = today.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleShare = async (
    title: string,
    scripture: string,
    content: string,
    id: string,
  ) => {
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

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Conteúdo da Palavra"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "devotional"}
          onClick={() => setActiveTab("devotional")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${activeTab === "devotional" ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
        >
          <BookOpen className="h-4 w-4" /> Devocional do dia
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "bible"}
          onClick={() => setActiveTab("bible")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${activeTab === "bible" ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
        >
          <BookText className="h-4 w-4" /> Bíblia online ACF
        </button>
      </div>

      {activeTab === "bible" ? (
        <BibleView />
      ) : orderedDevotionals.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
          Nenhum devocional publicado ainda.
        </div>
      ) : (
        <div className="space-y-5">
          {dailyDevotional && (
            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                    Devocional de hoje
                  </p>
                  <p className="text-sm text-amber-900 mt-1 capitalize">
                    {formattedToday}
                  </p>
                </div>
                {!isShowingToday && (
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-amber-900 border border-amber-200 hover:bg-amber-100"
                  >
                    Voltar ao devocional de hoje
                  </button>
                )}
              </div>
              <h2 className="mt-3 text-xl font-semibold text-slate-900">
                {dailyDevotional.title}
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                {dailyDevotional.scripture} · {dailyDevotional.author}
              </p>
            </section>
          )}

          <div className="space-y-5">
            {/* Histórico de devocionais */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setShowHistory((current) => !current)}
                className="w-full flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <span>Devocionais anteriores</span>
                <span>{showHistory ? "− Ocultar" : "+ Ver histórico"}</span>
              </button>

              {showHistory && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {orderedDevotionals
                    .filter((dev) => dev.id !== dailyDevotional?.id)
                    .map((dev) => (
                      <button
                        key={dev.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(dev.id);
                          setShowHistory(false);
                        }}
                        className="w-full text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-400"
                      >
                        <p className="text-xs text-slate-500">
                          {dev.dateLabel} · {dev.scripture}
                        </p>
                        <h3 className="text-sm font-semibold text-slate-900 mt-2">
                          {dev.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {dev.author}
                        </p>
                      </button>
                    ))}

                  {orderedDevotionals.filter(
                    (dev) => dev.id !== dailyDevotional?.id,
                  ).length === 0 && (
                    <p className="text-sm text-slate-500">
                      Ainda não existem devocionais anteriores.
                    </p>
                  )}
                </div>
              )}
            </div>
            {/* Reading Pane */}
            {active && (
              <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="aspect-[16/7] w-full bg-slate-100 relative">
                  <img
                    src={`${import.meta.env.BASE_URL}capa-devocional.png`}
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
                      onClick={() =>
                        handleShare(
                          active.title,
                          active.scripture,
                          active.content,
                          active.id,
                        )
                      }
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
        </div>
      )}
    </div>
  );
};
