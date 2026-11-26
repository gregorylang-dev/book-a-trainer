import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrainerSearch } from '../TrainerSearch';
import { INITIAL_TRAINERS } from '../../data/initialData';

describe('TrainerSearch (Multi-select Specialties Dropdown)', () => {
  it('supports multi-selecting specialties, removing individual chips, and clearing all via All Specialties', () => {
    const { container } = render(
      <TrainerSearch
        trainers={INITIAL_TRAINERS}
        platformMode="web"
        onStartMessage={vi.fn()}
        onSelectPlanForTrainer={vi.fn()}
      />
    );

    // Expand search radius to Nationwide (100 miles) so all trainers are in range
    fireEvent.change(container.querySelector('#select-radius')!, {
      target: { value: '100' }
    });

    // Open Specialties dropdown
    const trigger = screen.getByRole('button', { name: /Specialties: All/i });
    fireEvent.click(trigger);

    // Multi-select two specialties from different trainers
    fireEvent.click(screen.getByRole('button', { name: 'Kettlebells' }));
    fireEvent.click(screen.getByRole('button', { name: 'Boxing & Mittwork' }));

    expect(screen.getByRole('button', { name: /Specialties \(2 selected\)/i })).toBeInTheDocument();
    expect(screen.getByText('Darius Thorne')).toBeInTheDocument();
    expect(screen.getByText('Javier Morales')).toBeInTheDocument();
    expect(screen.queryByText('Marcus Vance')).not.toBeInTheDocument();

    // Remove one chip individually
    fireEvent.click(screen.getByRole('button', { name: 'Remove Kettlebells' }));
    expect(screen.getByRole('button', { name: /Specialties \(1 selected\)/i })).toBeInTheDocument();
    expect(screen.queryByText('Darius Thorne')).not.toBeInTheDocument();
    expect(screen.getByText('Javier Morales')).toBeInTheDocument();

    // Clicking "All Specialties" inside the open dropdown unselects everything
    fireEvent.click(container.querySelector('#btn-specialty-all')!);
    expect(screen.getByRole('button', { name: /Specialties: All/i })).toBeInTheDocument();
    expect(screen.getByText('Marcus Vance')).toBeInTheDocument();
  });
});
