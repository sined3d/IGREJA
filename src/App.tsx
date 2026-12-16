import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  Home,
  LogOut,
  Moon,
  Pause,
  Play,
  QrCode,
  Radio,
  Sun,
  Tv,
} from "lucide-react";
import { ChurchProvider, useChurch } from "./context/ChurchContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { type AppTab, HomeView } from "./components/HomeView";
import { RadioPlayerView } from "./components/RadioPlayerView";
import { TVView } from "./components/TVView";
import { AgendaView } from "./components/AgendaView";
import { DevotionalsView } from "./components/DevotionalsView";
import { PrayerView } from "./components/PrayerView";
import { MemberCardView } from "./components/MemberCardView";
import {
  AdminDashboardView,
  type AdminSection,
} from "./components/AdminDashboardView";
import { OfflineBanner, PWAInstallButton } from "./components/PWAInstallBanner";

const AppShell: React.FC = () => {
  const {
    user,
    isAdmin,
    config,
    theme,
    loadingData,
    loginWithGoogle,
    logout,
    isRadioPlaying,
    isRadioBuffering,
    toggleRadio,
  } = useChurch();

  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [adminSection, setAdminSection] = useState<AdminSection>("identity");
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("church-theme-mode") === "dark";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("church-theme-mode", darkMode ? "dark" : "light");
  }, [darkMode]);

  const openAdminAt = (section: AdminSection) => {
    setAdminSection(section);
    setActiveTab("admin");
  };

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Do not render the app with placeholder/legacy identity while Firestore
  // is resolving the current church configuration.
  if (loadingData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FAF9F6] text-slate-700">
        <div
          className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-slate-700 animate-spin"
          aria-hidden="true"
        />
        <p className="text-sm font-medium">Carregando informações da igreja…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900 pb-20 md:pb-0">
      <OfflineBanner />

      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (4-5 concise nav links) — Zone 3 (1 primary CTA) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => handleTabChange("home")}
            className="flex items-center gap-2 min-w-0 flex-1 md:flex-none text-left"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo-igreja-3.png`}
              alt="Logo da igreja"
              className="w-9 h-9 md:w-10 md:h-10 object-contain shrink-0"
            />

            <span className="font-display font-semibold tracking-tight text-white text-[11px] sm:text-xs md:text-sm leading-tight whitespace-normal">
              {config.churchName}
            </span>
          </button>

          {/* Zone 2: 5 concise single-line text links on desktop */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              onClick={() => handleTabChange("home")}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "home"
                  ? "text-slate-900 underline underline-offset-8 decoration-2"
                  : ""
              }`}
            >
              Início
            </button>
            <button
              onClick={() => handleTabChange("radio")}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "radio"
                  ? "text-slate-900 underline underline-offset-8 decoration-2"
                  : ""
              }`}
            >
              Rádio & Ao Vivo
            </button>
            <button
              onClick={() => handleTabChange("tv")}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "tv"
                  ? "text-slate-900 underline underline-offset-8 decoration-2"
                  : ""
              }`}
            >
              TV da Igreja
            </button>
            <button
              onClick={() => handleTabChange("agenda")}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "agenda"
                  ? "text-slate-900 underline underline-offset-8 decoration-2"
                  : ""
              }`}
            >
              Agenda
            </button>
            <button
              onClick={() => handleTabChange("word")}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "word"
                  ? "text-slate-900 underline underline-offset-8 decoration-2"
                  : ""
              }`}
            >
              Palavra
            </button>
            <button
              onClick={() => handleTabChange("prayer")}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === "prayer"
                  ? "text-slate-900 underline underline-offset-8 decoration-2"
                  : ""
              }`}
            >
              Oração
            </button>
          </nav>

          {/* Zone 3: 1 primary contextual action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((current) => !current)}
              aria-label={darkMode ? "Ativar modo claro" : "Ativar modo escuro"}
              title={darkMode ? "Ativar modo claro" : "Ativar modo escuro"}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white hover:bg-white/15 transition-colors shrink-0"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {isAdmin ? (
              <button
                onClick={() => openAdminAt("identity")}
                style={{ backgroundColor: theme.primary }}
                className="px-4 py-2 text-xs font-medium text-white rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Painel Admin
              </button>
            ) : user ? (
              <button
                onClick={() => handleTabChange("member")}
                style={{ backgroundColor: theme.primary }}
                className="px-4 py-2 text-xs font-medium text-white rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Minha Carteirinha
              </button>
            ) : (
              <button
                onClick={() => handleTabChange("admin")}
                style={{ backgroundColor: theme.primary }}
                className="px-4 py-2 text-xs font-medium text-white rounded-xl hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Entrar / Admin
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {activeTab === "home" && <HomeView onNavigate={handleTabChange} />}
        {activeTab === "radio" && (
          <RadioPlayerView onGoToAdminRadio={() => openAdminAt("radio")} />
        )}
        {activeTab === "tv" && <TVView />}
        {activeTab === "agenda" && <AgendaView />}
        {activeTab === "word" && <DevotionalsView />}
        {activeTab === "prayer" && <PrayerView />}
        {activeTab === "member" && <MemberCardView />}
        {activeTab === "admin" && (
          <AdminDashboardView initialSection={adminSection} />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 hidden md:block">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-800">
              {config.churchName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{config.address}</span>
            <span aria-hidden="true">·</span>
            <span>{config.instagram}</span>
          </div>

          <div className="flex items-center gap-3">
            <PWAInstallButton variant="compact" />
            <button
              onClick={() => handleTabChange("member")}
              className="hover:text-slate-900 transition-colors"
            >
              Carteirinha & Dízimos
            </button>
            <button
              onClick={() => handleTabChange("admin")}
              className="hover:text-slate-900 transition-colors"
            >
              Área Administrativa
            </button>
            {user ? (
              <button
                onClick={() => void logout()}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            ) : (
              <button
                onClick={() => void loginWithGoogle()}
                className="font-medium text-slate-800 hover:text-slate-900"
              >
                Entrar com Google
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Desktop Floating Mini Radio Controller (Only visible while playing/buffering) */}
      {(isRadioPlaying || isRadioBuffering) && activeTab !== "radio" && (
        <div className="hidden md:flex fixed bottom-5 right-6 z-40 items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-lg">
          <button
            onClick={toggleRadio}
            style={{ backgroundColor: theme.primary }}
            aria-label={isRadioPlaying ? "Pausar rádio" : "Tocar rádio"}
            className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
          >
            {isRadioPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => handleTabChange("radio")}
            className="text-left pr-2"
          >
            <p className="text-xs font-semibold text-slate-900 leading-tight">
              {config.radioName || "Rádio Web"}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {isRadioBuffering ? "Conectando..." : "Transmitindo ao vivo"}
            </p>
          </button>
        </div>
      )}

      {/* Mobile Bottom Thumb-Zone Navigation (52px top + 60px bottom <= 15% mobile height) */}
      <nav
        aria-label="Navegação principal"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-6 items-center h-[60px]">
          {[
            { id: "home" as const, label: "Início", icon: Home },
            { id: "radio" as const, label: "Rádio", icon: Radio },
            { id: "tv" as const, label: "TV", icon: Tv },
            { id: "agenda" as const, label: "Agenda", icon: Calendar },
            { id: "word" as const, label: "Palavra", icon: BookOpen },
            { id: "member" as const, label: "Membro", icon: QrCode },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className="flex flex-col items-center justify-center h-full min-w-[44px]"
                style={active ? { color: theme.primary } : { color: "#64748B" }}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-tight mt-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ChurchProvider>
        <AppShell />
      </ChurchProvider>
    </ErrorBoundary>
  );
}
