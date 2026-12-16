import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, CreditCard, ImagePlus, QrCode, Save, ShieldCheck, UserCheck } from 'lucide-react';
import { useChurch } from '../context/ChurchContext';
import { BLUEPRINT_LIMITS } from '../types/church';
import { deleteMemberPhoto, getMemberPhotoSignedUrl, isStoredMemberPhoto, uploadMemberPhoto } from '../lib/memberPhotos';

export const MemberCardView: React.FC = () => {
  const {
    user,
    config,
    theme,
    campuses,
    myMemberProfile,
    loginWithGoogle,
    saveMyMemberProfile,
  } = useChurch();

  const [subTab, setSubTab] = useState<'credential' | 'giving'>('credential');
  const [purpose, setPurpose] = useState<'Dízimo' | 'Oferta' | 'Missões' | 'Ação Social'>('Dízimo');
  const [copiedPix, setCopiedPix] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [baptismDate, setBaptismDate] = useState('');
  const [address, setAddress] = useState('');
  const [campusName, setCampusName] = useState('');
  const [ministry, setMinistry] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [displayPhotoUrl, setDisplayPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (myMemberProfile) {
      setFullName(myMemberProfile.fullName);
      setPhone(myMemberProfile.phone);
      setBirthDate(myMemberProfile.birthDate);
      setBaptismDate(myMemberProfile.baptismDate);
      setAddress(myMemberProfile.address);
      setCampusName(myMemberProfile.campusName);
      setMinistry(myMemberProfile.ministry);
    } else if (user) {
      setFullName(user.displayName ?? '');
      setCampusName(campuses[0]?.name ?? 'Templo Sede');
    }
  }, [myMemberProfile, user, campuses]);

  useEffect(() => {
    let cancelled = false;
    const storedPhoto = myMemberProfile?.photoUrl || '';
    if (storedPhoto && isStoredMemberPhoto(storedPhoto)) {
      void getMemberPhotoSignedUrl(storedPhoto)
        .then((url) => { if (!cancelled) setDisplayPhotoUrl(url); })
        .catch(() => { if (!cancelled) setDisplayPhotoUrl(user?.photoURL || null); });
    } else {
      setDisplayPhotoUrl(storedPhoto || user?.photoURL || null);
    }
    return () => { cancelled = true; };
  }, [myMemberProfile?.photoUrl, user?.photoURL]);

  const handlePhotoSelection = (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setSavedNotice('Escolha uma imagem JPG, PNG ou WEBP.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setSavedNotice('A imagem original deve ter no máximo 12 MB.');
      return;
    }
    setSavedNotice(null);
    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      let uploadedPhotoPath: string | undefined;
      if (selectedPhoto && user) {
        uploadedPhotoPath = await uploadMemberPhoto(selectedPhoto, user.uid);
      }
      const previousPhotoPath = myMemberProfile?.photoUrl || '';
      await saveMyMemberProfile({
        ...(uploadedPhotoPath ? { photoUrl: uploadedPhotoPath } : {}),
        fullName,
        email: user?.email ?? '',
        phone,
        birthDate,
        baptismDate,
        address,
        campusName,
        ministry,
      });
      if (uploadedPhotoPath && previousPhotoPath && isStoredMemberPhoto(previousPhotoPath)) {
        try { await deleteMemberPhoto(previousPhotoPath); } catch (cleanupError) { console.warn('A foto anterior não foi removida:', cleanupError); }
      }
      setSavedNotice('Dados cadastrais atualizados na secretaria da igreja.');
      setSelectedPhoto(null);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
      if (uploadedPhotoPath) setDisplayPhotoUrl(await getMemberPhotoSignedUrl(uploadedPhotoPath));
    } catch (error) {
      setSavedNotice(error instanceof Error ? error.message : 'Não foi possível salvar o cadastro.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyPix = async () => {
    if (!config.pixKey) return;
    await navigator.clipboard.writeText(config.pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2500);
  };

  const credentialStatusLabel =
    myMemberProfile?.credentialStatus === 'active'
      ? 'Credencial Ativa'
      : myMemberProfile?.credentialStatus === 'inactive'
        ? 'Credencial Inativa'
        : 'Aguardando Validação da Secretaria';

  return (
    <div className="church-page space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">Área do Membro & Contribuições</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
            Carteirinha Digital & Dízimos
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setSubTab('credential')}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              subTab === 'credential' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Carteirinha & Ficha
          </button>
          <button
            onClick={() => setSubTab('giving')}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              subTab === 'giving' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dízimos & Ofertas (PIX)
          </button>
        </div>
      </div>

      {subTab === 'credential' ? (
        !user ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-lg mx-auto text-center space-y-4">
            <QrCode className="w-10 h-10 text-slate-700 mx-auto" />
            <h2 className="text-2xl font-semibold text-slate-900">
              Acesse sua Credencial de Membro
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Entre com sua conta Google para gerar sua carteirinha digital com QR Code e manter seu cadastro atualizado junto à secretaria.
            </p>
            <button
              onClick={loginWithGoogle}
              style={{ backgroundColor: theme.primary }}
              className="px-6 py-3 rounded-xl text-white text-sm font-medium hover:opacity-95 transition-opacity min-h-[44px]"
            >
              Entrar com Google
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Digital Credential Card */}
            <div className="lg:col-span-5 space-y-4">
              <div
                style={{ backgroundColor: theme.primary }}
                className="rounded-2xl p-6 text-white space-y-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/75">
                      Credencial de Membro
                    </p>
                    <h2 className="text-lg font-semibold mt-0.5">{config.churchName}</h2>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-white/85 shrink-0" />
                </div>

                <div className="flex items-center gap-4">
                  {photoPreview || displayPhotoUrl ? (
                    <img
                      src={photoPreview || displayPhotoUrl || ''}
                      alt={myMemberProfile?.fullName || user.displayName || 'Membro'}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover border border-white/25 bg-white/10 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-white/15 flex items-center justify-center text-xl font-semibold shrink-0">
                      {(fullName || 'M').slice(0, 1).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="text-lg font-semibold truncate">
                      {myMemberProfile?.fullName || fullName || user.displayName}
                    </p>
                    <p className="text-xs text-white/80">
                      {myMemberProfile?.memberRole || 'Membro'} · {myMemberProfile?.campusName || campusName || 'Sede'}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-white/75 mt-1">
                      {myMemberProfile?.credentialCode || 'Aguardando emissão'}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 text-slate-900 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-900">{credentialStatusLabel}</p>
                    <p className="text-[11px] text-slate-500">
                      Apresente este QR Code na secretaria, assembleias e eventos.
                    </p>
                  </div>
                  <div className="p-1.5 bg-white border border-slate-200 rounded-lg shrink-0">
                    <QRCodeSVG
                      value={`IGREJA:${config.churchName}|UID:${user.uid}|COD:${myMemberProfile?.credentialCode || 'PENDENTE'}`}
                      size={76}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 text-xs text-slate-600 flex items-center gap-2.5">
                <UserCheck className="w-4 h-4 text-slate-700 shrink-0" />
                <span>
                  O administrador valida o status da sua carteirinha diretamente no Painel Admin.
                </span>
              </div>
            </div>

            {/* Member Registration Form */}
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-semibold text-slate-900">Ficha Cadastral do Membro</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Mantenha seus dados atualizados para comunicação e pastoreio.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    {photoPreview || displayPhotoUrl ? (
                      <img src={photoPreview || displayPhotoUrl || ''} alt="Pré-visualização da foto do membro" className="w-full h-full object-cover" />
                    ) : (
                      <ImagePlus className="w-7 h-7 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <label htmlFor="member-photo-upload" className="block text-xs font-semibold text-slate-800 mb-1">Foto da carteirinha</label>
                    <p className="text-xs text-slate-500 mb-3">Escolha uma foto de rosto. Ela será reduzida automaticamente para economizar espaço.</p>
                    <input id="member-photo-upload" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handlePhotoSelection(e.target.files?.[0])} className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-medium file:text-slate-700 file:shadow-sm" />
                    {selectedPhoto && <p className="text-[11px] text-emerald-700 mt-2">Foto selecionada. Clique em salvar para atualizar a carteirinha.</p>}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Nome completo *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.FULL_NAME_MAX}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    maxLength={BLUEPRINT_LIMITS.PHONE_MAX}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Congregação / Campus
                  </label>
                  <select
                    value={campusName}
                    onChange={(e) => setCampusName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    {campuses.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="Templo Sede">Templo Sede</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Data de Batismo
                  </label>
                  <input
                    type="date"
                    value={baptismDate}
                    onChange={(e) => setBaptismDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Ministério / Departamento
                  </label>
                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.MINISTRY_MAX}
                    value={ministry}
                    onChange={(e) => setMinistry(e.target.value)}
                    placeholder="Ex.: Louvor, Infantil, Diaconia"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Endereço
                  </label>
                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.ADDRESS_MAX}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Rua, número e bairro"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              {savedNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                  {savedNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                style={{ backgroundColor: theme.primary }}
                className="px-6 py-3 rounded-xl text-white text-sm font-medium inline-flex items-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-50 min-h-[44px]"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Salvando...' : myMemberProfile ? 'Atualizar Minha Ficha' : 'Emitir Minha Carteirinha'}</span>
              </button>
            </form>
          </div>
        )
      ) : (
        /* Dízimos e Ofertas (PIX) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">
                Contribua com Fidelidade e Alegria
              </h2>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Cada contribuição sustenta a pregação do Evangelho, a rádio da igreja e as ações sociais na cidade.
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-700 mb-2">Finalidade da contribuição</p>
              <div className="flex flex-wrap gap-2">
                {(['Dízimo', 'Oferta', 'Missões', 'Ação Social'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPurpose(item)}
                    style={purpose === item ? { backgroundColor: theme.primary, color: '#FFFFFF' } : undefined}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors min-h-[40px] ${
                      purpose === item
                        ? ''
                        : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  Chave PIX ({purpose})
                </span>
                <span className="text-xs font-medium text-slate-700">
                  {config.pixBeneficiary}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <code className="text-sm font-mono font-semibold text-slate-900 break-all">
                  {config.pixKey || 'Chave PIX não configurada'}
                </code>
                <button
                  onClick={handleCopyPix}
                  disabled={!config.pixKey}
                  style={{ backgroundColor: theme.primary }}
                  className="px-4 py-2.5 rounded-xl text-white text-xs font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  {copiedPix ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedPix ? 'Chave Copiada' : 'Copiar Chave PIX'}</span>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <p className="text-xs font-medium text-slate-700 inline-flex items-center gap-1.5">
                <CreditCard className="w-4 h-4" />
                <span>Transferência Bancária / Dados Institucionais</span>
              </p>
              <p className="text-xs text-slate-600 leading-relaxed font-mono">
                {config.bankInfo || 'Consulte a tesouraria da igreja.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center space-y-4">
            <p className="text-xs font-medium text-slate-500">QR Code Rápido da Chave PIX</p>
            <div className="p-4 bg-white border border-slate-200 rounded-2xl">
              <QRCodeSVG
                value={config.pixKey || config.churchName}
                size={180}
              />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-xs">
              Aponte ou copie a chave acima no aplicativo do seu banco para ofertar em segundos.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
