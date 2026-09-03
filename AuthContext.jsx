import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isMocking } from '../supabaseClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load mock session from localStorage (used when Supabase is not configured)
  const loadMockSession = () => {
    try {
      const raw = localStorage.getItem('urbango_mock_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        setSession(parsed.session);
        setUserProfile(parsed.profile);
      }
    } catch {
      // ignore parse errors
    }
  };

  const saveMockSession = (sess, profile) => {
    localStorage.setItem('urbango_mock_session', JSON.stringify({ session: sess, profile }));
  };

  const clearMockSession = () => {
    localStorage.removeItem('urbango_mock_session');
  };

  useEffect(() => {
    if (isMocking) {
      loadMockSession();
      setLoading(false);
      return;
    }

    // Real Supabase: get existing session + subscribe to changes
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (s?.user) fetchProfile(s.user.id);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s?.user) {
        fetchProfile(s.user.id);
      } else {
        setUserProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (data) setUserProfile(data);
    } catch {
      // profile may not exist yet
    }
  };

  // ---- Auth actions ----

  const signIn = async (email, password) => {
    if (isMocking) {
      // Simulate login
      const mockUser = { id: 'mock-user-1', email };
      const mockSession = { user: mockUser, access_token: 'mock-token' };
      const mockProfile = JSON.parse(localStorage.getItem('urbango_mock_profile_' + email) || 'null');
      setSession(mockSession);
      setUserProfile(mockProfile);
      saveMockSession(mockSession, mockProfile);
      return { error: null };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { data, error };
  };

  const signUp = async (email, password, profileData) => {
    if (isMocking) {
      const mockUser = { id: 'mock-user-' + Date.now(), email };
      const mockSession = { user: mockUser, access_token: 'mock-token' };
      const profile = { id: mockUser.id, email, ...profileData };
      setSession(mockSession);
      setUserProfile(profile);
      saveMockSession(mockSession, profile);
      // Also save profile keyed by email for future logins
      localStorage.setItem('urbango_mock_profile_' + email, JSON.stringify(profile));
      return { error: null };
    }

    const { data, error } = await supabase.auth.signUp({ email, password });
    if (!error && data?.user) {
      // Insert demographics into user_profiles table
      await supabase.from('user_profiles').upsert({
        id: data.user.id,
        email,
        ...profileData,
      });
      setUserProfile({ id: data.user.id, email, ...profileData });
    }
    return { data, error };
  };

  const signOut = async () => {
    if (isMocking) {
      setSession(null);
      setUserProfile(null);
      clearMockSession();
      return;
    }
    await supabase.auth.signOut();
    setSession(null);
    setUserProfile(null);
  };

  const value = {
    session,
    userProfile,
    loading,
    isAuthenticated: !!session,
    signIn,
    signUp,
    signOut,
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
