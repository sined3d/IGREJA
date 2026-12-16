import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  MASTER_ADMIN_EMAIL,
  OperationType,
} from '../lib/firebase';
import {
  type AdminUser,
  BLUEPRINT_LIMITS,
  type Campus,
  type ChurchConfig,
  type ChurchEvent,
  DEFAULT_CHURCH_CONFIG,
  type Devotional,
  INITIAL_CAMPUSES,
  INITIAL_DEVOTIONALS,
  INITIAL_EVENTS,
  type MemberProfile,
  type PrayerRequest,
  THEME_PALETTES,
  type ThemePalette,
} from '../types/church';

interface ChurchContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isMasterAdmin: boolean;
  loadingData: boolean;
  config: ChurchConfig;
  isConfigFromDb: boolean;
  theme: ThemePalette;
  events: ChurchEvent[];
  devotionals: Devotional[];
  campuses: Campus[];
  prayerRequests: PrayerRequest[];
  myMemberProfile: MemberProfile | null;
  allMembers: MemberProfile[];
  admins: AdminUser[];
  // Auth
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  // Radio audio player
  isRadioPlaying: boolean;
  isRadioBuffering: boolean;
  radioVolume: number;
  isRadioMuted: boolean;
  radioError: string | null;
  toggleRadio: () => void;
  stopRadio: () => void;
  setRadioVolume: (v: number) => void;
  toggleRadioMute: () => void;
  // Data operations
  refreshAllData: () => Promise<void>;
  saveChurchConfig: (next: ChurchConfig) => Promise<void>;
  seedInitialContent: () => Promise<void>;
  importInitialDevotionals: () => Promise<number>;
  saveEvent: (event: Omit<ChurchEvent, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  saveDevotional: (dev: Omit<Devotional, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteDevotional: (id: string) => Promise<void>;
  saveCampus: (campus: Omit<Campus, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteCampus: (id: string) => Promise<void>;
  submitPrayerRequest: (authorName: string, requestText: string, isPrivate: boolean) => Promise<void>;
  updatePrayerStatus: (id: string, status: PrayerRequest['status'], pastoralNote: string) => Promise<void>;
  deletePrayerRequest: (id: string) => Promise<void>;
  saveMyMemberProfile: (profile: Partial<MemberProfile>) => Promise<void>;
  adminUpdateMember: (uid: string, updates: Partial<MemberProfile>) => Promise<void>;
  addAdminUser: (uid: string, email: string, displayName: string, roleLabel: string) => Promise<void>;
  removeAdminUser: (uid: string) => Promise<void>;
}

const ChurchContext = createContext<ChurchContextValue | null>(null);

function sanitizeId(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now()}`;
}

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export const ChurchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMasterAdmin, setIsMasterAdmin] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [config, setConfig] = useState<ChurchConfig>(DEFAULT_CHURCH_CONFIG);
  const [isConfigFromDb, setIsConfigFromDb] = useState(false);
  const [events, setEvents] = useState<ChurchEvent[]>(INITIAL_EVENTS);
  const [devotionals, setDevotionals] = useState<Devotional[]>(INITIAL_DEVOTIONALS);
  const [campuses, setCampuses] = useState<Campus[]>(INITIAL_CAMPUSES);
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [myMemberProfile, setMyMemberProfile] = useState<MemberProfile | null>(null);
  const [allMembers, setAllMembers] = useState<MemberProfile[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);

  // Persistent Radio Audio State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [isRadioBuffering, setIsRadioBuffering] = useState(false);
  const [radioVolume, setRadioVolumeState] = useState(0.85);
  const [isRadioMuted, setIsRadioMuted] = useState(false);
  const [radioError, setRadioError] = useState<string | null>(null);

  const theme = THEME_PALETTES[config.themeColor] ?? THEME_PALETTES.navy;

  // Auth listener & Admin resolution
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setIsAdmin(false);
        setIsMasterAdmin(false);
        setMyMemberProfile(null);
        setAllMembers([]);
        setAdmins([]);
        setAuthReady(true);
        return;
      }

      const master =
        Boolean(firebaseUser.emailVerified) &&
        firebaseUser.email?.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();
      setIsMasterAdmin(master);

      if (master) {
        setIsAdmin(true);
      } else if (firebaseUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          setIsAdmin(adminSnap.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Real-time subscription for church_config/main
  useEffect(() => {
    const configRef = doc(db, 'church_config', 'main');
    const unsubscribe = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as ChurchConfig;
          setConfig({ ...DEFAULT_CHURCH_CONFIG, ...data });
          setIsConfigFromDb(true);
        } else {
          setConfig(DEFAULT_CHURCH_CONFIG);
          setIsConfigFromDb(false);
        }
        setLoadingData(false);
      },
      (error) => {
        setLoadingData(false);
        handleFirestoreError(error, OperationType.GET, 'church_config/main');
      }
    );
    return unsubscribe;
  }, []);

  const loadCollections = useCallback(async () => {
    if (!authReady) return;

    try {
      const eventsQuery = isAdmin
        ? query(collection(db, 'events'), limit(50))
        : query(collection(db, 'events'), where('published', '==', true), limit(50));
      const eventsSnap = await getDocs(eventsQuery);
      if (!eventsSnap.empty) {
        const list = eventsSnap.docs.map((d) => ({ ...(d.data() as Omit<ChurchEvent, 'id'>), id: d.id }));
        list.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setEvents(list);
      } else if (!isConfigFromDb) {
        setEvents(INITIAL_EVENTS);
      } else {
        setEvents([]);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'events');
    }

    try {
      const devQuery = isAdmin
        ? query(collection(db, 'devotionals'), limit(50))
        : query(collection(db, 'devotionals'), where('published', '==', true), limit(50));
      const devSnap = await getDocs(devQuery);
      if (!devSnap.empty) {
        setDevotionals(devSnap.docs.map((d) => ({ ...(d.data() as Omit<Devotional, 'id'>), id: d.id })));
      } else if (!isConfigFromDb) {
        setDevotionals(INITIAL_DEVOTIONALS);
      } else {
        setDevotionals([]);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'devotionals');
    }

    try {
      const campQuery = isAdmin
        ? query(collection(db, 'campuses'), limit(50))
        : query(collection(db, 'campuses'), where('active', '==', true), limit(50));
      const campSnap = await getDocs(campQuery);
      if (!campSnap.empty) {
        setCampuses(campSnap.docs.map((d) => ({ ...(d.data() as Omit<Campus, 'id'>), id: d.id })));
      } else if (!isConfigFromDb) {
        setCampuses(INITIAL_CAMPUSES);
      } else {
        setCampuses([]);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'campuses');
    }

    // Prayer requests: public non-private OR own OR all for admin
    try {
      if (isAdmin) {
        const prayerSnap = await getDocs(query(collection(db, 'prayer_requests'), limit(50)));
        setPrayerRequests(prayerSnap.docs.map((d) => ({ ...(d.data() as Omit<PrayerRequest, 'id'>), id: d.id })));
      } else {
        const publicPrayersSnap = await getDocs(
          query(collection(db, 'prayer_requests'), where('isPrivate', '==', false), limit(40))
        );
        const map = new Map<string, PrayerRequest>();
        publicPrayersSnap.docs.forEach((d) => {
          map.set(d.id, { ...(d.data() as Omit<PrayerRequest, 'id'>), id: d.id });
        });
        if (user) {
          const ownPrayersSnap = await getDocs(
            query(collection(db, 'prayer_requests'), where('userId', '==', user.uid), limit(25))
          );
          ownPrayersSnap.docs.forEach((d) => {
            map.set(d.id, { ...(d.data() as Omit<PrayerRequest, 'id'>), id: d.id });
          });
        }
        setPrayerRequests(Array.from(map.values()));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'prayer_requests');
    }

    if (user) {
      try {
        const memberSnap = await getDoc(doc(db, 'members', user.uid));
        if (memberSnap.exists()) {
          setMyMemberProfile(memberSnap.data() as MemberProfile);
        } else {
          setMyMemberProfile(null);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `members/${user.uid}`);
      }
    }

    if (isAdmin) {
      try {
        const membersSnap = await getDocs(query(collection(db, 'members'), limit(100)));
        setAllMembers(membersSnap.docs.map((d) => d.data() as MemberProfile));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'members');
      }

      try {
        const adminsSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
        setAdmins(adminsSnap.docs.map((d) => d.data() as AdminUser));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'admins');
      }
    }
  }, [authReady, isAdmin, isConfigFromDb, user]);

  useEffect(() => {
    void loadCollections();
  }, [loadCollections]);

  // Persistent Audio element management
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = radioVolume;
    audioRef.current = audio;

    const handlePlaying = () => {
      setIsRadioBuffering(false);
      setIsRadioPlaying(true);
      setRadioError(null);
    };
    const handleWaiting = () => {
      setIsRadioBuffering(true);
    };
    const handlePause = () => {
      setIsRadioPlaying(false);
      setIsRadioBuffering(false);
    };
    const handleError = () => {
      setIsRadioPlaying(false);
      setIsRadioBuffering(false);
      setRadioError('Não foi possível conectar ao streaming. Verifique a URL configurada pelo administrador.');
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  // Update audio source if stream URL changes while stopped or playing
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isRadioPlaying && config.radioStreamUrl && audio.src !== config.radioStreamUrl) {
      audio.src = config.radioStreamUrl;
      void audio.play().catch(() => {
        setIsRadioPlaying(false);
        setRadioError('Clique em reproduzir novamente para carregar a nova URL da rádio.');
      });
    }
  }, [config.radioStreamUrl, isRadioPlaying]);

  const toggleRadio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const streamUrl = config.radioStreamUrl.trim();
    if (!streamUrl) {
      setRadioError('Nenhuma URL de streaming configurada. O administrador pode adicionar no Painel Admin.');
      return;
    }

    if (isRadioPlaying || isRadioBuffering) {
      audio.pause();
      audio.src = '';
      setIsRadioPlaying(false);
      setIsRadioBuffering(false);
      setRadioError(null);
      return;
    }

    setRadioError(null);
    setIsRadioBuffering(true);
    audio.src = streamUrl;
    audio.volume = isRadioMuted ? 0 : radioVolume;
    void audio.play().catch(() => {
      setIsRadioPlaying(false);
      setIsRadioBuffering(false);
      setRadioError('Falha ao iniciar o áudio. Confira se a URL do streaming é HTTPS compatível (MP3/AAC/Icecast).');
    });
  };

  const stopRadio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.src = '';
    setIsRadioPlaying(false);
    setIsRadioBuffering(false);
  };

  const setRadioVolume = (v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setRadioVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = isRadioMuted ? 0 : clamped;
    }
  };

  const toggleRadioMute = () => {
    const nextMuted = !isRadioMuted;
    setIsRadioMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.volume = nextMuted ? 0 : radioVolume;
    }
  };

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const saveChurchConfig = async (next: ChurchConfig) => {
    const sanitized: ChurchConfig = {
      churchName: clampStr(next.churchName, BLUEPRINT_LIMITS.CHURCH_NAME_MAX) || 'Minha Igreja',
      tagline: clampStr(next.tagline, BLUEPRINT_LIMITS.TAGLINE_MAX),
      pastorName: clampStr(next.pastorName, BLUEPRINT_LIMITS.PASTOR_NAME_MAX),
      welcomeMessage: clampStr(next.welcomeMessage, BLUEPRINT_LIMITS.WELCOME_MESSAGE_MAX),
      heroImageUrl: clampStr(next.heroImageUrl, BLUEPRINT_LIMITS.URL_MAX),
      logoUrl: clampStr(next.logoUrl, BLUEPRINT_LIMITS.URL_MAX),
      themeColor: next.themeColor,
      verseText: clampStr(next.verseText, BLUEPRINT_LIMITS.VERSE_TEXT_MAX),
      verseReference: clampStr(next.verseReference, BLUEPRINT_LIMITS.VERSE_REF_MAX),
      radioStreamUrl: clampStr(next.radioStreamUrl, BLUEPRINT_LIMITS.URL_MAX),
      radioName: clampStr(next.radioName, BLUEPRINT_LIMITS.RADIO_NAME_MAX),
      radioTagline: clampStr(next.radioTagline, BLUEPRINT_LIMITS.RADIO_TAGLINE_MAX),
      radioLive: Boolean(next.radioLive),
      liveVideoUrl: clampStr(next.liveVideoUrl, BLUEPRINT_LIMITS.URL_MAX),
      pixKey: clampStr(next.pixKey, BLUEPRINT_LIMITS.PIX_KEY_MAX),
      pixBeneficiary: clampStr(next.pixBeneficiary, BLUEPRINT_LIMITS.PIX_BENEFICIARY_MAX),
      bankInfo: clampStr(next.bankInfo, BLUEPRINT_LIMITS.BANK_INFO_MAX),
      address: clampStr(next.address, BLUEPRINT_LIMITS.ADDRESS_MAX),
      whatsapp: clampStr(next.whatsapp, BLUEPRINT_LIMITS.WHATSAPP_MAX),
      instagram: clampStr(next.instagram, BLUEPRINT_LIMITS.SOCIAL_MAX),
      youtube: clampStr(next.youtube, BLUEPRINT_LIMITS.SOCIAL_MAX),
      serviceScheduleText: clampStr(next.serviceScheduleText, BLUEPRINT_LIMITS.SCHEDULE_TEXT_MAX),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'church_config', 'main'), sanitized);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'church_config/main');
    }
  };

  const seedInitialContent = async () => {
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'church_config', 'main'), {
        ...DEFAULT_CHURCH_CONFIG,
        updatedAt: serverTimestamp(),
      });
      for (const ev of INITIAL_EVENTS) {
        const { id, ...rest } = ev;
        batch.set(doc(db, 'events', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const dev of INITIAL_DEVOTIONALS) {
        const { id, ...rest } = dev;
        batch.set(doc(db, 'devotionals', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const camp of INITIAL_CAMPUSES) {
        const { id, ...rest } = camp;
        batch.set(doc(db, 'campuses', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
    }
  };

  const saveEvent = async (event: Omit<ChurchEvent, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
    const id = isNew ? sanitizeId(`${event.title}-${Date.now().toString(36)}`) : event.id;
    const payload = {
      title: clampStr(event.title, BLUEPRINT_LIMITS.EVENT_TITLE_MAX) || 'Evento',
      category: event.category,
      dateLabel: clampStr(event.dateLabel, BLUEPRINT_LIMITS.DATE_LABEL_MAX) || 'A definir',
      timeLabel: clampStr(event.timeLabel, BLUEPRINT_LIMITS.TIME_LABEL_MAX) || '19:30',
      location: clampStr(event.location, BLUEPRINT_LIMITS.LOCATION_MAX) || 'Sede',
      description: clampStr(event.description, BLUEPRINT_LIMITS.EVENT_DESC_MAX),
      featured: Boolean(event.featured),
      published: Boolean(event.published),
      sortOrder: Number(event.sortOrder) || 10,
      updatedAt: serverTimestamp(),
    };
    try {
      if (isNew) {
        await setDoc(doc(db, 'events', id), { ...payload, createdAt: serverTimestamp() });
      } else {
        await updateDoc(doc(db, 'events', id), payload);
      }
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `events/${id}`);
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'events', id));
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
    }
  };

  const importInitialDevotionals = async (): Promise<number> => {
    if (!isAdmin) throw new Error('Somente administradores podem importar devocionais.');
    try {
      const existingSnap = await getDocs(collection(db, 'devotionals'));
      const existingIds = new Set(existingSnap.docs.map((item) => item.id));
      const missing = INITIAL_DEVOTIONALS.filter((item) => !existingIds.has(item.id));
      if (missing.length === 0) return 0;

      const batch = writeBatch(db);
      for (const devotional of missing) {
        const { id, ...data } = devotional;
        batch.set(doc(db, 'devotionals', id), {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await loadCollections();
      return missing.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'devotionals');
      throw error;
    }
  };

  const saveDevotional = async (dev: Omit<Devotional, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
    const id = isNew ? sanitizeId(`${dev.title}-${Date.now().toString(36)}`) : dev.id;
    const payload = {
      title: clampStr(dev.title, BLUEPRINT_LIMITS.DEVOTIONAL_TITLE_MAX) || 'Devocional',
      author: clampStr(dev.author, BLUEPRINT_LIMITS.AUTHOR_MAX) || config.pastorName || 'Pastoral',
      scripture: clampStr(dev.scripture, BLUEPRINT_LIMITS.SCRIPTURE_MAX) || 'Salmos 23',
      content: clampStr(dev.content, BLUEPRINT_LIMITS.DEVOTIONAL_CONTENT_MAX) || 'Palavra de edificação.',
      videoUrl: clampStr(dev.videoUrl, BLUEPRINT_LIMITS.URL_MAX),
      dateLabel: clampStr(dev.dateLabel, BLUEPRINT_LIMITS.DATE_STR_MAX) || 'Hoje',
      published: Boolean(dev.published),
      updatedAt: serverTimestamp(),
    };
    try {
      if (isNew) {
        await setDoc(doc(db, 'devotionals', id), { ...payload, createdAt: serverTimestamp() });
      } else {
        await updateDoc(doc(db, 'devotionals', id), payload);
      }
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `devotionals/${id}`);
    }
  };

  const deleteDevotional = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'devotionals', id));
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `devotionals/${id}`);
    }
  };

  const saveCampus = async (campus: Omit<Campus, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
    const id = isNew ? sanitizeId(`${campus.name}-${Date.now().toString(36)}`) : campus.id;
    const payload = {
      name: clampStr(campus.name, BLUEPRINT_LIMITS.CAMPUS_NAME_MAX) || 'Congregação',
      leader: clampStr(campus.leader, BLUEPRINT_LIMITS.AUTHOR_MAX) || 'Liderança Local',
      address: clampStr(campus.address, BLUEPRINT_LIMITS.CAMPUS_ADDRESS_MAX) || 'Endereço',
      schedule: clampStr(campus.schedule, BLUEPRINT_LIMITS.CAMPUS_SCHEDULE_MAX) || 'Domingos 18h',
      whatsapp: clampStr(campus.whatsapp, BLUEPRINT_LIMITS.WHATSAPP_MAX),
      active: Boolean(campus.active),
      updatedAt: serverTimestamp(),
    };
    try {
      if (isNew) {
        await setDoc(doc(db, 'campuses', id), { ...payload, createdAt: serverTimestamp() });
      } else {
        await updateDoc(doc(db, 'campuses', id), payload);
      }
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `campuses/${id}`);
    }
  };

  const deleteCampus = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'campuses', id));
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `campuses/${id}`);
    }
  };

  const submitPrayerRequest = async (authorName: string, requestText: string, isPrivate: boolean) => {
    if (!user) throw new Error('Faça login para enviar seu pedido de oração.');
    const id = sanitizeId(`prayer-${user.uid.slice(0, 6)}-${Date.now().toString(36)}`);
    try {
      await setDoc(doc(db, 'prayer_requests', id), {
        userId: user.uid,
        authorName: clampStr(authorName, BLUEPRINT_LIMITS.AUTHOR_MAX) || 'Irmão(ã)',
        requestText: clampStr(requestText, BLUEPRINT_LIMITS.PRAYER_TEXT_MAX),
        isPrivate: Boolean(isPrivate),
        status: 'pending',
        pastoralNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `prayer_requests/${id}`);
    }
  };

  const updatePrayerStatus = async (id: string, status: PrayerRequest['status'], pastoralNote: string) => {
    try {
      await updateDoc(doc(db, 'prayer_requests', id), {
        status,
        pastoralNote: clampStr(pastoralNote, BLUEPRINT_LIMITS.PASTORAL_NOTE_MAX),
        updatedAt: serverTimestamp(),
      });
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `prayer_requests/${id}`);
    }
  };

  const deletePrayerRequest = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'prayer_requests', id));
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `prayer_requests/${id}`);
    }
  };

  const saveMyMemberProfile = async (profile: Partial<MemberProfile>) => {
    if (!user) throw new Error('Faça login para atualizar sua ficha de membro.');
    const ref = doc(db, 'members', user.uid);
    const exists = Boolean(myMemberProfile);
    try {
      if (!exists) {
        const code = `IGR-${user.uid.slice(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
        await setDoc(ref, {
          uid: user.uid,
          fullName: clampStr(profile.fullName || user.displayName || 'Novo Membro', BLUEPRINT_LIMITS.FULL_NAME_MAX),
          email: clampStr(profile.email || user.email || '', BLUEPRINT_LIMITS.EMAIL_MAX),
          phone: clampStr(profile.phone, BLUEPRINT_LIMITS.PHONE_MAX),
          birthDate: clampStr(profile.birthDate, BLUEPRINT_LIMITS.DATE_STR_MAX),
          baptismDate: clampStr(profile.baptismDate, BLUEPRINT_LIMITS.DATE_STR_MAX),
          address: clampStr(profile.address, BLUEPRINT_LIMITS.ADDRESS_MAX),
          campusName: clampStr(profile.campusName || campuses[0]?.name || 'Sede', BLUEPRINT_LIMITS.CAMPUS_NAME_MAX),
          ministry: clampStr(profile.ministry || 'Comunhão', BLUEPRINT_LIMITS.MINISTRY_MAX),
          memberRole: 'Membro',
          credentialStatus: 'pending',
          credentialCode: code,
          photoUrl: clampStr(profile.photoUrl || user.photoURL || '', BLUEPRINT_LIMITS.URL_MAX),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          fullName: clampStr(profile.fullName ?? myMemberProfile?.fullName, BLUEPRINT_LIMITS.FULL_NAME_MAX),
          email: clampStr(profile.email ?? myMemberProfile?.email, BLUEPRINT_LIMITS.EMAIL_MAX),
          phone: clampStr(profile.phone ?? myMemberProfile?.phone, BLUEPRINT_LIMITS.PHONE_MAX),
          birthDate: clampStr(profile.birthDate ?? myMemberProfile?.birthDate, BLUEPRINT_LIMITS.DATE_STR_MAX),
          baptismDate: clampStr(profile.baptismDate ?? myMemberProfile?.baptismDate, BLUEPRINT_LIMITS.DATE_STR_MAX),
          address: clampStr(profile.address ?? myMemberProfile?.address, BLUEPRINT_LIMITS.ADDRESS_MAX),
          campusName: clampStr(profile.campusName ?? myMemberProfile?.campusName, BLUEPRINT_LIMITS.CAMPUS_NAME_MAX),
          ministry: clampStr(profile.ministry ?? myMemberProfile?.ministry, BLUEPRINT_LIMITS.MINISTRY_MAX),
          photoUrl: clampStr(profile.photoUrl ?? myMemberProfile?.photoUrl, BLUEPRINT_LIMITS.URL_MAX),
          updatedAt: serverTimestamp(),
        });
      }
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, exists ? OperationType.UPDATE : OperationType.CREATE, `members/${user.uid}`);
    }
  };

  const adminUpdateMember = async (uid: string, updates: Partial<MemberProfile>) => {
    const existing = allMembers.find((m) => m.uid === uid);
    if (!existing) return;
    try {
      await updateDoc(doc(db, 'members', uid), {
        fullName: clampStr(updates.fullName ?? existing.fullName, BLUEPRINT_LIMITS.FULL_NAME_MAX),
        email: clampStr(updates.email ?? existing.email, BLUEPRINT_LIMITS.EMAIL_MAX),
        phone: clampStr(updates.phone ?? existing.phone, BLUEPRINT_LIMITS.PHONE_MAX),
        birthDate: clampStr(updates.birthDate ?? existing.birthDate, BLUEPRINT_LIMITS.DATE_STR_MAX),
        baptismDate: clampStr(updates.baptismDate ?? existing.baptismDate, BLUEPRINT_LIMITS.DATE_STR_MAX),
        address: clampStr(updates.address ?? existing.address, BLUEPRINT_LIMITS.ADDRESS_MAX),
        campusName: clampStr(updates.campusName ?? existing.campusName, BLUEPRINT_LIMITS.CAMPUS_NAME_MAX),
        ministry: clampStr(updates.ministry ?? existing.ministry, BLUEPRINT_LIMITS.MINISTRY_MAX),
        memberRole: updates.memberRole ?? existing.memberRole,
        credentialStatus: updates.credentialStatus ?? existing.credentialStatus,
        credentialCode: clampStr(updates.credentialCode ?? existing.credentialCode, BLUEPRINT_LIMITS.CREDENTIAL_CODE_MAX),
        photoUrl: clampStr(updates.photoUrl ?? existing.photoUrl, BLUEPRINT_LIMITS.URL_MAX),
        updatedAt: serverTimestamp(),
      });
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `members/${uid}`);
    }
  };

  const addAdminUser = async (uid: string, email: string, displayName: string, roleLabel: string) => {
    const cleanUid = uid.trim();
    if (!BLUEPRINT_LIMITS.ID_REGEX.test(cleanUid)) {
      throw new Error('UID inválido. Use apenas letras, números, traço ou sublinhado.');
    }
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: clampStr(email, BLUEPRINT_LIMITS.EMAIL_MAX),
        displayName: clampStr(displayName, BLUEPRINT_LIMITS.FULL_NAME_MAX),
        roleLabel: clampStr(roleLabel || 'Administrador', 60),
        createdAt: serverTimestamp(),
      });
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
    }
  };

  const removeAdminUser = async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', uid));
      await loadCollections();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
    }
  };

  return (
    <ChurchContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isMasterAdmin,
        loadingData,
        config,
        isConfigFromDb,
        theme,
        events,
        devotionals,
        campuses,
        prayerRequests,
        myMemberProfile,
        allMembers,
        admins,
        loginWithGoogle,
        logout,
        isRadioPlaying,
        isRadioBuffering,
        radioVolume,
        isRadioMuted,
        radioError,
        toggleRadio,
        stopRadio,
        setRadioVolume,
        toggleRadioMute,
        refreshAllData: loadCollections,
        saveChurchConfig,
        seedInitialContent,
        importInitialDevotionals,
        saveEvent,
        deleteEvent,
        saveDevotional,
        deleteDevotional,
        saveCampus,
        deleteCampus,
        submitPrayerRequest,
        updatePrayerStatus,
        deletePrayerRequest,
        saveMyMemberProfile,
        adminUpdateMember,
        addAdminUser,
        removeAdminUser,
      }}
    >
      {children}
    </ChurchContext.Provider>
  );
};

export function useChurch() {
  const ctx = useContext(ChurchContext);
  if (!ctx) {
    throw new Error('useChurch must be used inside ChurchProvider');
  }
  return ctx;
}
