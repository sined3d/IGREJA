import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Church,
  PlayCircle,
  Radio,
  Tv,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import Hls from "hls.js";
import { useChurch } from "../context/ChurchContext";

function getYouTubeEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    let videoId = "";

    if (host === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] || "";
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v") || "";
      } else if (
        url.pathname.startsWith("/live/") ||
        url.pathname.startsWith("/embed/") ||
        url.pathname.startsWith("/shorts/")
      ) {
        videoId = url.pathname.split("/").filter(Boolean)[1] || "";
      }
    }

    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return null;
    }

    return `https://www.youtube.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}

export const TVView: React.FC = () => {
  const { config, theme } = useChurch();

  const videoUrl = config.liveVideoUrl?.trim() || "";
  const videoRef = useRef<HTMLVideoElement>(null);

  const [videoError, setVideoError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const youtubeUrl = useMemo(
    () => (videoUrl ? getYouTubeEmbedUrl(videoUrl) : null),
    [videoUrl],
  );

  const isIpgoChannel = useMemo(() => {
    try {
      const url = new URL(videoUrl);
      const host = url.hostname.replace(/^www\./, "");

      return host === "ipgotv.net.br" && url.pathname.startsWith("/tv/gmovies");
    } catch {
      return false;
    }
  }, [videoUrl]);

  const isHls = useMemo(() => {
    try {
      return new URL(videoUrl).pathname.toLowerCase().endsWith(".m3u8");
    } catch {
      return false;
    }
  }, [videoUrl]);

  const isDirectVideo = useMemo(() => {
    try {
      return /\.(mp4|webm|ogg)$/i.test(new URL(videoUrl).pathname);
    } catch {
      return false;
    }
  }, [videoUrl]);

  const isValidUrl = useMemo(() => {
    try {
      const url = new URL(videoUrl);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }, [videoUrl]);

  useEffect(() => {
    setVideoError(false);
  }, [videoUrl, reloadKey]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !videoUrl || (!isHls && !isDirectVideo)) {
      return;
    }

    let hls: Hls | null = null;

    if (isHls && Hls.isSupported()) {
      hls = new Hls();

      hls.loadSource(videoUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setVideoError(true);
          hls?.destroy();
        }
      });
    } else if (isHls && video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = videoUrl;
    } else if (isDirectVideo) {
      video.src = videoUrl;
    } else {
      setVideoError(true);
    }

    return () => {
      hls?.destroy();
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [videoUrl, isHls, isDirectVideo, reloadKey]);

  const handleRetry = () => {
    setVideoError(false);
    setReloadKey((value) => value + 1);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Cabeçalho da TV */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 sm:p-10 text-white shadow-xl"
        style={{
          background: `linear-gradient(135deg, ${theme.primary}, #10264f 68%, #07152e)`,
        }}
      >
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-50">
              <Tv className="h-4 w-4" />
              CANAL OFICIAL
            </span>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              TV {config.churchName || "O Espírito Santo Cura"}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
              Um espaço para acompanhar os cultos, mensagens, eventos e a
              programação especial da nossa igreja.
            </p>
          </div>

          <div className="hidden shrink-0 rounded-2xl border border-white/15 bg-white/10 p-5 sm:block">
            <Tv className="h-16 w-16 text-white" strokeWidth={1.3} />
          </div>
        </div>
      </section>

      {/* Player de transmissão */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-lg">
        <div className="relative aspect-video w-full bg-black">
          {!videoUrl ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,_#1e3a63_0%,_#0b1830_58%,_#050b16_100%)] px-5 text-center text-white">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-lg">
                <PlayCircle
                  className="h-12 w-12 text-white"
                  strokeWidth={1.4}
                />
              </div>

              <div className="space-y-2">
                <span className="rounded-full bg-amber-300/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200">
                  Em breve
                </span>

                <h2 className="text-xl font-bold sm:text-2xl">
                  Nossa TV estará no ar em breve!
                </h2>

                <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-300">
                  Estamos preparando o canal de televisão da igreja.
                </p>
              </div>
            </div>
          ) : !isValidUrl ||
            (!youtubeUrl && !isIpgoChannel && !isHls && !isDirectVideo) ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-5 text-center text-white">
              <AlertCircle className="h-12 w-12 text-amber-300" />

              <h2 className="text-xl font-bold">
                Endereço de transmissão inválido
              </h2>

              <p className="text-sm text-slate-300">
                Verifique a URL cadastrada no painel administrador.
              </p>
            </div>
          ) : videoError ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-5 text-center text-white">
              <AlertCircle className="h-12 w-12 text-amber-300" />

              <h2 className="text-xl font-bold">
                Não foi possível carregar a transmissão
              </h2>

              <p className="text-sm text-slate-300">
                Verifique se o vídeo está disponível e tente novamente.
              </p>

              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900"
              >
                <RefreshCw className="h-4 w-4" />
                Tentar novamente
              </button>
            </div>
          ) : youtubeUrl ? (
            <iframe
              key={reloadKey}
              src={youtubeUrl}
              title="TV do Templo Evangélico O Espírito Santo Cura"
              className="absolute inset-0 h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : isIpgoChannel ? (
            <iframe
              key={reloadKey}
              src={videoUrl}
              title="Gospel Movies Channel - IPGO TV"
              className="absolute inset-0 h-full w-full border-0"
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <video
              ref={videoRef}
              key={reloadKey}
              className="h-full w-full"
              controls
              autoPlay
              playsInline
              onError={() => setVideoError(true)}
            />
          )}
        </div>

        {/* Rodapé do player */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-white/10 bg-slate-900 px-4 py-4 text-xs font-medium text-slate-300 sm:text-sm">
          <span className="inline-flex items-center gap-2">
            <Radio className="h-4 w-4 text-blue-300" />
            Cultos ao vivo
          </span>

          <span className="inline-flex items-center gap-2">
            <Church className="h-4 w-4 text-blue-300" />
            Programação da igreja
          </span>

          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-blue-300" />
            Eventos especiais
          </span>
        </div>
      </section>

      {/* Informação da programação */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
        <h3 className="font-semibold text-slate-900">
          Canal oficial da igreja
        </h3>

        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          Acompanhe nossas transmissões, cultos e conteúdos especiais
          diretamente pelo aplicativo.
        </p>
      </div>
    </div>
  );
};
