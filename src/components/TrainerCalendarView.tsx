import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  MapPin,
  Home,
  Dumbbell,
  Plus,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Users,
  X,
  AlertCircle,
  Edit3,
  List,
  LayoutGrid
} from 'lucide-react';
import {
  Appointment,
  AuthUser,
  LocationType,
  PlatformMode,
  ValidatedLocation
} from '../types';
import { LocationAutocompleteInput } from './LocationAutocompleteInput';
import { buildGoogleMapsDirectionsUrl } from '../utils/googleMapsLoader';
import { getProviderLabel } from '../services/authService';

interface TrainerCalendarViewProps {
  user: AuthUser;
  platformMode: PlatformMode;
  appointments: Appointment[];
  onCreateAppointment: (appointment: Appointment) => void;
  onUpdateAppointment: (appointment: Appointment) => void;
  onUpdateStatus: (appointmentId: string, status: Appointment['status']) => void;
}

const DURATION_OPTIONS = [30, 45, 60, 75, 90, 120];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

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
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });
}

export const TrainerCalendarView: React.FC<TrainerCalendarViewProps> = ({
  user,
  platformMode,
  appointments,
  onCreateAppointment,
  onUpdateAppointment,
  onUpdateStatus
}) => {
  const todayIso = toIsoDate(new Date());
  const isMobileSimulator = platformMode !== 'web';
  const [viewMode, setViewMode] = useState<'month' | 'agenda'>('month');
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setIsDateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Modal state for creating/editing an appointment
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [date, setDate] = useState(todayIso);
  const [startTime, setStartTime] = useState('09:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [locationType, setLocationType] = useState<LocationType>('home');
  const [validatedLocation, setValidatedLocation] = useState<ValidatedLocation | null>(null);
  const [sessionType, setSessionType] = useState('Strength & Conditioning');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const trainerId = user.trainerId || 'tr-1';

  const trainerAppointments = useMemo(
    () =>
      appointments
        .filter((a) => a.trainerId === trainerId)
        .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`)),
    [appointments, trainerId]
  );

  const appointmentsByDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const apt of trainerAppointments) {
      if (!map[apt.date]) map[apt.date] = [];
      map[apt.date].push(apt);
    }
    return map;
  }, [trainerAppointments]);

  const selectedDayAppointments = appointmentsByDate[selectedDate] || [];

  const upcomingTrainerAppointments = useMemo(
    () => trainerAppointments.filter((a) => a.status === 'scheduled' && a.date >= todayIso),
    [trainerAppointments, todayIso]
  );

  const stats = useMemo(() => {
    const todayCount = (appointmentsByDate[todayIso] || []).filter(
      (a) => a.status !== 'cancelled'
    ).length;
    const totalUpcomingMinutes = upcomingTrainerAppointments.reduce(
      (sum, a) => sum + a.durationMinutes,
      0
    );
    const uniqueClients = new Set(
      trainerAppointments.filter((a) => a.status !== 'cancelled').map((a) => a.clientName)
    ).size;
    return {
      todayCount,
      upcomingCount: upcomingTrainerAppointments.length,
      upcomingHours: (totalUpcomingMinutes / 60).toFixed(1),
      uniqueClients
    };
  }, [appointmentsByDate, todayIso, upcomingTrainerAppointments, trainerAppointments]);

  // Build calendar grid for currentMonth
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ iso: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ iso: null, dayNum: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ iso, dayNum: day });
    }
    return cells;
  }, [currentMonth]);

  const openCreateModal = (initialDate?: string) => {
    setEditingId(null);
    setClientName('');
    setDate(initialDate || selectedDate);
    setStartTime('09:00');
    setDurationMinutes(60);
    setLocationType('home');
    setValidatedLocation(null);
    setSessionType('Strength & Conditioning');
    setNotes('');
    setFormError(null);
    setShowModal(true);
  };

  const openEditModal = (apt: Appointment) => {
    setEditingId(apt.id);
    setClientName(apt.clientName);
    setDate(apt.date);
    setStartTime(apt.startTime);
    setDurationMinutes(apt.durationMinutes);
    setLocationType(apt.location.locationType);
    setValidatedLocation(apt.location);
    setSessionType(apt.sessionType);
    setNotes(apt.notes || '');
    setFormError(null);
    setShowModal(true);
  };

  const handleSaveAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!clientName.trim()) {
      setFormError('Please enter the client name.');
      return;
    }

    if (!validatedLocation) {
      setFormError('Please select a Google Maps validated meeting location.');
      return;
    }

    if (editingId) {
      const existing = trainerAppointments.find((a) => a.id === editingId);
      if (existing) {
        onUpdateAppointment({
          ...existing,
          clientName: clientName.trim(),
          date,
          startTime,
          durationMinutes,
          location: { ...validatedLocation, locationType },
          sessionType: sessionType.trim() || 'Training Session',
          notes: notes.trim() || undefined
        });
      }
    } else {
      const isAlex = clientName.trim().toLowerCase().includes('alex');
      onCreateAppointment({
        id: 'apt-' + Date.now(),
        clientId: isAlex ? 'client-alex' : 'client-' + Date.now(),
        clientName: clientName.trim(),
        trainerId,
        trainerName: user.name,
        date,
        startTime,
        durationMinutes,
        location: { ...validatedLocation, locationType },
        sessionType: sessionType.trim() || 'Training Session',
        notes: notes.trim() || undefined,
        status: 'scheduled'
      });
    }

    setSelectedDate(date);
    setShowModal(false);
  };

  const shiftMonth = (delta: number) => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const monthLabel = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const renderAppointmentCard = (apt: Appointment) => (
    <article
      key={apt.id}
      className="bg-slate-950/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-3.5 sm:p-4 space-y-2.5 transition-colors overflow-hidden"
    >
      <div className={isMobileSimulator ? 'flex flex-col gap-1.5' : 'flex items-start justify-between gap-2'}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm sm:text-base font-bold text-white truncate">{apt.clientName}</h4>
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
          <div className="text-xs text-emerald-400 font-medium">{apt.sessionType}</div>
        </div>

        <div className={isMobileSimulator ? 'flex items-center justify-between gap-2 text-left' : 'text-right shrink-0'}>
          <div className="text-xs font-bold text-white flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span>{formatTimeRange(apt.startTime, apt.durationMinutes)}</span>
          </div>
          <div className="text-[11px] text-slate-400">{apt.durationMinutes} min duration</div>
        </div>
      </div>

      {/* Validated Meeting Location */}
      <div
        className={`bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 flex gap-2 text-xs ${
          isMobileSimulator ? 'flex-col' : 'flex-col sm:flex-row sm:items-center justify-between'
        }`}
      >
        <div className="flex items-start gap-2 min-w-0">
          <span className="mt-0.5 shrink-0">
            {apt.location.locationType === 'home' ? (
              <Home className="w-4 h-4 text-emerald-400" />
            ) : (
              <Dumbbell className="w-4 h-4 text-teal-400" />
            )}
          </span>
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              {apt.location.locationType === 'home' ? 'Client Home Visit' : 'Gym Meeting'}
            </div>
            <div className="text-slate-200 font-medium break-words">
              {apt.location.formattedAddress}
            </div>
          </div>
        </div>

        <a
          href={buildGoogleMapsDirectionsUrl(apt.location.formattedAddress)}
          target="_blank"
          rel="noopener noreferrer"
          className={`shrink-0 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30 text-[11px] font-semibold transition-colors ${
            isMobileSimulator ? 'w-full' : 'self-start sm:self-center'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Directions</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {apt.notes && <p className="text-[11px] text-slate-400 italic break-words">{apt.notes}</p>}

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-slate-800/80">
        {apt.status === 'scheduled' && (
          <>
            <button
              onClick={() => onUpdateStatus(apt.id, 'completed')}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Completed</span>
            </button>
            <button
              onClick={() => openEditModal(apt)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-semibold flex items-center gap-1 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={() => onUpdateStatus(apt.id, 'cancelled')}
              className="px-2.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-[11px] font-semibold flex items-center gap-1 transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          </>
        )}
        {apt.status !== 'scheduled' && (
          <button
            onClick={() => onUpdateStatus(apt.id, 'scheduled')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold"
          >
            Reopen as Scheduled
          </button>
        )}
      </div>
    </article>
  );

  return (
    <div
      className={
        isMobileSimulator
          ? 'w-full px-3 py-4 space-y-4 animate-fadeIn overflow-x-hidden'
          : 'w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-fadeIn'
      }
    >
      {/* Header Banner */}
      <div
        className={`bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 rounded-3xl shadow-xl flex gap-4 ${
          isMobileSimulator
            ? 'p-4 flex-col'
            : 'p-5 sm:p-6 flex-col sm:flex-row sm:items-center justify-between'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {user.avatarUrl && (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-11 h-11 rounded-2xl object-cover border border-teal-400/40 shrink-0"
            />
          )}
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-[10px] font-bold uppercase tracking-wider mb-1">
              <Dumbbell className="w-3 h-3 shrink-0" />
              <span className="truncate">Trainer Schedule • {getProviderLabel(user.provider)} SSO</span>
            </div>
            <h1 className={isMobileSimulator ? 'text-lg font-extrabold text-white tracking-tight' : 'text-xl sm:text-2xl font-extrabold text-white tracking-tight'}>
              Coach {user.name}&apos;s Bookings
            </h1>
            <p className="text-xs text-slate-400">
              Track who you&apos;re meeting, session durations, and Google Maps validated locations.
            </p>
          </div>
        </div>

        <div className={isMobileSimulator ? 'flex flex-col gap-2 w-full' : 'flex items-center gap-2 self-start sm:self-auto'}>
          <div className={`flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs ${isMobileSimulator ? 'w-full' : ''}`}>
            <button
              id="trainer-view-month"
              onClick={() => setViewMode('month')}
              className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors ${
                isMobileSimulator ? 'flex-1' : ''
              } ${
                viewMode === 'month'
                  ? 'bg-teal-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isMobileSimulator ? 'By Date' : 'Calendar'}</span>
            </button>
            <button
              id="trainer-view-agenda"
              onClick={() => setViewMode('agenda')}
              className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 transition-colors ${
                isMobileSimulator ? 'flex-1' : ''
              } ${
                viewMode === 'agenda'
                  ? 'bg-teal-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Agenda</span>
            </button>
          </div>

          <button
            id="btn-trainer-new-appointment"
            onClick={() => openCreateModal(selectedDate)}
            className={`bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95 ${
              isMobileSimulator ? 'w-full' : ''
            }`}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Session</span>
          </button>
        </div>
      </div>

      {/* Quick Stats — Vertically stacked in mobile views, 4-col grid on web */}
      <div className={isMobileSimulator ? 'grid grid-cols-1 gap-2.5' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'}>
        <div
          className={`bg-slate-900 border border-slate-800 rounded-2xl p-3.5 ${
            isMobileSimulator ? 'flex items-center justify-between' : ''
          }`}
        >
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Today
            </div>
            <div className="text-[11px] text-slate-500">Sessions today</div>
          </div>
          <div className="text-2xl font-black text-emerald-400">{stats.todayCount}</div>
        </div>

        <div
          className={`bg-slate-900 border border-slate-800 rounded-2xl p-3.5 ${
            isMobileSimulator ? 'flex items-center justify-between' : ''
          }`}
        >
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Upcoming
            </div>
            <div className="text-[11px] text-slate-500">Scheduled ahead</div>
          </div>
          <div className="text-2xl font-black text-white">{stats.upcomingCount}</div>
        </div>

        <div
          className={`bg-slate-900 border border-slate-800 rounded-2xl p-3.5 ${
            isMobileSimulator ? 'flex items-center justify-between' : ''
          }`}
        >
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Booked Hours
            </div>
            <div className="text-[11px] text-slate-500">Total upcoming time</div>
          </div>
          <div className="text-2xl font-black text-teal-400">{stats.upcomingHours}h</div>
        </div>

        <div
          className={`bg-slate-900 border border-slate-800 rounded-2xl p-3.5 ${
            isMobileSimulator ? 'flex items-center justify-between' : ''
          }`}
        >
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
              <Users className="w-3 h-3 text-emerald-400" />
              <span>Clients</span>
            </div>
            <div className="text-[11px] text-slate-500">Active roster</div>
          </div>
          <div className="text-2xl font-black text-amber-300">{stats.uniqueClients}</div>
        </div>
      </div>

      {viewMode === 'month' ? (
        <>
          {/* Mobile View (iOS / Android simulator or narrow mobile viewport): Dropdown Date Picker highlighting days with appointments */}
          <div className={isMobileSimulator ? 'space-y-4' : 'md:hidden space-y-4'}>
            <div ref={datePickerRef} className="relative">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Select Date to View Bookings
              </label>
              <button
                id="btn-mobile-date-dropdown"
                type="button"
                onClick={() => setIsDateDropdownOpen((prev) => !prev)}
                className="w-full bg-slate-900 border border-slate-700 hover:border-emerald-500/60 rounded-2xl px-4 py-3 flex items-center justify-between gap-2 text-left shadow-lg transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CalendarIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {formatReadableDate(selectedDate)}
                    </div>
                    <div className="text-[11px] text-emerald-400 font-medium">
                      {selectedDayAppointments.length}{' '}
                      {selectedDayAppointments.length === 1 ? 'appointment' : 'appointments'}
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${
                    isDateDropdownOpen ? 'rotate-180 text-emerald-400' : ''
                  }`}
                />
              </button>

              {isDateDropdownOpen && (
                <div className="absolute z-40 left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-2xl p-3.5 shadow-2xl space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => shiftMonth(-1)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                      aria-label="Previous month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{monthLabel}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const now = new Date();
                          setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                          setSelectedDate(todayIso);
                          setIsDateDropdownOpen(false);
                        }}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold border border-slate-700"
                      >
                        Today
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => shiftMonth(1)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                      aria-label="Next month"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-slate-500">
                    {WEEKDAYS.map((day) => (
                      <div key={day} className="py-0.5">
                        {day.slice(0, 2)}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((cell, index) => {
                      if (!cell.iso) {
                        return <div key={`m-empty-${index}`} className="h-9" />;
                      }

                      const dayItems = (appointmentsByDate[cell.iso] || []).filter(
                        (a) => a.status !== 'cancelled'
                      );
                      const hasAppointments = dayItems.length > 0;
                      const isSelected = cell.iso === selectedDate;
                      const isToday = cell.iso === todayIso;

                      return (
                        <button
                          key={`m-${cell.iso}`}
                          type="button"
                          onClick={() => {
                            setSelectedDate(cell.iso!);
                            setIsDateDropdownOpen(false);
                          }}
                          className={`h-9 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center relative transition-all ${
                            isSelected
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold shadow'
                              : hasAppointments
                              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50 hover:bg-emerald-500/30 font-bold'
                              : isToday
                              ? 'bg-slate-800 text-teal-300 border-teal-500/40'
                              : 'bg-slate-950/60 text-slate-400 border-slate-800/80 hover:text-white'
                          }`}
                        >
                          <span>{cell.dayNum}</span>
                          {hasAppointments && (
                            <span
                              className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                                isSelected ? 'bg-slate-950' : 'bg-emerald-400'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>Highlighted days have appointments</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsDateDropdownOpen(false)}
                      className="text-slate-300 hover:text-white font-semibold"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Appointments for Selected Day (Mobile) */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="text-sm font-bold text-white">
                  {formatReadableDate(selectedDate)}
                </h3>
                <button
                  type="button"
                  onClick={() => openCreateModal(selectedDate)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {selectedDayAppointments.length === 0 ? (
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 text-center space-y-2">
                  <CalendarIcon className="w-7 h-7 text-slate-600 mx-auto" />
                  <p className="text-xs font-semibold text-slate-300">
                    No appointments on this date
                  </p>
                  <button
                    type="button"
                    onClick={() => openCreateModal(selectedDate)}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
                  >
                    + Schedule a client session
                  </button>
                </div>
              ) : (
                <div className="space-y-3">{selectedDayAppointments.map(renderAppointmentCard)}</div>
              )}
            </div>
          </div>

          {/* Desktop Web View: Full Month Grid + Side-by-Side Selected Day Schedule */}
          {!isMobileSimulator && (
            <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Month Grid */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-teal-400" />
                    <span>{monthLabel}</span>
                  </h2>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const now = new Date();
                        setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                        setSelectedDate(todayIso);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => shiftMonth(-1)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                      aria-label="Previous month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => shiftMonth(1)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                      aria-label="Next month"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {WEEKDAYS.map((day) => (
                    <div key={day} className="py-1">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {calendarDays.map((cell, index) => {
                    if (!cell.iso) {
                      return <div key={`empty-${index}`} className="h-16 sm:h-20 rounded-xl bg-slate-950/30" />;
                    }

                    const dayItems = (appointmentsByDate[cell.iso] || []).filter(
                      (a) => a.status !== 'cancelled'
                    );
                    const isSelected = cell.iso === selectedDate;
                    const isToday = cell.iso === todayIso;

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        onClick={() => setSelectedDate(cell.iso!)}
                        className={`h-16 sm:h-20 rounded-xl p-1.5 border text-left flex flex-col justify-between transition-all overflow-hidden ${
                          isSelected
                            ? 'bg-emerald-500/15 border-emerald-500 ring-1 ring-emerald-500/50'
                            : isToday
                            ? 'bg-slate-850 border-teal-500/50'
                            : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span
                            className={`text-xs font-bold ${
                              isToday
                                ? 'text-teal-300'
                                : isSelected
                                ? 'text-white'
                                : 'text-slate-300'
                            }`}
                          >
                            {cell.dayNum}
                          </span>
                          {dayItems.length > 0 && (
                            <span className="text-[10px] font-bold px-1.5 rounded-full bg-emerald-500 text-slate-950">
                              {dayItems.length}
                            </span>
                          )}
                        </div>

                        <div className="space-y-0.5 w-full overflow-hidden">
                          {dayItems.slice(0, 2).map((item) => (
                            <div
                              key={item.id}
                              className={`text-[9px] sm:text-[10px] truncate px-1 py-0.5 rounded font-medium ${
                                item.status === 'completed'
                                  ? 'bg-teal-500/20 text-teal-200'
                                  : 'bg-emerald-500/20 text-emerald-200'
                              }`}
                            >
                              {item.startTime} {item.clientName.split(' ')[0]}
                            </div>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Day Schedule Panel */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-teal-400 font-bold">
                      Selected Day
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {formatReadableDate(selectedDate)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateModal(selectedDate)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {selectedDayAppointments.length === 0 ? (
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 text-center space-y-2">
                    <CalendarIcon className="w-7 h-7 text-slate-600 mx-auto" />
                    <p className="text-xs font-semibold text-slate-300">
                      No appointments on this date
                    </p>
                    <button
                      type="button"
                      onClick={() => openCreateModal(selectedDate)}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
                    >
                      + Schedule a client session
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">{selectedDayAppointments.map(renderAppointmentCard)}</div>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Agenda List View */
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-white">
            Upcoming Schedule ({upcomingTrainerAppointments.length})
          </h2>
          {upcomingTrainerAppointments.length === 0 ? (
            <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
              No upcoming sessions scheduled.
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingTrainerAppointments.map((apt) => (
                <div key={apt.id} className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400 px-1">
                    {formatReadableDate(apt.date)}
                  </div>
                  {renderAppointmentCard(apt)}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-md w-full max-h-[92vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-teal-400" />
                <span>{editingId ? 'Edit Appointment' : 'Schedule Client Session'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAppointment} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Client Name *</label>
                <input
                  id="trainer-apt-client"
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2.5 focus:ring-1 focus:ring-emerald-500"
                />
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
                <label className="block font-semibold text-slate-300 mb-1">Session Duration</label>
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
                    <span>Client Home</span>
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
                  id="trainer-apt-location"
                  value={validatedLocation}
                  onChange={setValidatedLocation}
                  locationType={locationType}
                  onLocationTypeSuggested={setLocationType}
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Session Type</label>
                <input
                  type="text"
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value)}
                  placeholder="e.g. Strength & Hypertrophy"
                  className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl p-2 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Equipment to bring, building access instructions..."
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
                {editingId ? 'Save Changes' : 'Save to Calendar'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
