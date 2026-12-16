import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Highlighter,
  X,
} from "lucide-react";

interface BibleBook {
  name: string;
  testament: "Antigo Testamento" | "Novo Testamento";
  chapters: number;
  code: string;
}

type HighlightColor = "yellow" | "green" | "blue";

interface VerseHighlight {
  color: HighlightColor;
}

const BOOK_DATA: [
  string,
  "Antigo Testamento" | "Novo Testamento",
  number,
  string,
][] = [
  ["Gênesis", "Antigo Testamento", 50, "GEN"],
  ["Êxodo", "Antigo Testamento", 40, "EXO"],
  ["Levítico", "Antigo Testamento", 27, "LEV"],
  ["Números", "Antigo Testamento", 36, "NUM"],
  ["Deuteronômio", "Antigo Testamento", 34, "DEU"],
  ["Josué", "Antigo Testamento", 24, "JOS"],
  ["Juízes", "Antigo Testamento", 21, "JDG"],
  ["Rute", "Antigo Testamento", 4, "RUT"],
  ["1 Samuel", "Antigo Testamento", 31, "1SA"],
  ["2 Samuel", "Antigo Testamento", 24, "2SA"],
  ["1 Reis", "Antigo Testamento", 22, "1KI"],
  ["2 Reis", "Antigo Testamento", 25, "2KI"],
  ["1 Crônicas", "Antigo Testamento", 29, "1CH"],
  ["2 Crônicas", "Antigo Testamento", 36, "2CH"],
  ["Esdras", "Antigo Testamento", 10, "EZR"],
  ["Neemias", "Antigo Testamento", 13, "NEH"],
  ["Ester", "Antigo Testamento", 10, "EST"],
  ["Jó", "Antigo Testamento", 42, "JOB"],
  ["Salmos", "Antigo Testamento", 150, "PSA"],
  ["Provérbios", "Antigo Testamento", 31, "PRO"],
  ["Eclesiastes", "Antigo Testamento", 12, "ECC"],
  ["Cânticos", "Antigo Testamento", 8, "SNG"],
  ["Isaías", "Antigo Testamento", 66, "ISA"],
  ["Jeremias", "Antigo Testamento", 52, "JER"],
  ["Lamentações", "Antigo Testamento", 5, "LAM"],
  ["Ezequiel", "Antigo Testamento", 48, "EZK"],
  ["Daniel", "Antigo Testamento", 12, "DAN"],
  ["Oséias", "Antigo Testamento", 14, "HOS"],
  ["Joel", "Antigo Testamento", 3, "JOL"],
  ["Amós", "Antigo Testamento", 9, "AMO"],
  ["Obadias", "Antigo Testamento", 1, "OBA"],
  ["Jonas", "Antigo Testamento", 4, "JON"],
  ["Miquéias", "Antigo Testamento", 7, "MIC"],
  ["Naum", "Antigo Testamento", 3, "NAM"],
  ["Habacuque", "Antigo Testamento", 3, "HAB"],
  ["Sofonias", "Antigo Testamento", 3, "ZEP"],
  ["Ageu", "Antigo Testamento", 2, "HAG"],
  ["Zacarias", "Antigo Testamento", 14, "ZEC"],
  ["Malaquias", "Antigo Testamento", 4, "MAL"],
  ["Mateus", "Novo Testamento", 28, "MAT"],
  ["Marcos", "Novo Testamento", 16, "MRK"],
  ["Lucas", "Novo Testamento", 24, "LUK"],
  ["João", "Novo Testamento", 21, "JHN"],
  ["Atos", "Novo Testamento", 28, "ACT"],
  ["Romanos", "Novo Testamento", 16, "ROM"],
  ["1 Coríntios", "Novo Testamento", 16, "1CO"],
  ["2 Coríntios", "Novo Testamento", 13, "2CO"],
  ["Gálatas", "Novo Testamento", 6, "GAL"],
  ["Efésios", "Novo Testamento", 6, "EPH"],
  ["Filipenses", "Novo Testamento", 4, "PHP"],
  ["Colossenses", "Novo Testamento", 4, "COL"],
  ["1 Tessalonicenses", "Novo Testamento", 5, "1TH"],
  ["2 Tessalonicenses", "Novo Testamento", 3, "2TH"],
  ["1 Timóteo", "Novo Testamento", 6, "1TI"],
  ["2 Timóteo", "Novo Testamento", 4, "2TI"],
  ["Tito", "Novo Testamento", 3, "TIT"],
  ["Filemom", "Novo Testamento", 1, "PHM"],
  ["Hebreus", "Novo Testamento", 13, "HEB"],
  ["Tiago", "Novo Testamento", 5, "JAS"],
  ["1 Pedro", "Novo Testamento", 5, "1PE"],
  ["2 Pedro", "Novo Testamento", 3, "2PE"],
  ["1 João", "Novo Testamento", 5, "1JN"],
  ["2 João", "Novo Testamento", 1, "2JN"],
  ["3 João", "Novo Testamento", 1, "3JN"],
  ["Judas", "Novo Testamento", 1, "JUD"],
  ["Apocalipse", "Novo Testamento", 22, "REV"],
];

