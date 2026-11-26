import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Home,
  Dumbbell,
  CheckCircle2,
  CreditCard,
  MessageSquare,
  Plus,
  ExternalLink,
  X,
  AlertCircle,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  Appointment,
  AuthUser,
  LocationType,
  PlatformMode,
  Subscription,
  Trainer,
  ValidatedLocation
} from '../types';
import { LocationAutocompleteInput } from './LocationAutocompleteInput';
import { buildGoogleMapsDirectionsUrl } from '../utils/googleMapsLoader';
import { getProviderLabel } from '../services/authService';

interface ClientDashboardProps {
  user: AuthUser;
  platformMode?: PlatformMode;
  subscription: Subscription | null;
  appointments: Appointment[];
  trainers: Trainer[];
  onCreateAppointment: (appointment: Appointment) => void;
  onCancelAppointment: (appointmentId: string) => void;
  onMessageTrainer: (trainerId: string) => void;
  onGoToPlans: () => void;
}

const DURATION_OPTIONS = [30, 45, 60, 75, 90, 120];

function formatTimeRange(startTime: string, durationMinutes: number): string {
  const [hStr, mStr] = startTime.split(':');
  const startTotal = Number(hStr) * 60 + Number(mStr);
  const endTotal = startTotal + durationMinutes;

  const fmt = (mins: number) => {
    const h24 = Math.floor(mins / 60) % 24;
    const m = mins % 60;
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
  };

  return `${fmt(startTotal)} – ${fmt(endTotal)}`;
}

