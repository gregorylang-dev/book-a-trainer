import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthGate } from '../AuthGate';
import { LogoutView } from '../LogoutView';
import { Navigation } from '../Navigation';
import { INITIAL_TRAINERS } from '../../data/initialData';
import { AuthUser } from '../../types';

describe('AuthGate', () => {
  it('offers Google, Microsoft, and Meta OAuth logins with no local password input', () => {
    const onAuthenticated = vi.fn();
    const { container } = render(
      <AuthGate onAuthenticated={onAuthenticated} trainers={INITIAL_TRAINERS} />
    );

    expect(screen.getByText(/Continue with Google/i)).toBeInTheDocument();
    expect(screen.getByText(/Continue with Microsoft/i)).toBeInTheDocument();
    expect(screen.getByText(/Continue with Meta/i)).toBeInTheDocument();
    expect(container.querySelector('input[type="password"]')).toBeNull();
  });
});

describe('LogoutView', () => {
  it('displays signed-out user details and wires sign-back-in and public-browse actions', () => {
    const onSignBackIn = vi.fn();
    const onBrowsePublic = vi.fn();

    render(
      <LogoutView
        lastSignedOutUser={{ name: 'Marcus Vance', role: 'trainer', provider: 'google' }}
        onSignBackIn={onSignBackIn}
        onBrowsePublic={onBrowsePublic}
      />
    );

    expect(screen.getByText(/You've been logged out/i)).toBeInTheDocument();
    expect(screen.getByText(/Marcus Vance/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Sign Back In/i));
    expect(onSignBackIn).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText(/Browse Public Trainer Directory/i));
    expect(onBrowsePublic).toHaveBeenCalledTimes(1);
  });
});

describe('Navigation', () => {
  it('hides public Find Trainers / Plans / How We Vet tabs when signed in as a trainer', () => {
    const trainerUser: AuthUser = {
      id: 'trainer-tr-1',
      name: 'Marcus Vance',
      email: 'marcus@gmail.com',
      provider: 'google',
      role: 'trainer',
      trainerId: 'tr-1'
    };
    const onSignOut = vi.fn();

    render(
      <Navigation
        currentTab="trainer"
        onSelectTab={vi.fn()}
        platformMode="web"
        unreadCount={0}
        authUser={trainerUser}
        onSignOut={onSignOut}
      />
    );

    expect(screen.getByText('Bookings')).toBeInTheDocument();
    expect(screen.getByText('Messages')).toBeInTheDocument();
    expect(screen.getByText('Certificates')).toBeInTheDocument();
    expect(screen.getByText('Roster')).toBeInTheDocument();
    expect(screen.getByText('Log Out')).toBeInTheDocument();

    expect(screen.queryByText('Find Trainers')).not.toBeInTheDocument();
    expect(screen.queryByText('How We Vet')).not.toBeInTheDocument();
    expect(screen.queryByText('Plans')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Log Out'));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it('shows public tabs and My Sessions when signed in as a client', () => {
    const clientUser: AuthUser = {
      id: 'client-alex',
      name: 'Alex Rivera',
      email: 'alex@outlook.com',
      provider: 'microsoft',
      role: 'client'
    };

    render(
      <Navigation
        currentTab="client"
        onSelectTab={vi.fn()}
        platformMode="web"
        unreadCount={0}
        authUser={clientUser}
        onSignOut={vi.fn()}
      />
    );

    expect(screen.getByText('Find Trainers')).toBeInTheDocument();
    expect(screen.getByText('My Sessions')).toBeInTheDocument();
    expect(screen.getByText('Plans')).toBeInTheDocument();
    expect(screen.getByText('Messages')).toBeInTheDocument();
  });
});
