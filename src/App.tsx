import React, { useState, useEffect } from 'react';
import {
  Trainer,
  AppTab,
  PlatformMode,
  Subscription,
  Message,
  AuthUser,
  Appointment,
  TrainerCredentialDoc
} from './types';
import {
  INITIAL_TRAINERS,
  INITIAL_MESSAGES,
  INITIAL_APPOINTMENTS,
  INITIAL_CREDENTIAL_DOCS,
  DEFAULT_CLIENT_SUBSCRIPTION
} from './data/initialData';
import { getStoredUser, signOutUser } from './services/authService';
import { PlatformBar } from './components/PlatformBar';
import { DeviceFrame } from './components/DeviceFrame';
import { Navigation } from './components/Navigation';
import { TrainerSearch } from './components/TrainerSearch';
import { VettingSafetyPage } from './components/VettingSafetyPage';
import { PlansPricingPage } from './components/PlansPricingPage';
import { SecureMessaging } from './components/SecureMessaging';
import { AdminSection } from './components/AdminSection';
import { AuthGate } from './components/AuthGate';
import { ClientDashboard } from './components/ClientDashboard';
import { TrainerCalendarView } from './components/TrainerCalendarView';
import { TrainerCredentialsView } from './components/TrainerCredentialsView';
import { LogoutView } from './components/LogoutView';

const STORAGE_KEY_TRAINERS = 'bookatrainer_trainers_v1';
const STORAGE_KEY_SUB = 'bookatrainer_subscription_v1';
const STORAGE_KEY_SUB_INITIALIZED = 'bookatrainer_subscription_init_v1';
const STORAGE_KEY_MESSAGES = 'bookatrainer_messages_v1';
const STORAGE_KEY_APPOINTMENTS = 'bookatrainer_appointments_v1';
const STORAGE_KEY_CREDENTIALS = 'bookatrainer_credentials_v1';

