import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { supabase, isMocking } from '../supabaseClient';

const AuthContext = createContext(null);

const DEFAULT_PROFILE = {
  saldo: 24500,
  estaciones_favoritas: ['Patio Taller Bosa', 'Calle 72', 'Av. Primero de Mayo'],
  configuracion: {
    dark: false,
    large_text: false,
    high_contrast: false,
    traffic_notifs: true,
    language: 'es'
  },
  avatar: '👤',
  avatar_url: null,
  localidad: 'Bogotá D.C.',
  transporte: 'Metro / SITP'
};

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);

  // Initialize profile from localStorage immediately to prevent layout shifts or loss of user state on refresh
  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('urbanGoUser');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PROFILE,
          ...parsed,
          avatar: parsed.avatar_url || parsed.avatar || DEFAULT_PROFILE.avatar
        };
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [loading, setLoading] = useState(true);
  const profileFetchInProgress = useRef(false);

  // Load mock session from localStorage (used when Supabase is in mock mode)
  const loadMockSession = () => {
    try {
      const raw = localStorage.getItem('urbango_mock_session');
      const urbanUser = localStorage.getItem('urbanGoUser');
      if (raw) {
        const parsed = JSON.parse(raw);
        setSession(parsed.session);
        const mergedProfile = {
          ...DEFAULT_PROFILE,
          ...(parsed.profile || {}),
          avatar: parsed.profile?.avatar_url || parsed.profile?.avatar || DEFAULT_PROFILE.avatar
        };
        setUserProfile(mergedProfile);
        localStorage.setItem('urbanGoUser', JSON.stringify(mergedProfile));
      } else if (urbanUser) {
        const parsedUrban = JSON.parse(urbanUser);
        const fallbackProfile = {
          ...DEFAULT_PROFILE,
          ...parsedUrban,
          avatar: parsedUrban.avatar_url || parsedUrban.avatar || DEFAULT_PROFILE.avatar
        };
        setUserProfile(fallbackProfile);
      }
    } catch {
      // ignore parse errors
    }
  };

  const saveMockSession = (sess, profile) => {
    try {
      localStorage.setItem('urbango_mock_session', JSON.stringify({ session: sess, profile }));
    } catch {
      // ignore
    }
  };

  const clearMockSession = () => {
    try {
      localStorage.removeItem('urbango_mock_session');
    } catch {
      // ignore
    }
  };

  // Helper to normalize and synchronize profile object
  const normalizeProfile = (data, fallbackId, fallbackEmail, userMetadata = {}) => {
    const rawName = data?.full_name || data?.name || userMetadata?.full_name || userMetadata?.name || (fallbackEmail ? fallbackEmail.split('@')[0] : 'Ciudadano');
    const avatarUrl = data?.avatar_url || userMetadata?.avatar_url || (typeof data?.avatar === 'string' && (data.avatar.startsWith('http') || data.avatar.startsWith('data:')) ? data.avatar : null);
    const avatar = avatarUrl || data?.avatar || userMetadata?.avatar || DEFAULT_PROFILE.avatar;

    return {
      ...DEFAULT_PROFILE,
      ...(data || {}),
      id: data?.id || fallbackId,
      email: data?.email || fallbackEmail || '',
      full_name: rawName,
      name: rawName,
      avatar_url: avatarUrl,
      avatar: avatar,
      saldo: typeof data?.saldo === 'number' ? data.saldo : (data?.saldo ? Number(data.saldo) : DEFAULT_PROFILE.saldo),
      estaciones_favoritas: Array.isArray(data?.estaciones_favoritas) && data.estaciones_favoritas.length > 0 
        ? data.estaciones_favoritas 
        : DEFAULT_PROFILE.estaciones_favoritas,
      configuracion: {
        ...DEFAULT_PROFILE.configuracion,
        ...(data?.configuracion || {})
      },
      localidad: data?.localidad || DEFAULT_PROFILE.localidad,
      transporte: data?.transporte || DEFAULT_PROFILE.transporte,
      created_at: data?.created_at || new Date().toISOString(),
      updated_at: data?.updated_at || new Date().toISOString()
    };
  };

  // Synchronize profile with Supabase 'profiles' table
  const fetchProfile = async (userId, userEmail = '', userMetadata = {}) => {
    if (!userId) return null;
    profileFetchInProgress.current = true;

    try {
      // 1. Consulta inmediatamente la tabla 'profiles'
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      // Si el usuario ya existe en 'profiles', cargar sus datos completos
      if (data && !error) {
        const fullProfile = normalizeProfile(data, userId, userEmail, userMetadata);
        setUserProfile(fullProfile);
        saveMockSession(session, fullProfile);
        localStorage.setItem('urbanGoUser', JSON.stringify(fullProfile));
        profileFetchInProgress.current = false;
        return fullProfile;
      }

      // Si el usuario no existe en 'profiles' (código PGRST116 o data null),
      // realizar un .insert() inicial sin borrar los datos existentes
      const currentLocal = (() => {
        try {
          return JSON.parse(localStorage.getItem('urbanGoUser') || '{}');
        } catch {
          return {};
        }
      })();

      const initialProfile = normalizeProfile(
        {
          id: userId,
          email: userEmail,
          ...currentLocal,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        userId,
        userEmail,
        userMetadata
      );

      try {
        const { error: insertErr } = await supabase
          .from('profiles')
          .insert([initialProfile]);

        if (insertErr) {
          console.info('Profiles initial insert check:', insertErr.message);
          // If insert fails due to duplicate or existing row, perform upsert or update
          await supabase.from('profiles').upsert(initialProfile);
        }
      } catch (insertCatchErr) {
        console.warn('Fallback inserting into profiles:', insertCatchErr);
      }

      setUserProfile(initialProfile);
      saveMockSession(session, initialProfile);
      localStorage.setItem('urbanGoUser', JSON.stringify(initialProfile));
      profileFetchInProgress.current = false;
      return initialProfile;
    } catch (e) {
      console.warn('Could not fetch profiles from Supabase, preserving local profile:', e);
      // NUNCA sobreescribir la sesión local con valores vacíos
      const local = (() => {
        try {
          return JSON.parse(localStorage.getItem('urbanGoUser') || 'null');
        } catch {
          return null;
        }
      })();

      const safeProfile = local && (local.id === userId || !local.id)
        ? { ...DEFAULT_PROFILE, ...local }
        : normalizeProfile(null, userId, userEmail, userMetadata);

      setUserProfile(safeProfile);
      profileFetchInProgress.current = false;
      return safeProfile;
    }
  };

  useEffect(() => {
    if (isMocking) {
      loadMockSession();
      setLoading(false);
      return;
    }

    // 1. Obtener sesión activa al cargar la página
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (s?.user) {
        fetchProfile(s.user.id, s.user.email, s.user.user_metadata).finally(() => {
          setLoading(false);
        });
      } else {
        loadMockSession();
        setLoading(false);
      }
    }).catch((err) => {
      console.warn('Error reading session, using local cache:', err);
      loadMockSession();
      setLoading(false);
    });

    // 2. Suscribirse a onAuthStateChange con protección de persistencia
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_OUT') {
        // Solo limpiar cuando el usuario cierra sesión explícitamente
        setSession(null);
        setUserProfile(null);
        clearMockSession();
        localStorage.removeItem('urbanGoUser');
        localStorage.removeItem('urbango_is_guest');
        return;
      }

      // Al detectar sesión válida, NUNCA reescribas la sesión local con valores vacíos
      if (s?.user) {
        setSession(s);
        fetchProfile(s.user.id, s.user.email, s.user.user_metadata);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // ---- SUBIDA Y ALMACENAMIENTO DE FOTO DE PERFIL (Storage + Database) ----
  /**
   * 1. Sube la imagen seleccionada al bucket 'avatars' en `${userId}/avatar.${ext}` con upsert: true.
   * 2. Obtiene la URL pública con supabase.storage.from('avatars').getPublicUrl(filePath).
   * 3. Actualiza la columna avatar_url y updated_at en profiles con .update().eq('id', userId).
   * 4. Actualiza inmediatamente el estado global del usuario para que la UI refleje el nuevo avatar.
   */
  const uploadAvatar = async (file) => {
    const userId = session?.user?.id || userProfile?.id || 'user-local';

    if (!file) {
      throw new Error('Debes seleccionar un archivo de imagen válido.');
    }

    // Determinar extensión del archivo
    let ext = 'jpg';
    if (file.name && file.name.includes('.')) {
      ext = file.name.split('.').pop().toLowerCase();
    } else if (file.type) {
      ext = file.type.split('/')[1] || 'jpg';
    }
    ext = ext.replace(/[^a-z0-9]/g, '') || 'jpg';

    const filePath = `${userId}/avatar.${ext}`;

    // Si estamos en modo simulación (sin credenciales Supabase)
    if (isMocking || !session?.user?.id) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          const base64Url = e.target.result;
          const updated = await updateProfile({
            avatar_url: base64Url,
            avatar: base64Url
          });
          resolve({ publicUrl: base64Url, profile: updated, isMock: true });
        };
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
      });
    }

    try {
      // 1. Subir la imagen al bucket 'avatars' en `${userId}/avatar.${ext}` con upsert: true
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          upsert: true,
          cacheControl: '3600',
          contentType: file.type || `image/${ext}`
        });

      if (uploadError) {
        console.warn('Error subiendo imagen a storage:', uploadError);
        // Si hay error en Storage (ej. bucket no creado o permiso RLS), continuar con fallback base64
        throw uploadError;
      }

      // 2. Obtener la URL pública
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const rawUrl = urlData?.publicUrl;
      if (!rawUrl) {
        throw new Error('No se pudo obtener la URL pública de la imagen.');
      }

      // Agregar timestamp como cache buster para refrescar de inmediato en el navegador
      const publicUrl = `${rawUrl}?t=${Date.now()}`;

      // 3. Actualizar columna avatar_url y updated_at en profiles
      const now = new Date().toISOString();
      const { error: dbError } = await supabase
        .from('profiles')
        .update({
          avatar_url: publicUrl,
          avatar: publicUrl,
          updated_at: now
        })
        .eq('id', userId);

      if (dbError) {
        console.warn('Error actualizando profiles table tras subir avatar:', dbError);
      }

      // 4. Actualizar inmediatamente el estado global del usuario para reflejar el cambio en toda la app
      const updatedProfile = {
        ...(userProfile || {}),
        avatar_url: publicUrl,
        avatar: publicUrl,
        updated_at: now
      };

      setUserProfile(updatedProfile);
      saveMockSession(session, updatedProfile);
      localStorage.setItem('urbanGoUser', JSON.stringify(updatedProfile));

      return { publicUrl, profile: updatedProfile };
    } catch (err) {
      console.warn('Storage upload fallback to base64 data URL:', err);
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
          const base64Url = e.target.result;
          const fallbackProfile = {
            ...(userProfile || {}),
            avatar_url: base64Url,
            avatar: base64Url,
            updated_at: new Date().toISOString()
          };
          setUserProfile(fallbackProfile);
          saveMockSession(session, fallbackProfile);
          localStorage.setItem('urbanGoUser', JSON.stringify(fallbackProfile));
          resolve({ 
            publicUrl: base64Url, 
            profile: fallbackProfile, 
            fallback: true, 
            storageError: err?.message || 'Storage error' 
          });
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // ---- ACTUALIZACIÓN DE PERFIL Y PERSISTENCIA ----
  const updateProfile = async (updates) => {
    const userId = session?.user?.id || userProfile?.id;
    const now = new Date().toISOString();

    const normalizedUpdates = {
      ...updates,
      updated_at: now
    };

    if (updates.name && !updates.full_name) {
      normalizedUpdates.full_name = updates.name;
    }
    if (updates.full_name && !updates.name) {
      normalizedUpdates.name = updates.full_name;
    }
    if (updates.avatar && !updates.avatar_url && (updates.avatar.startsWith('http') || updates.avatar.startsWith('data:'))) {
      normalizedUpdates.avatar_url = updates.avatar;
    }

    const newProfile = {
      ...(userProfile || DEFAULT_PROFILE),
      ...normalizedUpdates
    };

    setUserProfile(newProfile);
    saveMockSession(session, newProfile);
    localStorage.setItem('urbanGoUser', JSON.stringify(newProfile));

    if (!isMocking && userId) {
      try {
        const { error } = await supabase
          .from('profiles')
          .update(normalizedUpdates)
          .eq('id', userId);

        if (error) {
          console.info('Update returned, attempting upsert:', error.message);
          await supabase.from('profiles').upsert({ id: userId, ...normalizedUpdates });
        }
      } catch (err) {
        console.warn('Failed to persist in profiles table:', err);
      }
    }

    return newProfile;
  };

  const updateSaldo = async (newSaldo) => {
    const num = Number(newSaldo);
    localStorage.setItem('urbango_tullave_balance', String(num));
    return updateProfile({ saldo: num });
  };

  const toggleFavoriteStation = async (stationId) => {
    const current = userProfile?.estaciones_favoritas || DEFAULT_PROFILE.estaciones_favoritas;
    const exists = current.includes(stationId);
    const updatedFavorites = exists
      ? current.filter(id => id !== stationId)
      : [...current, stationId];

    return updateProfile({ estaciones_favoritas: updatedFavorites });
  };

  const updateFavorites = async (favoritesArray) => {
    return updateProfile({ estaciones_favoritas: favoritesArray });
  };

  const updateConfiguracion = async (configUpdates) => {
    const currentConfig = userProfile?.configuracion || DEFAULT_PROFILE.configuracion;
    const merged = { ...currentConfig, ...configUpdates };
    return updateProfile({ configuracion: merged });
  };

  // ---- ACCIONES DE AUTENTICACIÓN ----
  const signIn = async (email, password) => {
    if (isMocking) {
      const mockUser = { id: 'mock-user-1', email };
      const mockSession = { user: mockUser, access_token: 'mock-token' };
      const stored = JSON.parse(localStorage.getItem('urbango_mock_profile_' + email) || 'null');
      const profile = normalizeProfile(stored, mockUser.id, email);

      setSession(mockSession);
      setUserProfile(profile);
      saveMockSession(mockSession, profile);
      localStorage.setItem('urbanGoUser', JSON.stringify(profile));
      return { error: null };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error };
      if (data?.user) {
        setSession(data.session);
        const p = await fetchProfile(data.user.id, data.user.email, data.user.user_metadata);
        return { data, profile: p, error: null };
      }
      return { data, error: null };
    } catch (e) {
      return { error: e };
    }
  };

  const signUp = async (email, password, profileData = {}) => {
    const initial = normalizeProfile(
      {
        ...profileData,
        email,
        saldo: 24500
      },
      null,
      email
    );

    if (isMocking) {
      const mockUser = { id: 'mock-user-' + Date.now(), email };
      const mockSession = { user: mockUser, access_token: 'mock-token' };
      const profile = { ...initial, id: mockUser.id };
      setSession(mockSession);
      setUserProfile(profile);
      saveMockSession(mockSession, profile);
      localStorage.setItem('urbango_mock_profile_' + email, JSON.stringify(profile));
      localStorage.setItem('urbanGoUser', JSON.stringify(profile));
      return { error: null };
    }

    try {
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            full_name: profileData.name || profileData.full_name || email.split('@')[0],
            name: profileData.name || profileData.full_name || email.split('@')[0],
            avatar_url: profileData.avatar_url || null
          }
        }
      });

      if (error) return { error };

      if (data?.user) {
        setSession(data.session);
        const row = {
          ...initial,
          id: data.user.id,
          email: data.user.email,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        try {
          await supabase.from('profiles').upsert(row);
        } catch (dbErr) {
          console.warn('Error saving to profiles table during signup:', dbErr);
        }

        setUserProfile(row);
        saveMockSession(data.session, row);
        localStorage.setItem('urbanGoUser', JSON.stringify(row));
      }

      return { data, error: null };
    } catch (e) {
      return { error: e };
    }
  };

  const signOut = async () => {
    if (isMocking) {
      setSession(null);
      setUserProfile(null);
      clearMockSession();
      localStorage.removeItem('urbanGoUser');
      localStorage.removeItem('urbango_is_guest');
      return;
    }
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    setSession(null);
    setUserProfile(null);
    clearMockSession();
    localStorage.removeItem('urbanGoUser');
    localStorage.removeItem('urbango_is_guest');
  };

  const value = {
    session,
    userProfile,
    loading,
    isAuthenticated: !!session,
    signIn,
    signUp,
    signOut,
    uploadAvatar,
    updateProfile,
    updateSaldo,
    toggleFavoriteStation,
    updateFavorites,
    updateConfiguracion
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
