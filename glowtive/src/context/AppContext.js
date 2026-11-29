import React, { createContext, useContext, useState, useCallback } from 'react';
import { api, tokenStore } from '../api/client';
import { normalizePhone } from '../utils/validation';

// Global app state, backed by the Glowtive API (glowtive-server)
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [resetToken, setResetToken] = useState(null);   // forgot-password flow
  const [scanCategory, setScanCategory] = useState(null); // Choose Product Category (before scanning)

  const setSession = async ({ token, user: u }) => {
    await tokenStore.save(token);
    setUser(u);
  };

  const value = {
    user,
    allergies: user?.allergies || [],
    scanCategory,
    setScanCategory,

    // called once on app start → true if a saved session is still valid
    restoreSession: useCallback(async () => {
      if (!(await tokenStore.load())) return false;
      try {
        const { user: u } = await api.me();
        setUser(u);
        return true;
      } catch (e) {
        if (e.status === 401) await tokenStore.clear();
        return false;
      }
    }, []),

    // FR-1.1 Sign up → account created and signed in
    // FR-1.1 Sign up step 1: name + phone + password → account created, OTP is sent → { phone, devCode? }
    signUp: ({ name, phone, password }) => api.signUp({ name: name.trim(), phone, password }),

    // FR-1.2 Sign in step 1: phone + password → OTP is sent → { phone, devCode? }
    signIn: (phone, password) => api.signIn({ phone, password }),

    // OTP: purpose 'signup' / 'signin' → signed in; 'reset' → keeps a reset token for ResetPassword
    async verifyOtp(phone, code, purpose) {
      const res = await api.verifyOtp({ phone: normalizePhone(phone), code, purpose });
      if (purpose === 'reset') setResetToken(res.resetToken);
      else await setSession(res);
    },

    resendOtp: (phone, purpose) => api.resendOtp({ phone: normalizePhone(phone), purpose }),

    // FR-1.4
    requestPasswordReset: (phone) => api.forgotPassword({ phone }),
    async resetPassword(password) {
      if (resetToken) {
        await api.resetPassword({ resetToken, password });
        setResetToken(null);
      } else {
        await api.changePassword({ password }); // from Edit Profile
      }
    },

    async updateProfile(changes) {
      const { user: u } = await api.updateMe(changes);
      setUser(u);
    },

    // FR-3.1 / FR-3.2 submit allergy information
    async saveAllergies(list) {
      const res = await api.saveAllergies(list);
      setUser(res.user);
      return res.message;
    },

    // FR-1.3
    async signOut() {
      try { await api.signOut(); } catch {}
      await tokenStore.clear();
      setUser(null);
      setScanCategory(null);
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
