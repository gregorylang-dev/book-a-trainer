import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SecureMessaging } from '../SecureMessaging';
import { INITIAL_TRAINERS, INITIAL_MESSAGES } from '../../data/initialData';
import { AuthUser } from '../../types';

const clientUser: AuthUser = {
  id: 'client-alex',
  name: 'Alex Rivera',
  email: 'alex.rivera@gmail.com',
  provider: 'google',
  role: 'client'
};

describe('SecureMessaging', () => {
  it('opens a chat from the conversations list on mobile and navigates back to chats', () => {
    const onSelectTrainer = vi.fn();
    render(
      <SecureMessaging
        trainers={INITIAL_TRAINERS}
        platformMode="ios"
        activeTrainerId="tr-1"
        onSelectTrainer={onSelectTrainer}
        messages={INITIAL_MESSAGES}
        onSendMessage={vi.fn()}
        onDeleteMessage={vi.fn()}
        userZip="90210"
        authUser={clientUser}
      />
    );

    const sidebar = screen.getByLabelText('Conversations');
    const chatPane = screen.getByLabelText('Active conversation');

    // Starts on chat list (sidebar visible, chat hidden)
    expect(sidebar).toHaveClass('flex');
    expect(sidebar).not.toHaveClass('hidden');
    expect(chatPane).toHaveClass('hidden');

    // Pick Marcus Vance's chat -> expands active chat, hides list
    fireEvent.click(screen.getByRole('button', { name: /Marcus Vance/i }));
    expect(onSelectTrainer).toHaveBeenCalledWith('tr-1');
    expect(sidebar).toHaveClass('hidden');
    expect(chatPane).not.toHaveClass('hidden');

    // Quick Actions is a dropdown on mobile
    const quickActionsBtn = screen.getByRole('button', { name: /Quick Actions/i });
    expect(screen.queryByRole('button', { name: /Share Home Address/i })).not.toBeInTheDocument();
    fireEvent.click(quickActionsBtn);
    expect(screen.getByRole('button', { name: /Share Home Address/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Suggest Gym Meeting/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Schedule Session/i })).toBeInTheDocument();

    // Tap Back to Chats -> returns to conversations list
    fireEvent.click(screen.getByRole('button', { name: /Chats/i }));
    expect(sidebar).not.toHaveClass('hidden');
    expect(chatPane).toHaveClass('hidden');
  });

  it('allows deleting individual messages across platforms', () => {
    const onDeleteMessage = vi.fn();
    render(
      <SecureMessaging
        trainers={INITIAL_TRAINERS}
        platformMode="web"
        activeTrainerId="tr-1"
        onSelectTrainer={vi.fn()}
        messages={INITIAL_MESSAGES}
        onSendMessage={vi.fn()}
        onDeleteMessage={onDeleteMessage}
        userZip="90210"
        authUser={clientUser}
      />
    );

    const deleteButtons = screen.getAllByRole('button', { name: 'Delete message' });
    expect(deleteButtons.length).toBe(INITIAL_MESSAGES['tr-1'].length);

    fireEvent.click(deleteButtons[0]);
    expect(onDeleteMessage).toHaveBeenCalledWith('tr-1', INITIAL_MESSAGES['tr-1'][0].id);
  });
});