export default function App() {
  // Platform simulation mode (iOS iPhone, Android Pixel, or Full Responsive Web)
  const [platformMode, setPlatformMode] = useState<PlatformMode>('web');

  // Federated OAuth user (Google, Microsoft, or Meta)
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => getStoredUser());
  const [lastSignedOutUser, setLastSignedOutUser] = useState<{
    name: string;
    role: AuthUser['role'];
    provider: AuthUser['provider'];
  } | null>(null);

  // Navigation tab (start on trainer bookings if already signed in as trainer)
  const [currentTab, setCurrentTab] = useState<AppTab>(() => {
    const existing = getStoredUser();
    if (existing?.role === 'trainer') return 'trainer';
    if (existing?.role === 'client') return 'client';
    return 'search';
  });
  const [navHistory, setNavHistory] = useState<AppTab[]>(['search']);

  // Trainers state with local persistence
  const [trainers, setTrainers] = useState<Trainer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_TRAINERS) || localStorage.getItem('fitlink_trainers_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved trainers', e);
      }
    }
    return INITIAL_TRAINERS;
  });

  // Stripe subscription state (seeded with default demo plan on first load)
  const [subscription, setSubscription] = useState<Subscription | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_SUB) || localStorage.getItem('fitlink_subscription_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse subscription', e);
      }
    }
    if (!localStorage.getItem(STORAGE_KEY_SUB_INITIALIZED)) {
      localStorage.setItem(STORAGE_KEY_SUB_INITIALIZED, 'true');
      return DEFAULT_CLIENT_SUBSCRIPTION;
    }
    return null;
  });

  // Appointments state with local persistence
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_APPOINTMENTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved appointments', e);
      }
    }
    return INITIAL_APPOINTMENTS;
  });

  // Trainer accreditation certificates state with local persistence
  const [credentialDocs, setCredentialDocs] = useState<TrainerCredentialDoc[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_CREDENTIALS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved credentials', e);
      }
    }
    return INITIAL_CREDENTIAL_DOCS;
  });

  // Messages state
  const [messages, setMessages] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_MESSAGES) || localStorage.getItem('fitlink_messages_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved messages', e);
      }
    }
    return INITIAL_MESSAGES;
  });

  // Active chat coach id
  const [activeTrainerChatId, setActiveTrainerChatId] = useState<string>('tr-1');

  // Tagged trainer when jumping to plans page
  const [preSelectedTrainerId, setPreSelectedTrainerId] = useState<string | null>(null);

  // Target ZIP when jumping from Admin to Search
  const [searchZipRequest, setSearchZipRequest] = useState<{ zip: string; seq: number } | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TRAINERS, JSON.stringify(trainers));
  }, [trainers]);

  useEffect(() => {
    if (subscription) {
      localStorage.setItem(STORAGE_KEY_SUB, JSON.stringify(subscription));
    } else {
      localStorage.removeItem(STORAGE_KEY_SUB);
    }
  }, [subscription]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_APPOINTMENTS, JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CREDENTIALS, JSON.stringify(credentialDocs));
  }, [credentialDocs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  }, [messages]);

  // Handle Tab Navigation with history
  const handleSelectTab = (newTab: AppTab) => {
    setNavHistory((prev) => [...prev, newTab]);
    setCurrentTab(newTab);
  };

  const handleDeviceBack = () => {
    if (navHistory.length > 1) {
      const nextHistory = [...navHistory];
      nextHistory.pop();
      const prevTab = nextHistory[nextHistory.length - 1];
      setNavHistory(nextHistory);
      setCurrentTab(prevTab);
    }
  };

  // Auth handlers
  const handleAuthenticated = (user: AuthUser) => {
    setAuthUser(user);
    setLastSignedOutUser(null);
    if (currentTab === 'messages') {
      return;
    }
    if (user.role === 'trainer') {
      handleSelectTab(
        currentTab === 'admin' || currentTab === 'credentials' ? currentTab : 'trainer'
      );
    } else {
      handleSelectTab('client');
    }
  };

  const handleSignOut = async () => {
    if (authUser) {
      setLastSignedOutUser({
        name: authUser.name,
        role: authUser.role,
        provider: authUser.provider
      });
    }
    await signOutUser();
    setAuthUser(null);
    handleSelectTab('loggedout');
  };

  const handleOpenSignIn = () => {
    handleSelectTab('client');
  };

  // Start chat with a specific trainer from card or modal
  const handleStartMessageWithTrainer = (trainerId: string) => {
    setActiveTrainerChatId(trainerId);
    handleSelectTab('messages');

    if (!messages[trainerId]) {
      const coach = trainers.find((t) => t.id === trainerId);
      const coachName = coach ? coach.name : 'Your Coach';
      const initialThread: Message[] = [
        {
          id: 'welcome-' + Date.now(),
          trainerId,
          sender: 'trainer',
          text: `Hi there! I am ${coachName}. Thanks for reaching out. Are you interested in in-home training or meeting at a local gym?`,
          timestamp: 'Just now',
          status: 'delivered'
        }
      ];
      setMessages((prev) => ({
        ...prev,
        [trainerId]: initialThread
      }));
    }
  };

  // User selects a plan for a specific trainer
  const handleSelectPlanForTrainer = (trainerId: string) => {
    setPreSelectedTrainerId(trainerId);
    handleSelectTab('plans');
  };

  // Appointment actions
  const handleCreateAppointment = (newAppointment: Appointment) => {
    setAppointments((prev) => [...prev, newAppointment]);
  };

  const handleUpdateAppointment = (updated: Appointment) => {
    setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleUpdateAppointmentStatus = (
    appointmentId: string,
    status: Appointment['status']
  ) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? { ...a, status } : a))
    );
  };

  const handleCancelAppointment = (appointmentId: string) => {
    if (confirm('Cancel this scheduled appointment?')) {
      handleUpdateAppointmentStatus(appointmentId, 'cancelled');
    }
  };

  // Delete an individual message from a conversation thread
  const handleDeleteMessage = (trainerId: string, messageId: string) => {
    setMessages((prev) => ({
      ...prev,
      [trainerId]: (prev[trainerId] || []).filter((m) => m.id !== messageId)
    }));
  };

  // Credential document actions
  const handleAddCredential = (doc: TrainerCredentialDoc) => {
    setCredentialDocs((prev) => [doc, ...prev]);
  };

  const handleDeleteCredential = (id: string) => {
    if (confirm('Remove this certificate from your accreditation vault?')) {
      setCredentialDocs((prev) => prev.filter((c) => c.id !== id));
    }
  };

  // Send message and simulate realistic coach reply
  const handleSendMessage = (trainerId: string, text: string, options?: Partial<Message>) => {
    const userMsg: Message = {
      id: 'msg-' + Date.now(),
      trainerId,
      sender: 'user',
      text,
      timestamp: 'Just now',
      status: 'sent',
      ...options
    };

    setMessages((prev) => ({
      ...prev,
      [trainerId]: [...(prev[trainerId] || []), userMsg]
    }));

    setTimeout(() => {
      let replyText = `Thanks for your note! I have received your request and will make sure our training program matches your exact goals.`;

      if (options?.isLocationShare) {
        replyText = `Great location! I have noted the address. I'll bring resistance bands, suspension straps, and agility gear.`;
      } else if (options?.sessionProposal) {
        replyText = `Perfect! I have reviewed your proposed ${options.sessionProposal.durationMinutes || 60}-minute session (${options.sessionProposal.date} @ ${options.sessionProposal.time}) and added it to my calendar.`;
      } else if (text.toLowerCase().includes('home')) {
        replyText = `In-home sessions are fantastic. I bring clean sanitized gear and need just an open 6x6 area. What time of day works best?`;
      } else if (text.toLowerCase().includes('gym')) {
        replyText = `Meeting at the gym is great! Which club do you prefer, or should we use your building fitness center?`;
      } else {
        replyText = `Sounds great! Feel free to choose either the 4-session ($169/mo) or 8-session ($250/mo) tier on our Plans tab, and we will get started right away!`;
      }

      const coachReply: Message = {
        id: 'reply-' + Date.now(),
        trainerId,
        sender: 'trainer',
        text: replyText,
        timestamp: 'Just now',
        status: 'delivered'
      };

      setMessages((prev) => ({
        ...prev,
        [trainerId]: [...(prev[trainerId] || []), coachReply]
      }));
    }, 1200);
  };

  // Admin Actions
  const handleAddTrainer = (newTrainer: Trainer) => {
    setTrainers((prev) => [newTrainer, ...prev]);
  };

  const handleDeleteTrainer = (id: string) => {
    if (confirm('Are you sure you want to remove this trainer from the directory?')) {
      setTrainers((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const handleToggleTrainerStatus = (id: string) => {
    setTrainers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t))
    );
  };

  const handleResetTrainers = () => {
    if (confirm('Reset to initial certified trainers dataset?')) {
      setTrainers(INITIAL_TRAINERS);
      localStorage.removeItem(STORAGE_KEY_TRAINERS);
    }
  };

  const handleViewTrainerInSearch = (zip: string) => {
    setSearchZipRequest((prev) => ({ zip, seq: (prev?.seq ?? 0) + 1 }));
    handleSelectTab('search');
  };

  const totalUnreadCount = 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Device View Switcher Ribbon */}
      <PlatformBar
        platformMode={platformMode}
        onPlatformChange={(mode) => setPlatformMode(mode)}
      />

      {/* Frame: Renders in iPhone/Pixel Chassis or Web Mode */}
      <DeviceFrame
        platformMode={platformMode}
        onBack={handleDeviceBack}
        canGoBack={navHistory.length > 1}
      >
        {/* If in Web mode, top navigation sits here */}
        {platformMode === 'web' && (
          <Navigation
            currentTab={currentTab}
            onSelectTab={handleSelectTab}
            platformMode={platformMode}
            unreadCount={totalUnreadCount}
            authUser={authUser}
            onSignOut={handleSignOut}
          />
        )}

        {/* Dynamic Screen Content Based on Current Tab */}
        <div className="flex-1 pb-16 sm:pb-4">
          {currentTab === 'search' && (
            <TrainerSearch
              trainers={trainers}
              platformMode={platformMode}
              onStartMessage={handleStartMessageWithTrainer}
              onSelectPlanForTrainer={handleSelectPlanForTrainer}
              zipRequest={searchZipRequest}
            />
          )}

          {currentTab === 'vetting' && <VettingSafetyPage />}

          {currentTab === 'plans' && (
            <PlansPricingPage
              platformMode={platformMode}
              activeSubscription={authUser?.role === 'client' ? subscription : null}
              onUpdateSubscription={setSubscription}
              trainers={trainers}
              preSelectedTrainerId={preSelectedTrainerId}
            />
          )}

          {/* Dedicated Logout View */}
          {currentTab === 'loggedout' && (
            <LogoutView
              lastSignedOutUser={lastSignedOutUser}
              onSignBackIn={handleOpenSignIn}
              onBrowsePublic={() => handleSelectTab('search')}
            />
          )}

          {/* Client View — Behind OAuth Login */}
          {currentTab === 'client' &&
            (authUser?.role === 'client' ? (
              <ClientDashboard
                user={authUser}
                platformMode={platformMode}
                subscription={subscription}
                appointments={appointments}
                trainers={trainers}
                onCreateAppointment={handleCreateAppointment}
                onCancelAppointment={handleCancelAppointment}
                onMessageTrainer={handleStartMessageWithTrainer}
                onGoToPlans={() => handleSelectTab('plans')}
              />
            ) : (
              <AuthGate
                onAuthenticated={handleAuthenticated}
                trainers={trainers}
                platformMode={platformMode}
                defaultRole="client"
                currentUser={authUser}
                requiredRole={authUser ? 'client' : undefined}
                onSignOut={handleSignOut}
                contextTitle="Sign in to BookATrainer"
                contextDescription="Choose Client or Trainer view and sign in with Google, Microsoft, or Meta."
              />
            ))}

          {/* Trainer Bookings / Calendar View — Behind OAuth Login */}
          {currentTab === 'trainer' &&
            (authUser?.role === 'trainer' ? (
              <TrainerCalendarView
                user={authUser}
                platformMode={platformMode}
                appointments={appointments}
                onCreateAppointment={handleCreateAppointment}
                onUpdateAppointment={handleUpdateAppointment}
                onUpdateStatus={handleUpdateAppointmentStatus}
              />
            ) : (
              <AuthGate
                onAuthenticated={handleAuthenticated}
                trainers={trainers}
                platformMode={platformMode}
                defaultRole="trainer"
                currentUser={authUser}
                requiredRole="trainer"
                onSignOut={handleSignOut}
                contextTitle="Trainer Bookings Sign-In"
                contextDescription="Sign in with your Google, Microsoft, or Meta trainer account to manage bookings and client meeting locations."
              />
            ))}

          {/* Trainer Certificates of Accreditation — Behind Trainer OAuth Login */}
          {currentTab === 'credentials' &&
            (authUser?.role === 'trainer' ? (
              <TrainerCredentialsView
                user={authUser}
                platformMode={platformMode}
                credentials={credentialDocs}
                onAddCredential={handleAddCredential}
                onDeleteCredential={handleDeleteCredential}
              />
            ) : (
              <AuthGate
                onAuthenticated={handleAuthenticated}
                trainers={trainers}
                platformMode={platformMode}
                defaultRole="trainer"
                currentUser={authUser}
                requiredRole="trainer"
                onSignOut={handleSignOut}
                contextTitle="Trainer Accreditation Sign-In"
                contextDescription="Sign in with your trainer account to upload and manage certificates of accreditation."
              />
            ))}

          {/* Messages — Behind OAuth Login */}
          {currentTab === 'messages' &&
            (authUser ? (
              <SecureMessaging
                trainers={trainers}
                platformMode={platformMode}
                activeTrainerId={activeTrainerChatId}
                onSelectTrainer={(id) => setActiveTrainerChatId(id)}
                messages={messages}
                onSendMessage={handleSendMessage}
                onDeleteMessage={handleDeleteMessage}
                userZip="90210"
                authUser={authUser}
                onCreateAppointment={handleCreateAppointment}
              />
            ) : (
              <AuthGate
                onAuthenticated={handleAuthenticated}
                trainers={trainers}
                defaultRole="client"
                contextTitle="Sign in to Access Messages"
                contextDescription="Direct encrypted messaging with trainers requires a Google, Microsoft, or Meta login."
              />
            ))}

          {/* Admin / Roster — Behind Trainer OAuth Login */}
          {currentTab === 'admin' &&
            (authUser?.role === 'trainer' ? (
              <AdminSection
                trainers={trainers}
                onAddTrainer={handleAddTrainer}
                onDeleteTrainer={handleDeleteTrainer}
                onToggleTrainerStatus={handleToggleTrainerStatus}
                onViewTrainerInSearch={handleViewTrainerInSearch}
                onResetTrainers={handleResetTrainers}
              />
            ) : (
              <AuthGate
                onAuthenticated={handleAuthenticated}
                trainers={trainers}
                defaultRole="trainer"
                currentUser={authUser}
                requiredRole="trainer"
                onSignOut={handleSignOut}
                contextTitle="Trainer / Admin Sign-In Required"
                contextDescription="Sign in with a Trainer account via Google, Microsoft, or Meta to manage the trainer roster."
              />
            ))}
        </div>

        {/* If in Mobile mode (iOS or Android), bottom tab navigation bar */}
        {platformMode !== 'web' && (
          <Navigation
            currentTab={currentTab}
            onSelectTab={handleSelectTab}
            platformMode={platformMode}
            unreadCount={totalUnreadCount}
            authUser={authUser}
            onSignOut={handleSignOut}
          />
        )}
      </DeviceFrame>
    </div>
  );
}