const BIBLE_BOOKS: BibleBook[] = BOOK_DATA.map(
  ([name, testament, chapters, code]) => ({
    name,
    testament,
    chapters,
    code,
  }),
);

export const BibleView: React.FC = () => {
  const [bookName, setBookName] = useState("Gênesis");
  const [chapter, setChapter] = useState(1);
  const [chapterHtml, setChapterHtml] = useState("");
  const [baseChapterHtml, setBaseChapterHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [fontSize, setFontSize] = useState(() => {
    const saved = localStorage.getItem("bible-font-size");
    return saved ? Number(saved) : 18;
  });

  const [highlights, setHighlights] = useState<Record<string, VerseHighlight>>(
    () => {
      try {
        const saved = localStorage.getItem("bible-highlights-v1");
        return saved ? JSON.parse(saved) : {};
      } catch {
        return {};
      }
    },
  );

  const [selectedVerse, setSelectedVerse] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("bible-font-size", String(fontSize));
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem("bible-highlights-v1", JSON.stringify(highlights));
  }, [highlights]);

  const decreaseFont = () => {
    setFontSize((size) => Math.max(14, size - 2));
  };

  const increaseFont = () => {
    setFontSize((size) => Math.min(30, size + 2));
  };

  const selectedBook = useMemo(
    () => BIBLE_BOOKS.find((book) => book.name === bookName) ?? BIBLE_BOOKS[0],
    [bookName],
  );

  // Carrega o capítulo bíblico
  useEffect(() => {
    let active = true;

    async function loadChapter() {
      setLoading(true);
      setError("");
      setChapterHtml("");
      setBaseChapterHtml("");
      setSelectedVerse(null);

      try {
        const code = selectedBook.code;

        const chapterNumber =
          bookName === "Salmos"
            ? String(chapter).padStart(3, "0")
            : String(chapter).padStart(2, "0");

        const fileName = `${code}${chapterNumber}.htm`;
        const url = `${import.meta.env.BASE_URL}biblia/${fileName}`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Não foi possível carregar ${fileName}`);
        }

        const html = await response.text();
        const parser = new DOMParser();
        const documentHtml = parser.parseFromString(html, "text/html");
        const main = documentHtml.querySelector(".main");

        if (!main) {
          throw new Error("O conteúdo do capítulo não foi encontrado.");
        }

        main
          .querySelectorAll(".tnav, .footnote, .copyright, script, style")
          .forEach((element) => element.remove());

        // Agrupa cada número e seu texto em um único elemento
        const markers = Array.from(
          main.querySelectorAll<HTMLElement>(".verse[id]"),
        );

        markers.forEach((marker) => {
          const parent = marker.parentNode;
          if (!parent) return;

          const wrapper = documentHtml.createElement("span");
          wrapper.className = "verse-content";
          wrapper.dataset.verse = marker.id;

          parent.insertBefore(wrapper, marker);
          wrapper.appendChild(marker);

          while (wrapper.nextSibling) {
            const next = wrapper.nextSibling;

            if (
              next.nodeType === 1 &&
              (next as Element).classList.contains("verse")
            ) {
              break;
            }

            wrapper.appendChild(next);
          }
        });

        if (active) {
          setBaseChapterHtml(main.innerHTML);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Erro ao carregar a Bíblia.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadChapter();

    return () => {
      active = false;
    };
  }, [bookName, chapter, selectedBook.code]);

  // Aplica novamente as cores salvas ao capítulo
  useEffect(() => {
    if (!baseChapterHtml) {
      setChapterHtml("");
      return;
    }

    const parser = new DOMParser();
    const documentHtml = parser.parseFromString(baseChapterHtml, "text/html");

    const colors: Record<HighlightColor, string> = {
      yellow: "rgba(250, 204, 21, 0.40)",
      green: "rgba(74, 222, 128, 0.35)",
      blue: "rgba(96, 165, 250, 0.35)",
    };

    documentHtml
      .querySelectorAll<HTMLElement>(".verse-content[data-verse]")
      .forEach((verse) => {
        const key = `${bookName}|${chapter}|${verse.dataset.verse}`;
        const highlight = highlights[key];

        if (highlight) {
          verse.style.backgroundColor = colors[highlight.color];
          verse.style.borderRadius = "5px";
          verse.style.padding = "2px 3px";
        }
      });

    setChapterHtml(documentHtml.body.innerHTML);
  }, [baseChapterHtml, highlights, bookName, chapter]);

  const changeBook = (name: string) => {
    setBookName(name);
    setChapter(1);
  };

  const changeChapter = (nextChapter: number) => {
    setChapter(Math.min(selectedBook.chapters, Math.max(1, nextChapter)));
  };

  // Seleciona a cor para o versículo escolhido
  const applyHighlight = (color: HighlightColor) => {
    if (!selectedVerse) return;

    const key = `${bookName}|${chapter}|${selectedVerse}`;

    setHighlights((current) => ({
      ...current,
      [key]: { color },
    }));

    setSelectedVerse(null);
  };

  // Remove o destaque do versículo
  const removeHighlight = () => {
    if (!selectedVerse) return;

    const key = `${bookName}|${chapter}|${selectedVerse}`;

    setHighlights((current) => {
      const updated = { ...current };
      delete updated[key];
      return updated;
    });

    setSelectedVerse(null);
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-slate-100 p-3 text-slate-800">
            <BookOpen className="h-6 w-6" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Bíblia Sagrada
            </p>

            <h2 className="text-2xl font-semibold text-slate-900">
              Bíblia Livre
            </h2>

            <p className="text-sm text-slate-500 mt-1">BLIVRE · edição 2018</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">
              Livro bíblico
            </span>

            <select
              value={bookName}
              onChange={(event) => changeBook(event.target.value)}
              className="w-full min-h-12 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            >
              <optgroup label="Antigo Testamento">
                {BIBLE_BOOKS.filter(
                  (book) => book.testament === "Antigo Testamento",
                ).map((book) => (
                  <option key={book.name} value={book.name}>
                    {book.name}
                  </option>
                ))}
              </optgroup>

              <optgroup label="Novo Testamento">
                {BIBLE_BOOKS.filter(
                  (book) => book.testament === "Novo Testamento",
                ).map((book) => (
                  <option key={book.name} value={book.name}>
                    {book.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <div className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Capítulo</span>

            <div className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-300 px-3">
              <button
                type="button"
                aria-label="Capítulo anterior"
                disabled={chapter === 1}
                onClick={() => changeChapter(chapter - 1)}
                className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="flex-1 text-center text-sm font-semibold text-slate-900">
                {chapter} de {selectedBook.chapters}
              </span>

              <button
                type="button"
                aria-label="Próximo capítulo"
                disabled={chapter === selectedBook.chapters}
                onClick={() => changeChapter(chapter + 1)}
                className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">
            Escolha um capítulo de {selectedBook.name}
          </p>

          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
            {Array.from(
              { length: selectedBook.chapters },
              (_, index) => index + 1,
            ).map((number) => (
              <button
                type="button"
                key={number}
                onClick={() => setChapter(number)}
                aria-pressed={chapter === number}
                className={`min-h-10 rounded-lg border text-sm font-medium transition-colors ${
                  chapter === number
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {number}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="mb-5 border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Bíblia Livre · BLIVRE
            </p>

            <h3 className="mt-1 text-xl font-semibold text-slate-900">
              {selectedBook.name} — Capítulo {chapter}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              Tamanho da letra
            </span>

            <button
              type="button"
              onClick={decreaseFont}
              disabled={fontSize <= 14}
              title="Diminuir letra"
              className="h-9 w-9 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 disabled:opacity-30"
            >
              <Minus size={16} />
            </button>

            <span className="min-w-8 text-center text-sm font-semibold text-slate-700">
              {fontSize}
            </span>

            <button
              type="button"
              onClick={increaseFont}
              disabled={fontSize >= 30}
              title="Aumentar letra"
              className="h-9 w-9 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100 disabled:opacity-30"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {selectedVerse && (
          <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Versículo {selectedVerse.replace("V", "")} selecionado
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Escolha uma cor para destacar este versículo.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedVerse(null)}
                title="Fechar"
                className="rounded-lg p-2 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              <button
                type="button"
                onClick={() => applyHighlight("yellow")}
                className="rounded-lg border border-yellow-300 bg-yellow-200 px-4 py-2 text-sm font-semibold text-yellow-900 hover:bg-yellow-300"
              >
                Amarelo
              </button>

              <button
                type="button"
                onClick={() => applyHighlight("green")}
                className="rounded-lg border border-green-300 bg-green-200 px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-300"
              >
                Verde
              </button>

              <button
                type="button"
                onClick={() => applyHighlight("blue")}
                className="rounded-lg border border-blue-300 bg-blue-200 px-4 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-300"
              >
                Azul
              </button>

              <button
                type="button"
                onClick={removeHighlight}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Remover cor
              </button>
            </div>
          </div>
        )}

        {loading && (
          <p className="py-8 text-center text-slate-500">
            Carregando capítulo...
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {!loading && !error && chapterHtml && (
          <article
            style={{ fontSize: `${fontSize}px` }}
            onClick={(event) => {
              const target = event.target as HTMLElement;
              const verse = target.closest<HTMLElement>(
                ".verse-content[data-verse]",
              );

              if (verse?.dataset.verse) {
                setSelectedVerse(verse.dataset.verse);
              }
            }}
            className="leading-relaxed text-slate-800 cursor-pointer [&_.verse]:font-bold [&_.chapterlabel]:mb-4 [&_.chapterlabel]:text-xl [&_.mt]:mb-4 [&_.mt]:text-lg [&_.mt]:font-semibold"
            dangerouslySetInnerHTML={{ __html: chapterHtml }}
          />
        )}

        {!loading && !error && chapterHtml && (
          <p className="mt-5 border-t border-slate-200 pt-3 text-xs text-slate-500">
            <Highlighter className="inline h-4 w-4 mr-1" />
            Toque em um versículo para escolher uma cor de destaque.
          </p>
        )}
      </div>
    </section>
  );
};
