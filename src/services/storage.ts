import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const webStorage = () => (typeof window === 'undefined' ? undefined : window.sessionStorage);
const webPreferences = () => (typeof window === 'undefined' ? undefined : window.localStorage);

/** Sensitive values use platform secure storage. Web falls back to session-only storage. */
export async function getSessionValue(key: string) {
  if (Platform.OS === 'web') return webStorage()?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

export async function setSessionValue(key: string, value: string) {
  if (Platform.OS === 'web') { webStorage()?.setItem(key, value); return; }
  await SecureStore.setItemAsync(key, value);
}

export async function deleteSessionValue(key: string) {
  if (Platform.OS === 'web') { webStorage()?.removeItem(key); return; }
  await SecureStore.deleteItemAsync(key);
}

/** Non-sensitive UI preferences may persist in browser local storage. */
export async function getPreference(key: string) {
  if (Platform.OS === 'web') return webPreferences()?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

export async function setPreference(key: string, value: string) {
  if (Platform.OS === 'web') { webPreferences()?.setItem(key, value); return; }
  await SecureStore.setItemAsync(key, value);
}
