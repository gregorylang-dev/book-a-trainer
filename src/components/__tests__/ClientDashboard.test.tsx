import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ClientDashboard } from '../ClientDashboard';
import { PlansPricingPage } from '../PlansPricingPage';
import { INITIAL_TRAINERS, DEFAULT_CLIENT_SUBSCRIPTION } from '../../data/initialData';
import { Appointment, AuthUser } from '../../types';

const clientUser: AuthUser = {
  id: 'client-alex',
  name: 'Alex Rivera',
  email: 'alex.rivera@gmail.com',
  provider: 'google',
  role: 'client'
};

const sampleAppointments: Appointment[] = [
  {
    id: 'apt-used-1',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: '2026-11-20',
    startTime: '09:00',
    durationMinutes: 60,
    location: {
      formattedAddress: '452 Linden Terrace, Beverly Hills, CA 90210',
      locationType: 'home',
      validatedBy: 'fallback'
    },
    sessionType: 'Completed Strength Session',
    status: 'completed'
  },
  {
    id: 'apt-used-2',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: '2026-11-22',
    startTime: '10:00',
    durationMinutes: 45,
    location: {
      formattedAddress: 'Equinox Beverly Hills, 9601 Wilshire Blvd, Beverly Hills, CA 90210',
      locationType: 'gym',
      validatedBy: 'fallback'
    },
    sessionType: 'Completed Mobility Session',
    status: 'completed'
  },
  {
    id: 'apt-upcoming-1',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: '2026-11-28',
    startTime: '17:00',
    durationMinutes: 75,
    location: {
      formattedAddress: '452 Linden Terrace, Beverly Hills, CA 90210',
      locationType: 'home',
      validatedBy: 'fallback'
    },
    sessionType: 'Upcoming Power Workout',
    status: 'scheduled'
  }
];

describe('ClientDashboard', () => {
  it('shows accurate Appointments Used vs. Paid For metrics and switches upcoming/completed tabs', () => {
    render(
      <ClientDashboard
        user={clientUser}
        subscription={DEFAULT_CLIENT_SUBSCRIPTION}
        appointments={sampleAppointments}
        trainers={INITIAL_TRAINERS}
        onCreateAppointment={vi.fn()}
        onCancelAppointment={vi.fn()}
        onMessageTrainer={vi.fn()}
        onGoToPlans={vi.fn()}
      />
    );

    expect(screen.getByText('2 of 8 paid sessions used')).toBeInTheDocument();
    expect(screen.getByText('25% used')).toBeInTheDocument();
    expect(screen.getByText('Upcoming Power Workout')).toBeInTheDocument();
    expect(screen.getByText(/75 min/)).toBeInTheDocument();

    // Switch to Completed / Past tab
    fireEvent.click(screen.getByText(/Completed \/ Past \(2\)/i));
    expect(screen.getByText('Completed Strength Session')).toBeInTheDocument();
    expect(screen.getByText('Completed Mobility Session')).toBeInTheDocument();
  });
});

describe('PlansPricingPage', () => {
  it('hides the active membership banner when activeSubscription is null (logged out)', () => {
    render(
      <PlansPricingPage
        activeSubscription={null}
        onUpdateSubscription={vi.fn()}
        trainers={INITIAL_TRAINERS}
      />
    );

    expect(screen.queryByText(/Your Current Active Membership/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Your Current Plan/i)).not.toBeInTheDocument();
  });

  it('shows the active membership banner when signed in as a client with a subscription', () => {
    render(
      <PlansPricingPage
        activeSubscription={DEFAULT_CLIENT_SUBSCRIPTION}
        onUpdateSubscription={vi.fn()}
        trainers={INITIAL_TRAINERS}
      />
    );

    expect(screen.getByText(/Your Current Active Membership/i)).toBeInTheDocument();
    expect(screen.getByText(/Your Current Plan/i)).toBeInTheDocument();
  });
});
