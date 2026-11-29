import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/*
  Where is the server?
  1) EXPO_PUBLIC_API_URL (set it in a .env file, e.g. EXPO_PUBLIC_API_URL=https://glowtive-api.onrender.com)
  2) otherwise: same computer that runs "npx expo start", port 4000 (works on phone + same Wi-Fi)
*/
const API_PORT = 4000;
function resolveBaseUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host && !host.endsWith('exp.direct')) return `http://${host}:${API_PORT}`;
  return `http://localhost:${API_PORT}`;
}
export const API_URL = resolveBaseUrl();
export const APP_VERSION = 'v21';

const TOKEN_KEY = 'glowtive.token';
let token = null;

export const tokenStore = {
  async load() {
    try { token = await AsyncStorage.getItem(TOKEN_KEY); } catch { token = null; }
    return token;
  },
  async save(t) {
    token = t;
    try { await AsyncStorage.setItem(TOKEN_KEY, t); } catch {}
  },
  async clear() {
    token = null;
    try { await AsyncStorage.removeItem(TOKEN_KEY); } catch {}
  },
};

// remembers that onboarding was already shown on this device
const ONBOARDED_KEY = 'glowtive.onboarded';
export const onboarding = {
  async seen() { try { return (await AsyncStorage.getItem(ONBOARDED_KEY)) === '1'; } catch { return false; } },
  async markSeen() { try { await AsyncStorage.setItem(ONBOARDED_KEY, '1'); } catch {} },
};

export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields || {};
  }
}

export async function request(method, path, { body, form, signal, timeoutMs = 20000 } = {}) {
  // abort if the server doesn't answer in time (or the caller cancels)
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort('timeout'), timeoutMs);
  signal?.addEventListener?.('abort', () => controller.abort('cancel'));
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: form || (body ? JSON.stringify(body) : undefined),
    });
  } catch (e) {
    clearTimeout(timer);
    if (signal?.aborted) throw Object.assign(new Error('cancelled'), { name: 'AbortError' });
    if (controller.signal.aborted) throw new ApiError(0, 'timeout', 'The server took too long to answer. Please try again.');
    console.warn('[api] network error', method, path, e?.message);
    throw new ApiError(0, 'network', `Connection to the server failed (${API_URL}${path}). ${e?.message || ''}`.trim());
  }
  clearTimeout(timer);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || 'error', data.message || 'Something went wrong', data.fields);
  return data;
}

// "/uploads/x.jpg" → full URL
export const imageUri = (p) => (!p ? null : p.startsWith('http') || p.startsWith('file:') || p.startsWith('blob:') ? p : `${API_URL}${p}`);

// Phone photos are big → shrink to 1080px JPEG and send as base64 JSON
// (more reliable on iPhone/Expo Go than multipart file uploads)
async function photoPayload(uri) {
  if (Platform.OS === 'web') {
    const form = new FormData();
    const blob = await (await fetch(uri)).blob();
    form.append('image', blob, `scan.${(blob.type.split('/')[1] || 'jpg')}`);
    return { form };
  }
  const image = await ImageManipulator.manipulate(uri).resize({ width: 1080 }).renderAsync();
  const result = await image.saveAsync({ compress: 0.6, format: SaveFormat.JPEG, base64: true });
  return { body: { imageBase64: result.base64, mimeType: 'image/jpeg' } };
}

// ---- endpoints ----
export const api = {
  signUp: (b) => request('POST', '/auth/signup', { body: b }),            // FR-1.1
  signIn: (b) => request('POST', '/auth/signin', { body: b }),            // FR-1.2 (then OTP)
  verifyOtp: (b) => request('POST', '/auth/verify-otp', { body: b }),
  resendOtp: (b) => request('POST', '/auth/resend-otp', { body: b }),
  forgotPassword: (b) => request('POST', '/auth/forgot-password', { body: b }), // FR-1.4
  resetPassword: (b) => request('POST', '/auth/reset-password', { body: b }),
  signOut: () => request('POST', '/auth/signout'),                        // FR-1.3

  me: () => request('GET', '/me'),
  updateMe: (b) => request('PATCH', '/me', { body: b }),
  changePassword: (b) => request('POST', '/me/password', { body: b }),
  saveAllergies: (allergies) => request('PUT', '/me/allergies', { body: { allergies } }), // FR-3
  scans: () => request('GET', '/me/scans'),

  // FR-2.3: submit the photo for ingredient extraction (AI can take a few seconds → longer timeout)
  scan: async (uri, { category, signal } = {}) => {
    const payload = await photoPayload(uri);
    if (payload.body) payload.body.category = category;
    else if (category) payload.form.append('category', category);
    return request('POST', '/scan', { ...payload, signal, timeoutMs: 90000 });
  },
  product: (id) => request('GET', `/products/${id}`),                      // FR-4 analysis
  // FR-5 + FR-6: filters = ['cheaper','organic'] (both allowed), sort, paging
  alternatives: (id, { filters = [], sort = 'recommended', page = 1, limit = 10 } = {}) => {
    const q = new URLSearchParams({ sort, page: String(page), limit: String(limit) });
    if (filters.length) q.set('filter', filters.join(','));
    return request('GET', `/products/${id}/alternatives?${q}`);
  },
};
