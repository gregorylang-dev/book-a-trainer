import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrainerCalendarView } from '../TrainerCalendarView';
import { TrainerCredentialsView } from '../TrainerCredentialsView';
import { INITIAL_CREDENTIAL_DOCS } from '../../data/initialData';
import { Appointment, AuthUser } from '../../types';

const trainerUser: AuthUser = {
  id: 'trainer-tr-1',
  name: 'Marcus Vance',
  email: 'marcus.vance@gmail.com',
  provider: 'google',
  role: 'trainer',
  trainerId: 'tr-1'
};

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

describe('TrainerCalendarView (Mobile Dropdown Date Picker)', () => {
  it('renders a dropdown date picker on mobile instead of the inline month grid and displays selected day bookings', () => {
    const today = todayIso();
    const appointments: Appointment[] = [
      {
        id: 'apt-m1',
        clientId: 'client-alex',
        clientName: 'Alex Rivera',
        trainerId: 'tr-1',
        trainerName: 'Marcus Vance',
        date: today,
        startTime: '17:00',
        durationMinutes: 60,
        location: {
          formattedAddress: '452 Linden Terrace, Beverly Hills, CA 90210',
          locationType: 'home',
          validatedBy: 'fallback'
        },
        sessionType: 'Strength & Hypertrophy',
        status: 'scheduled'
      }
    ];
    const onUpdateStatus = vi.fn();

    render(
      <TrainerCalendarView
        user={trainerUser}
        platformMode="ios"
        appointments={appointments}
        onCreateAppointment={vi.fn()}
        onUpdateAppointment={vi.fn()}
        onUpdateStatus={onUpdateStatus}
      />
    );

    // Dropdown trigger exists in mobile view
    const dropdownBtn = screen.getByRole('button', { name: /1 appointment/i });
    expect(dropdownBtn).toBeInTheDocument();

    // Stats cards vertically stack in single column on mobile
    const todayStatCard = screen.getByText('Sessions today').closest('.grid');
    expect(todayStatCard?.className).toContain('grid-cols-1');
    expect(todayStatCard?.className).not.toContain('lg:grid-cols-4');

    // Opening the dropdown shows the legend for highlighted appointment days
    fireEvent.click(dropdownBtn);
    expect(screen.getByText(/Highlighted days have appointments/i)).toBeInTheDocument();

    // Today's appointment is visible with client, location, and duration
    expect(screen.getByText('Alex Rivera')).toBeInTheDocument();
    expect(screen.getByText(/60 min duration/i)).toBeInTheDocument();
    expect(screen.getByText(/452 Linden Terrace/i)).toBeInTheDocument();

    // Mark Completed triggers status update
    fireEvent.click(screen.getByRole('button', { name: /Mark Completed/i }));
    expect(onUpdateStatus).toHaveBeenCalledWith('apt-m1', 'completed');
  });
});

describe('TrainerCredentialsView', () => {
  it('renders existing certificates and allows uploading a valid PDF certificate of accreditation', () => {
    const onAddCredential = vi.fn();
    const { container } = render(
      <TrainerCredentialsView
        user={trainerUser}
        credentials={INITIAL_CREDENTIAL_DOCS}
        onAddCredential={onAddCredential}
        onDeleteCredential={vi.fn()}
      />
    );

    expect(screen.getByText(/Certified Strength & Conditioning Specialist/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Certified Personal Trainer/i), {
      target: { value: 'NASM Corrective Exercise Specialist' }
    });
    fireEvent.change(screen.getByPlaceholderText(/NASM-1048291/i), {
      target: { value: 'NASM-CES-5521' }
    });

    const fileInput = container.querySelector('#cred-file-input') as HTMLInputElement;
    const pdfFile = new File(['%PDF-1.4 mock'], 'nasm_ces.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });

    fireEvent.click(screen.getByRole('button', { name: /Submit Certificate for Verification/i }));

    expect(onAddCredential).toHaveBeenCalledTimes(1);
    const added = onAddCredential.mock.calls[0][0];
    expect(added.title).toBe('NASM Corrective Exercise Specialist');
    expect(added.credentialNumber).toBe('NASM-CES-5521');
    expect(added.fileName).toBe('nasm_ces.pdf');
    expect(added.status).toBe('pending_review');
  });
});
