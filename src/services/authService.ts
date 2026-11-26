import { AuthProvider, AuthUser, UserRole } from '../types';

const STORAGE_KEY_AUTH = 'bookatrainer_auth_v1';

const PROVIDER_PROFILES: Record<
  AuthProvider,
  Record<UserRole, { name: string; email: string; avatarUrl: string }>
> = {
  google: {
    client: {
      name: 'Alex Rivera',
      email: 'alex.rivera@gmail.com',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
    },
    trainer: {
      name: 'Marcus Vance',
      email: 'marcus.vance@gmail.com',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    }
  },
  microsoft: {
    client: {
      name: 'Alex Rivera',
      email: 'alex.rivera@outlook.com',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
    },
    trainer: {
      name: 'Marcus Vance',
      email: 'marcus.vance@outlook.com',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    }
  },
  meta: {
    client: {
      name: 'Alex Rivera',
      email: 'alex.rivera@meta.example.com',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
    },
    trainer: {
      name: 'Marcus Vance',
      email: 'marcus.vance@meta.example.com',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    }
  }
};

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && parsed.id && parsed.provider && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function signInWithOAuthProvider(
  provider: AuthProvider,
  role: UserRole,
  trainerProfile?: { id: string; name: string; avatarUrl: string }
): Promise<AuthUser> {
  // Simulated OAuth handoff delay; swap this function body with Firebase/Supabase/Auth0 SDK
  // when wiring production OAuth credentials.
  await new Promise((resolve) => setTimeout(resolve, 650));

  const template = PROVIDER_PROFILES[provider][role];
  const user: AuthUser = {
    id: role === 'client' ? 'client-alex' : `trainer-${trainerProfile?.id || 'tr-1'}`,
    name: role === 'trainer' && trainerProfile ? trainerProfile.name : template.name,
    email:
      role === 'trainer' && trainerProfile
        ? `${trainerProfile.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@${provider === 'google' ? 'gmail.com' : provider === 'microsoft' ? 'outlook.com' : 'meta.example.com'}`
        : template.email,
    avatarUrl: role === 'trainer' && trainerProfile ? trainerProfile.avatarUrl : template.avatarUrl,
    provider,
    role,
    trainerId: role === 'trainer' ? trainerProfile?.id || 'tr-1' : undefined
  };

  localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
  return user;
}

export async function signOutUser(): Promise<void> {
  localStorage.removeItem(STORAGE_KEY_AUTH);
}

export function getProviderLabel(provider: AuthProvider): string {
  switch (provider) {
    case 'google':
      return 'Google';
    case 'microsoft':
      return 'Microsoft';
    case 'meta':
      return 'Meta';
  }
}