function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({
  user,
  platformMode = 'web',
  subscription,
  appointments,
  trainers,
  onCreateAppointment,
  onCancelAppointment,
  onMessageTrainer,
  onGoToPlans
}) => {
  const isMobile = platformMode !== 'web';
  const [listFilter, setListFilter] = useState<'upcoming' | 'past'>('upcoming');
  const [showBookModal, setShowBookModal] = useState(false);

  // Booking form state
  const [selectedTrainerId, setSelectedTrainerId] = useState(trainers[0]?.id || 'tr-1');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [startTime, setStartTime] = useState('17:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [locationType, setLocationType] = useState<LocationType>('home');
  const [validatedLocation, setValidatedLocation] = useState<ValidatedLocation | null>(null);
  const [sessionType, setSessionType] = useState('Strength & Conditioning');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const clientAppointments = useMemo(
    () =>
      appointments
        .filter((a) => a.clientId === user.id)
        .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`)),
    [appointments, user.id]
  );

  const upcomingAppointments = useMemo(
    () => clientAppointments.filter((a) => a.status === 'scheduled'),
    [clientAppointments]
  );

  const completedAppointments = useMemo(
    () => clientAppointments.filter((a) => a.status === 'completed'),
    [clientAppointments]
  );

  const pastOrCancelled = useMemo(
    () => clientAppointments.filter((a) => a.status !== 'scheduled').reverse(),
    [clientAppointments]
  );

  // Paid vs Used calculations
  const totalPaid = subscription?.totalSessions ?? 0;
  const usedCount = completedAppointments.length;
  const scheduledCount = upcomingAppointments.length;
  const remainingUnbooked = Math.max(0, totalPaid - usedCount - scheduledCount);
  const remainingNotYetUsed = Math.max(0, totalPaid - usedCount);

  const usedPercent = totalPaid > 0 ? Math.min(100, (usedCount / totalPaid) * 100) : 0;
  const scheduledPercent =
    totalPaid > 0 ? Math.min(100 - usedPercent, (scheduledCount / totalPaid) * 100) : 0;

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!validatedLocation) {
      setFormError('Please select a validated address from the Google Maps suggestions.');
      return;
    }

    const trainer = trainers.find((t) => t.id === selectedTrainerId);
    if (!trainer) {
      setFormError('Please select a trainer.');
      return;
    }

    const newAppointment: Appointment = {
      id: 'apt-' + Date.now(),
      clientId: user.id,
      clientName: user.name,
      trainerId: trainer.id,
      trainerName: trainer.name,
      date,
      startTime,
      durationMinutes,
      location: { ...validatedLocation, locationType },
      sessionType: sessionType.trim() || 'Personal Training Session',
      notes: notes.trim() || undefined,
      status: 'scheduled'
    };

    onCreateAppointment(newAppointment);
    setShowBookModal(false);
    setValidatedLocation(null);
    setNotes('');
  };

  const displayedList = listFilter === 'upcoming' ? upcomingAppointments : pastOrCancelled;

  return (
    <div
      className={
        isMobile
          ? 'w-full px-3 py-4 space-y-4 animate-fadeIn overflow-x-hidden'
          : 'w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-fadeIn'
      }
    >
      {/* Header Banner */}
      <div
        className={`bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 rounded-3xl shadow-xl flex gap-4 ${
          isMobile
            ? 'p-4 flex-col'
            : 'p-5 sm:p-6 flex-col sm:flex-row sm:items-center justify-between'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {user.avatarUrl && (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-11 h-11 rounded-2xl object-cover border border-emerald-500/40 shrink-0"
            />
          )}
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">Client Portal • {getProviderLabel(user.provider)} SSO</span>
            </div>
            <h1 className={isMobile ? 'text-lg font-extrabold text-white tracking-tight' : 'text-xl sm:text-2xl font-extrabold text-white tracking-tight'}>
              Welcome back, {user.name.split(' ')[0]}
            </h1>
            <p className="text-xs text-slate-400">
              Track your upcoming workouts and monitor your monthly session balance.
            </p>
          </div>
        </div>

        <button
          id="btn-client-book-session"
          onClick={() => setShowBookModal(true)}
          className={`bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 shrink-0 ${
            isMobile ? 'w-full' : ''
          }`}
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Book Session</span>
        </button>
      </div>

      {/* Paid vs. Used Sessions Tracker */}
      <section className={`bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-4 ${isMobile ? 'p-4' : 'p-5 sm:p-6'}`}>
        <div className={`flex gap-3 ${isMobile ? 'flex-col' : 'flex-col sm:flex-row sm:items-center justify-between'}`}>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Appointments Used vs. Paid For</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {subscription
                ? `${subscription.planName} ($${subscription.price}/mo) • Renews ${subscription.renewalDate}`
                : 'No active monthly plan selected yet.'}
            </p>
          </div>

          <button
            onClick={onGoToPlans}
            className={`px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors ${
              isMobile ? 'w-full' : 'self-start sm:self-auto'
            }`}
          >
            {subscription ? 'Manage Plan' : 'Choose Monthly Plan'}
          </button>
        </div>

        {/* Stat Tiles — Vertically stacked on mobile, 4-col grid on web */}
        <div className={isMobile ? 'grid grid-cols-1 gap-2.5' : 'grid grid-cols-2 sm:grid-cols-4 gap-3'}>
          <div className={`bg-slate-950 border border-slate-800 rounded-2xl p-3.5 ${isMobile ? 'flex items-center justify-between' : ''}`}>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Used
              </div>
              <div className="text-[11px] text-slate-500">Completed sessions</div>
            </div>
            <div className={isMobile ? 'text-2xl font-black text-emerald-400' : 'text-2xl sm:text-3xl font-black text-emerald-400 mt-1'}>
              {usedCount}
            </div>
          </div>

          <div className={`bg-slate-950 border border-slate-800 rounded-2xl p-3.5 ${isMobile ? 'flex items-center justify-between' : ''}`}>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Paid For
              </div>
              <div className="text-[11px] text-slate-500">Monthly allowance</div>
            </div>
            <div className={isMobile ? 'text-2xl font-black text-white' : 'text-2xl sm:text-3xl font-black text-white mt-1'}>
              {totalPaid}
            </div>
          </div>

          <div className={`bg-slate-950 border border-slate-800 rounded-2xl p-3.5 ${isMobile ? 'flex items-center justify-between' : ''}`}>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Upcoming Booked
              </div>
              <div className="text-[11px] text-slate-500">On your schedule</div>
            </div>
            <div className={isMobile ? 'text-2xl font-black text-teal-400' : 'text-2xl sm:text-3xl font-black text-teal-400 mt-1'}>
              {scheduledCount}
            </div>
          </div>

          <div className={`bg-slate-950 border border-slate-800 rounded-2xl p-3.5 ${isMobile ? 'flex items-center justify-between' : ''}`}>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Remaining Credits
              </div>
              <div className="text-[11px] text-slate-500">
                {remainingUnbooked} open to book
              </div>
            </div>
            <div className={isMobile ? 'text-2xl font-black text-amber-300' : 'text-2xl sm:text-3xl font-black text-amber-300 mt-1'}>
              {remainingNotYetUsed}
            </div>
          </div>
        </div>

        {/* Stacked Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-semibold">
              {usedCount} of {totalPaid} paid sessions used
            </span>
            <span className="text-slate-400">
              {totalPaid > 0 ? Math.round((usedCount / totalPaid) * 100) : 0}% used
            </span>
          </div>
          <div className="h-3 w-full bg-slate-950 border border-slate-800 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${usedPercent}%` }}
              title={`${usedCount} used`}
            />
            <div
              className="bg-teal-400/60 h-full transition-all duration-500"
              style={{ width: `${scheduledPercent}%` }}
              title={`${scheduledCount} upcoming scheduled`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Used ({usedCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400/70" />
              Upcoming Scheduled ({scheduledCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700" />
              Unscheduled Paid ({remainingUnbooked})
            </span>
          </div>
        </div>
      </section>

      {/* Upcoming Appointments List */}
      <section className={`bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-4 ${isMobile ? 'p-4' : 'p-5 sm:p-6'}`}>
        <div className={`flex gap-3 border-b border-slate-800 pb-4 ${isMobile ? 'flex-col' : 'flex-col sm:flex-row sm:items-center justify-between'}`}>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>My Appointments</span>
            </h2>
            <p className="text-xs text-slate-400">
              All upcoming training sessions with validated meeting locations and durations.
            </p>
          </div>

          <div className={`flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs ${isMobile ? 'w-full' : 'self-start sm:self-auto'}`}>
            <button
              id="client-filter-upcoming"
              onClick={() => setListFilter('upcoming')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${isMobile ? 'flex-1' : ''} ${
                listFilter === 'upcoming'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Upcoming ({upcomingAppointments.length})
            </button>
            <button
              id="client-filter-past"
              onClick={() => setListFilter('past')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${isMobile ? 'flex-1' : ''} ${
                listFilter === 'past'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Completed / Past ({pastOrCancelled.length})
            </button>
          </div>
        </div>

        {displayedList.length === 0 ? (
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
            <Calendar className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-semibold text-white">
              {listFilter === 'upcoming'
                ? 'No upcoming appointments scheduled'
                : 'No completed sessions yet'}
            </p>
            {listFilter === 'upcoming' && (
              <button
                onClick={() => setShowBookModal(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold"
              >
                Schedule Your Next Workout
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {displayedList.map((apt) => {
              const trainer = trainers.find((t) => t.id === apt.trainerId);
              return (
                <article
                  key={apt.id}
                  className={`bg-slate-950/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-3.5 sm:p-4 flex gap-3.5 transition-colors overflow-hidden ${
                    isMobile ? 'flex-col' : 'flex-col md:flex-row md:items-center justify-between'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {trainer ? (
                      <img
                        src={trainer.avatarUrl}
                        alt={trainer.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400 shrink-0">
                        <Dumbbell className="w-5 h-5" />
                      </div>
                    )}

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-white">
                          {apt.sessionType}
                        </h3>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            apt.status === 'scheduled'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : apt.status === 'completed'
                              ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                              : 'bg-red-500/15 text-red-300 border border-red-500/30'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </div>

                      <div className="text-xs text-slate-300 font-medium">
                        with <span className="text-white font-bold">{apt.trainerName}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatReadableDate(apt.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {formatTimeRange(apt.startTime, apt.durationMinutes)} ({apt.durationMinutes} min)
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[11px]">
                          {apt.location.locationType === 'home' ? (
                            <Home className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Dumbbell className="w-3 h-3 text-teal-400" />
                          )}
                          <span>{apt.location.locationType === 'home' ? 'Home' : 'Gym'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-300 truncate">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate">{apt.location.formattedAddress}</span>
                        </span>
                        <a
                          href={buildGoogleMapsDirectionsUrl(apt.location.formattedAddress)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teal-400 hover:text-teal-300 inline-flex items-center gap-0.5 text-[11px] font-semibold shrink-0"
                        >
                          <span>Maps</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      {apt.notes && (
                        <p className="text-[11px] text-slate-400 italic pt-0.5">{apt.notes}</p>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      onClick={() => onMessageTrainer(apt.trainerId)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Message</span>
                    </button>
                    {apt.status === 'scheduled' && (
                      <button
                        onClick={() => onCancelAppointment(apt.id)}
                        title="Cancel appointment"
                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {apt.status === 'completed' && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-semibold px-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Counted</span>
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Book New Session Modal */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-md w-full max-h-[92vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <span>Book Training Session</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowBookModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Trainer</label>
                <select
                  value={selectedTrainerId}
                  onChange={(e) => setSelectedTrainerId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 focus:ring-1 focus:ring-emerald-500"
                >
                  {trainers.filter((t) => t.active).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Duration</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {DURATION_OPTIONS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMinutes(mins)}
                      className={`py-2 rounded-xl border font-semibold transition-colors ${
                        durationMinutes === mins
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {mins} min
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Meeting Location (Google Maps Validated)
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setLocationType('home')}
                    className={`p-2 rounded-xl border flex items-center justify-center gap-1.5 font-semibold ${
                      locationType === 'home'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Home</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocationType('gym')}
                    className={`p-2 rounded-xl border flex items-center justify-center gap-1.5 font-semibold ${
                      locationType === 'gym'
                        ? 'bg-teal-500/20 text-teal-300 border-teal-500'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    <Dumbbell className="w-3.5 h-3.5" />
                    <span>Gym</span>
                  </button>
                </div>

                <LocationAutocompleteInput
                  id="client-booking-location"
                  value={validatedLocation}
                  onChange={setValidatedLocation}
                  locationType={locationType}
                  onLocationTypeSuggested={setLocationType}
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Session Focus</label>
                <input
                  type="text"
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value)}
                  placeholder="e.g. Strength & Mobility"
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate code, equipment available, focus areas..."
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {formError && (
                <div className="bg-red-500/10 border border-red-500/30 p-2.5 rounded-xl text-red-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-2.5 rounded-xl shadow transition-all"
              >
                Confirm Appointment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
