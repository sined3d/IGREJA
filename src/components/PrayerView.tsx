import React, { useState } from 'react';
import { CheckCircle2, Clock, Heart, Lock, Send, Trash2 } from 'lucide-react';
import { useChurch } from '../context/ChurchContext';
import { BLUEPRINT_LIMITS } from '../types/church';

export const PrayerView: React.FC = () => {
  const {
    user,
    isAdmin,
    theme,
    prayerRequests,
    loginWithGoogle,
    submitPrayerRequest,
    deletePrayerRequest,
  } = useChurch();

  const [authorName, setAuthorName] = useState(user?.displayName ?? '');
  const [requestText, setRequestText] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestText.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await submitPrayerRequest(
        authorName.trim() || user?.displayName || 'Membro da Igreja',
        requestText.trim(),
        isPrivate
      );
      setRequestText('');
      setFeedback('Seu pedido de oração foi enviado com carinho para nossa equipe pastoral.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao enviar pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="church-page space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-slate-500">Intercessão & Cuidado Pastoral</p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
          Pedidos de Oração
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Enviar Pedido</h2>
            <p className="text-xs text-slate-500 mt-1">
              Você pode compartilhar no mural da igreja ou enviar de forma confidencial apenas aos pastores.
            </p>
          </div>

          {!user ? (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed">
                Entre com sua conta Google para enviar um pedido de oração e acompanhar a resposta pastoral.
              </p>
              <button
                onClick={loginWithGoogle}
                style={{ backgroundColor: theme.primary }}
                className="w-full py-3 px-4 rounded-xl text-white text-sm font-medium hover:opacity-95 transition-opacity min-h-[44px]"
              >
                Entrar com Google
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Seu nome
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.AUTHOR_MAX}
                  value={authorName || user.displayName || ''}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Ex.: Maria Clara"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Motivo da oração
                  </label>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {requestText.length}/{BLUEPRINT_LIMITS.PRAYER_TEXT_MAX}
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  maxLength={BLUEPRINT_LIMITS.PRAYER_TEXT_MAX}
                  value={requestText}
                  onChange={(e) => setRequestText(e.target.value)}
                  placeholder="Escreva seu pedido pela sua família, saúde, trabalho ou gratidão..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300"
                />
                <div className="text-xs">
                  <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Pedido confidencial (somente liderança)</span>
                  </span>
                  <p className="text-slate-500 mt-0.5">
                    Não aparecerá no mural público da congregação.
                  </p>
                </div>
              </label>

              {feedback && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  {feedback}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !requestText.trim()}
                style={{ backgroundColor: theme.primary }}
                className="w-full py-3 px-4 rounded-xl text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-50 min-h-[44px]"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Enviando...' : 'Enviar Pedido de Oração'}</span>
              </button>
            </form>
          )}
        </section>

        {/* Prayer Wall */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Mural de Intercessão</h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {prayerRequests.length} {prayerRequests.length === 1 ? 'pedido' : 'pedidos'}
            </span>
          </div>

          {prayerRequests.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500 space-y-2">
              <Heart className="w-6 h-6 text-slate-400 mx-auto" />
              <p>Seja o primeiro a compartilhar um motivo de oração hoje.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {prayerRequests.map((req) => {
                const canDelete = isAdmin || (user && req.userId === user.uid);
                return (
                  <article
                    key={req.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-900">{req.authorName}</span>
                        {req.isPrivate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-slate-600">
                              <Lock className="w-3 h-3" />
                              <span>Confidencial</span>
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        {req.status === 'prayed' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Em oração</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Recebido</span>
                          </span>
                        )}
                      </div>

                      {canDelete && (
                        <button
                          onClick={() => void deletePrayerRequest(req.id)}
                          aria-label="Excluir pedido"
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {req.requestText}
                    </p>

                    {req.pastoralNote && (
                      <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">
                        <span className="font-semibold text-slate-900">Resposta Pastoral: </span>
                        <span>{req.pastoralNote}</span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
