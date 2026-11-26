import { describe, it, expect, vi } from 'vitest';
import {
  signInWithOAuthProvider,
  getStoredUser,
  signOutUser,
  getProviderLabel
} from '../authService';

describe('authService', () => {
  it('signs in a client via Google, Microsoft, or Meta and persists to localStorage', async () => {
    vi.useFakeTimers();
    const promise = signInWithOAuthProvider('google', 'client');
    await vi.runAllTimersAsync();
    const user = await promise;
    vi.useRealTimers();

    expect(user.role).toBe('client');
    expect(user.provider).toBe('google');
    expect(getStoredUser()).toEqual(user);
  });

  it('signs in a trainer with a specific trainer profile and clears state on signOut', async () => {
    vi.useFakeTimers();
    const promise = signInWithOAuthProvider('microsoft', 'trainer', {
      id: 'tr-2',
      name: 'Elena Rostova',
      avatarUrl: 'https://example.com/elena.jpg'
    });
    await vi.runAllTimersAsync();
    const user = await promise;
    vi.useRealTimers();

    expect(user.role).toBe('trainer');
    expect(user.trainerId).toBe('tr-2');
    expect(user.name).toBe('Elena Rostova');
    expect(user.provider).toBe('microsoft');

    await signOutUser();
    expect(getStoredUser()).toBeNull();
  });

  it('returns readable provider labels', () => {
    expect(getProviderLabel('google')).toBe('Google');
    expect(getProviderLabel('microsoft')).toBe('Microsoft');
    expect(getProviderLabel('meta')).toBe('Meta');
  });
});
