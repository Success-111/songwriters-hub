// lib/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Universal storage for Supabase
 * - React Native: uses AsyncStorage
 * - Web: uses no-op functions to prevent "window is not defined"
 *   (optionally you can replace with localStorage for real Web persistence)
 */
export const storage = typeof window === 'undefined' ? AsyncStorage : {
  getItem: async (_key: string) => null,
  setItem: async (_key: string, _value: string) => {},
  removeItem: async (_key: string) => {},
};