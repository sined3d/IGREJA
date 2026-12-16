import React, { useEffect, useMemo, useState } from "react";
import { CalendarPlus, MapPin, MessageCircle, Search } from "lucide-react";
import { useChurch } from "../context/ChurchContext";
import { type ChurchEvent, type EventCategory } from "../types/church";

const CATEGORIES: ("Todos" | EventCategory)[] = [
  "Todos",
  "Culto",
  "Ensino",
  "Jovens",
  "Célula",
  "Conferência",
  "Ação Social",
];

function downloadEventICS(event: ChurchEvent, churchName: string) {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const dt = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T190000Z`;
  const dtEnd = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T210000Z`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${churchName}//Agenda//PT`,
    "BEGIN:VEVENT",
    `UID:${event.id}@igreja.app`,
    `DTSTAMP:${dt}`,
    `DTSTART:${dt}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${event.title} — ${churchName}`,
    `LOCATION:${event.location}`,
    `DESCRIPTION:${event.dateLabel} às ${event.timeLabel} - ${event.description}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export const AgendaView: React.FC = () => {
  const { events, campuses, config, theme } = useChurch();
  const [selectedCategory, setSelectedCategory] = useState<
    "Todos" | EventCategory
  >("Todos");
  const [search, setSearch] = useState("");

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      const matchCat =
        selectedCategory === "Todos" || ev.category === selectedCategory;
      const matchQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [events, selectedCategory, search]);

  return (
    <div className="church-page space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Programação Oficial
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
            Agenda, Cultos e Congregações
          </h1>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar culto ou local..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={
                active
                  ? { backgroundColor: theme.primary, color: "#FFFFFF" }
                  : undefined
              }
              className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                active
                  ? ""
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Events List */}
      <section className="space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
            Nenhum evento encontrado com o filtro atual.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEvents.map((ev) => (
              <article
                key={ev.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      <strong className="font-semibold text-slate-800">
                        {ev.category}
                      </strong>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="tabular-nums">{ev.dateLabel}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">
                        {ev.timeLabel}
                      </span>
                    </span>
                    {ev.featured && (
                      <span className="text-xs font-semibold text-amber-700">
                        Destaque
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-semibold text-slate-900">
                    {ev.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {ev.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{ev.location}</span>
                  </span>
                  <button
                    onClick={() => downloadEventICS(ev, config.churchName)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800 hover:text-slate-900 whitespace-nowrap shrink-0 py-1.5 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>Salvar na Agenda</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Campuses & Cell Groups */}
      <section className="space-y-5 pt-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            Congregações, Campos e Células
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Encontre um ponto de encontro perto da sua casa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {campuses.map((campus) => (
            <div
              key={campus.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  {campus.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Liderança: {campus.leader}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed pt-1">
                  {campus.address}
                </p>
                <p className="text-xs font-medium text-slate-700">
                  {campus.schedule}
                </p>
              </div>
              {campus.whatsapp && (
                <a
                  href={`https://wa.me/${campus.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors min-h-[40px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Falar pelo WhatsApp</span>
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
