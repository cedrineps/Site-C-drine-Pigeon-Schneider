import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Video,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CONTACT_INFO } from '../data/initialPortfolio';

interface CalendarBookingProps {
  reducedMotion: boolean;
  openSignal?: number;
}

type MeetingMode = 'Visio (Google Meet / Teams)' | 'Téléphone' | 'Présentiel (Chessy / Paris)';

interface BookingFormState {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
  honey: string;
}

const INITIAL_FORM: BookingFormState = {
  firstName: '',
  lastName: '',
  company: '',
  email: '',
  phone: '',
  address: '',
  notes: '',
  honey: '',
};

const TIME_SLOTS = ['09:30', '10:30', '11:30', '14:00', '15:00', '16:30', '17:30'] as const;

const MEETING_MODES: Array<{ value: MeetingMode; label: string; icon: typeof Video }> = [
  { value: 'Visio (Google Meet / Teams)', label: 'Visio', icon: Video },
  { value: 'Téléphone', label: 'Téléphone', icon: Phone },
  { value: 'Présentiel (Chessy / Paris)', label: 'Présentiel', icon: MapPin },
];

const WEEKDAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim();

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isAvailableWeekday(date: Date): boolean {
  const day = date.getDay();
  // Ouvert uniquement lundi (1), mardi (2) et mercredi (3) ; jeudis, vendredis, samedis et dimanches bloqués
  return day === 1 || day === 2 || day === 3;
}

function getNextAvailableDay(from: Date): Date {
  const candidate = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
  while (!isAvailableWeekday(candidate)) {
    candidate.setDate(candidate.getDate() + 1);
  }
  return candidate;
}

function formatFrenchDate(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatMonthTitle(date: Date): string {
  const label = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatIcsLocalDateTime(date: Date, timeSlot: string, addMinutes = 0): string {
  const [hh, mm] = timeSlot.split(':').map(Number);
  const dt = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hh, mm + addMinutes, 0);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const h = String(dt.getHours()).padStart(2, '0');
  const min = String(dt.getMinutes()).padStart(2, '0');
  return `${y}${m}${d}T${h}${min}00`;
}

export function CalendarBooking({ reducedMotion, openSignal = 0 }: CalendarBookingProps) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const initialDate = useMemo(() => getNextAvailableDay(today), [today]);

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedSlot, setSelectedSlot] = useState<string>('10:30');
  const [meetingMode, setMeetingMode] = useState<MeetingMode>('Visio (Google Meet / Teams)');
  const [form, setForm] = useState<BookingFormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [copiedFallback, setCopiedFallback] = useState(false);

  useEffect(() => {
    if (openSignal > 0) {
      setCalendarOpen(true);
    }
  }, [openSignal]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Monday-indexed offset (0 = Mon, 6 = Sun)
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: Array<{ date: Date | null; disabled: boolean }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ date: null, disabled: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      const isBlockedDay = !isAvailableWeekday(d);
      const isPast = d.getTime() < today.getTime();
      cells.push({ date: d, disabled: isBlockedDay || isPast });
    }
    return cells;
  }, [viewMonth, today]);

  const canGoPrevMonth =
    viewMonth.getFullYear() > today.getFullYear() ||
    (viewMonth.getFullYear() === today.getFullYear() && viewMonth.getMonth() > today.getMonth());

  const formattedSelectedDate = useMemo(() => formatFrenchDate(selectedDate), [selectedDate]);

  const isVisio = meetingMode === 'Visio (Google Meet / Teams)';
  const isPhone = meetingMode === 'Téléphone';
  const isInPerson = meetingMode === 'Présentiel (Chessy / Paris)';

  const updateField = (key: keyof BookingFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (validationError) setValidationError(null);
    if (submitStatus === 'error') setSubmitStatus('idle');
  };

  const formatPlainSummary = () => {
    const lines = [
      `Demande de rendez-vous — Portfolio Cédrine Pigeon-Schneider (sous réserve de disponibilité)`,
      `Date souhaitée : ${formattedSelectedDate}`,
      `Créneau horaire : ${selectedSlot} (durée 30 min, Europe/Paris)`,
      `Format : ${meetingMode}`,
    ];
    if (isInPerson && form.address.trim()) {
      lines.push(`Adresse du rendez-vous : ${form.address.trim()}`);
    }
    lines.push(
      '',
      `Nom : ${form.lastName.trim()}`,
      `Prénom : ${form.firstName.trim()}`,
      `Entreprise : ${form.company.trim() || 'Non précisée'}`,
      `E-mail : ${form.email.trim() || 'Non renseigné'}`,
      `Téléphone : ${form.phone.trim() || 'Non renseigné'}`,
      '',
      'Précisions :',
      form.notes.trim() || 'Échange au sujet d’une opportunité d’alternance 2026–2028.'
    );
    return lines.join('\n');
  };

  const resolvedLocation =
    isInPerson && form.address.trim() ? form.address.trim() : meetingMode;

  const buildGoogleCalendarUrl = () => {
    const start = formatIcsLocalDateTime(selectedDate, selectedSlot, 0);
    const end = formatIcsLocalDateTime(selectedDate, selectedSlot, 30);
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `Entretien alternance — Cédrine Pigeon-Schneider${
        form.company.trim() ? ` & ${form.company.trim()}` : ''
      }`,
      dates: `${start}/${end}`,
      ctz: 'Europe/Paris',
      details: `Format : ${meetingMode}${
        isInPerson && form.address.trim() ? `\nAdresse : ${form.address.trim()}` : ''
      }\nContact : ${CONTACT_INFO.email}${
        form.notes.trim() ? `\nNotes : ${form.notes.trim()}` : ''
      }`,
      location: resolvedLocation,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const handleDownloadIcs = () => {
    const start = formatIcsLocalDateTime(selectedDate, selectedSlot, 0);
    const end = formatIcsLocalDateTime(selectedDate, selectedSlot, 30);
    const summary = `Entretien alternance — Cédrine Pigeon-Schneider${
      form.company.trim() ? ` (${form.company.trim()})` : ''
    }`;
    const description = `Format : ${meetingMode}${
      isInPerson && form.address.trim() ? ` | Adresse : ${form.address.trim()}` : ''
    } | Contact : ${CONTACT_INFO.email}`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//PIGEON-SCHNEIDER//Portfolio RDV//FR',
      'BEGIN:VEVENT',
      `UID:rdv-${toDateKey(selectedDate)}-${selectedSlot.replace(':', '')}@pigeon-schneider`,
      `DTSTART;TZID=Europe/Paris:${start}`,
      `DTEND;TZID=Europe/Paris:${end}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      `LOCATION:${resolvedLocation}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RDV_Cedrine_Pigeon-Schneider_${toDateKey(selectedDate)}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const buildMailtoHref = () => {
    const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`.trim() || 'Recruteur';
    const subject = encodeURIComponent(
      `Demande de RDV (${formattedSelectedDate} à ${selectedSlot}) — ${fullName}`
    );
    const body = encodeURIComponent(formatPlainSummary());
    return `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(
        `Destinataire : ${CONTACT_INFO.email}\n\n${formatPlainSummary()}`
      );
      setCopiedFallback(true);
      setTimeout(() => setCopiedFallback(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (form.honey.trim().length > 0) {
      setSubmitStatus('success');
      return;
    }

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const company = form.company.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();

    if (!lastName || !firstName) {
      setValidationError('Veuillez indiquer votre nom et votre prénom.');
      return;
    }
    if (isVisio && !email) {
      setValidationError(
        'Pour un rendez-vous en visio, votre adresse e-mail est obligatoire afin de recevoir le lien.'
      );
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setValidationError('L’adresse e-mail saisie ne semble pas valide.');
      return;
    }
    if (isPhone && !phone) {
      setValidationError(
        'Pour un rendez-vous téléphonique, votre numéro de téléphone est obligatoire.'
      );
      return;
    }
    if (phone && phone.replace(/[^\d]/g, '').length < 8) {
      setValidationError('Le numéro de téléphone saisi semble incomplet.');
      return;
    }
    if (isInPerson && !address) {
      setValidationError(
        'Pour un rendez-vous en présentiel, veuillez indiquer l’adresse du lieu de rencontre.'
      );
      return;
    }

    setSubmitting(true);
    setValidationError(null);
    setErrorDetail(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      const fullSummary = formatPlainSummary();
      if (WEB3FORMS_KEY) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `Demande de RDV (${formattedSelectedDate} · ${selectedSlot}) — ${firstName} ${lastName}`,
            from_name: `${firstName} ${lastName}`,
            name: `${firstName} ${lastName}`,
            entreprise: company || 'Non précisée',
            date: formattedSelectedDate,
            creneau: selectedSlot,
            format: meetingMode,
            adresse: address || 'Non applicable',
            email: email || 'non-renseigne@contact.local',
            telephone: phone || 'Non renseigné',
            message: fullSummary,
          }),
        });
        const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
        if (!res.ok || !data?.success) throw new Error('UNAVAILABLE');
        setSubmitStatus('success');
        return;
      }

      const payload: Record<string, string> = {
        name: `${firstName} ${lastName}`,
        company: company || 'Non precisee',
        phone: phone || 'Non renseigne',
        address: address || 'Non applicable',
        date: `${formattedSelectedDate} a ${selectedSlot}`,
        format: meetingMode,
        message: fullSummary,
        _subject: `Demande de RDV (${toDateKey(selectedDate)} ${selectedSlot}) - ${firstName} ${lastName}`,
      };
      if (email) payload.email = email;

      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_INFO.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as
        | { success?: boolean | string; message?: string }
        | null;

      const rawMsg = (data?.message || '').toLowerCase();
      if (rawMsg.includes('activation')) throw new Error('NEEDS_ACTIVATION');

      const ok = res.ok && (data?.success === true || data?.success === 'true');
      if (!ok) throw new Error('UNAVAILABLE');

      setSubmitStatus('success');
    } catch (err) {
      setSubmitStatus('error');
      const code = err instanceof Error ? err.message : '';
      if (code === 'NEEDS_ACTIVATION') {
        setErrorDetail(
          `Ce widget attend sa première activation mail sur ${CONTACT_INFO.email}. Vous pouvez envoyer la demande en un clic ou ajouter directement l’événement à votre agenda :`
        );
      } else {
        setErrorDetail(
          'L’envoi automatique est momentanément indisponible. Envoyez votre créneau via votre messagerie ou ajoutez-le directement à votre agenda :'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setSubmitting(false);
    }
  };

  const inputBaseClass =
    'mt-1 w-full rounded-2xl border border-[#252525]/12 bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#252525] placeholder:text-[#252525]/40 transition-colors focus:border-[#C94F7C] focus:outline-none focus:ring-2 focus:ring-[#C94F7C]/20 dark:border-[#F5EBDD]/15 dark:bg-[#1E1A1C] dark:text-[#F5EBDD] dark:placeholder:text-[#F5EBDD]/40 dark:focus:border-[#F08AA8] dark:focus:ring-[#F08AA8]/20';

  return (
    <div
      id="contact-rdv"
      className="relative mt-8 scroll-mt-28 rounded-[28px] border border-white/85 bg-white/85 p-6 shadow-[0_20px_44px_-18px_rgba(37,37,37,0.14)] backdrop-blur-md transition-colors duration-400 dark:border-[#F5EBDD]/15 dark:bg-[#2B2327]/90 sm:p-8"
    >
      {/* Scrapbook Washi Tape */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 right-12 h-6 w-24 rotate-1 rounded-sm bg-[#F1D16F]/85 opacity-90 shadow-xs"
      />

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => setCalendarOpen((prev) => !prev)}
          aria-expanded={calendarOpen}
          className="flex flex-1 items-center justify-between gap-4 text-left cursor-pointer"
        >
          <div className="flex items-start gap-3.5 sm:items-center">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F6DCD8] text-[#C94F7C] dark:bg-[#3F2A31] dark:text-[#F08AA8]">
              <CalendarIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-hand text-2xl font-bold text-[#C94F7C] dark:text-[#F08AA8]">
                Agenda &amp; prise de rendez-vous
              </p>
              <h3 className="font-display text-2xl font-bold text-[#252525] dark:text-[#F5EBDD]">
                Réserver un créneau d&rsquo;échange (30 min)
              </h3>
              {!calendarOpen && (
                <p className="mt-0.5 text-xs text-[#252525]/68 dark:text-[#F5EBDD]/68">
                  Créneaux du lundi au mercredi · Sous réserve de disponibilité de ma part · Visio, téléphone ou présentiel
                </p>
              )}
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#252525]/15 bg-[#F5EBDD]/75 px-4 py-2 text-xs font-semibold text-[#252525] transition-colors hover:bg-[#252525] hover:text-white dark:border-[#F5EBDD]/15 dark:bg-[#1E1A1C] dark:text-[#F5EBDD] dark:hover:bg-[#F5EBDD] dark:hover:text-[#252525]">
            <span>{calendarOpen ? 'Réduire' : 'Choisir un créneau'}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ${
                calendarOpen ? 'rotate-180' : ''
              }`}
            />
          </span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {calendarOpen && (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.28 }}
            className="overflow-hidden"
          >
            <div className="mt-5 border-t border-[#252525]/10 pt-6 dark:border-[#F5EBDD]/15">
              {submitStatus === 'success' ? (
                <div className="rounded-2xl border border-[#4F6638]/25 bg-[#D9E1CC]/45 p-6 text-center dark:border-[#C5D9AA]/25 dark:bg-[#263022]/75">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#4F6638] dark:text-[#C5D9AA]" />
                  <h4 className="font-display mt-3 text-xl font-bold text-[#252525] dark:text-[#F5EBDD]">
                    Merci {form.firstName.trim()}, votre demande de créneau a bien été envoyée !
                  </h4>
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#252525]/80 dark:text-[#F5EBDD]/80">
                    Demande transmise à <strong>{CONTACT_INFO.email}</strong> pour le{' '}
                    <strong className="capitalize">{formattedSelectedDate}</strong> à{' '}
                    <strong>{selectedSlot}</strong> ({meetingMode}
                    {isInPerson && form.address.trim() ? ` — ${form.address.trim()}` : ''}),{' '}
                    <strong>sous réserve de disponibilité de ma part</strong> — je vous reconfirme au
                    plus vite par retour d&rsquo;e-mail.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={buildGoogleCalendarUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#252525] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#C94F7C] dark:bg-[#F5EBDD] dark:text-[#252525]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      <span>Ajouter à Google Agenda</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={handleDownloadIcs}
                      className="inline-flex items-center gap-2 rounded-full border border-[#252525]/20 bg-white px-5 py-2.5 text-xs font-semibold text-[#252525] hover:bg-[#F5EBDD] cursor-pointer dark:border-[#F5EBDD]/20 dark:bg-[#1E1A1C] dark:text-[#F5EBDD]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Télécharger (.ics)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(INITIAL_FORM);
                        setSubmitStatus('idle');
                      }}
                      className="text-xs font-semibold text-[#C94F7C] underline underline-offset-4 cursor-pointer dark:text-[#F08AA8]"
                    >
                      Planifier un autre créneau
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-7 lg:grid-cols-12">
                  {/* Anti-spam honeypot */}
                  <input
                    type="text"
                    name="_honey"
                    value={form.honey}
                    onChange={(e) => updateField('honey', e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  {/* Column 1: Interactive Month Calendar */}
                  <div className="rounded-2xl border border-[#252525]/10 bg-[#F5EBDD]/45 p-4 dark:border-[#F5EBDD]/12 dark:bg-[#1E191B]/75 sm:p-5 lg:col-span-5">
                    <div className="flex items-center justify-between gap-2 pb-3">
                      <span className="font-display text-base font-bold text-[#252525] dark:text-[#F5EBDD]">
                        1. Choisir une date
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={!canGoPrevMonth}
                          onClick={() =>
                            setViewMonth(
                              (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                            )
                          }
                          aria-label="Mois précédent"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#252525]/12 bg-white text-[#252525] disabled:opacity-35 hover:bg-[#F5EBDD] cursor-pointer dark:border-[#F5EBDD]/15 dark:bg-[#2B2327] dark:text-[#F5EBDD]"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="min-w-[125px] text-center text-xs font-bold text-[#252525] dark:text-[#F5EBDD]">
                          {formatMonthTitle(viewMonth)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setViewMonth(
                              (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                            )
                          }
                          aria-label="Mois suivant"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#252525]/12 bg-white text-[#252525] hover:bg-[#F5EBDD] cursor-pointer dark:border-[#F5EBDD]/15 dark:bg-[#2B2327] dark:text-[#F5EBDD]"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#252525]/55 dark:text-[#F5EBDD]/55">
                      {WEEKDAYS_FR.map((d) => (
                        <span key={d} className="py-1">
                          {d}
                        </span>
                      ))}
                    </div>

                    <div className="mt-1 grid grid-cols-7 gap-1">
                      {calendarDays.map((cell, index) => {
                        if (!cell.date) {
                          return <span key={`empty-${index}`} className="h-9" />;
                        }
                        const isSelected = toDateKey(cell.date) === toDateKey(selectedDate);
                        const isToday = toDateKey(cell.date) === toDateKey(today);
                        return (
                          <button
                            key={toDateKey(cell.date)}
                            type="button"
                            disabled={cell.disabled}
                            onClick={() => setSelectedDate(cell.date as Date)}
                            aria-pressed={isSelected}
                            className={`flex h-9 items-center justify-center rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                              cell.disabled
                                ? 'text-[#252525]/25 cursor-not-allowed dark:text-[#F5EBDD]/20'
                                : isSelected
                                  ? 'bg-[#C94F7C] text-white shadow-sm cursor-pointer dark:bg-[#F08AA8] dark:text-[#252525]'
                                  : isToday
                                    ? 'border border-[#C94F7C]/50 bg-white text-[#C94F7C] cursor-pointer dark:bg-[#2B2327] dark:text-[#F08AA8]'
                                    : 'bg-white/80 text-[#252525] hover:bg-[#252525] hover:text-white cursor-pointer dark:bg-[#2B2327] dark:text-[#F5EBDD] dark:hover:bg-[#F5EBDD] dark:hover:text-[#252525]'
                            }`}
                          >
                            {cell.date.getDate()}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 space-y-1 text-center text-[11px] text-[#252525]/65 dark:text-[#F5EBDD]/65">
                      <p>
                        Créneau sélectionné :{' '}
                        <strong className="capitalize text-[#252525] dark:text-[#F5EBDD]">
                          {formattedSelectedDate}
                        </strong>
                      </p>
                      <p className="text-[#C94F7C] font-medium dark:text-[#F08AA8]">
                        Ouvert du lundi au mercredi (jeudi à dimanche bloqués) · Sous réserve de
                        disponibilité de ma part
                      </p>
                    </div>
                  </div>

                  {/* Column 2: Time Slot + Format + Recruiter Info */}
                  <div className="space-y-5 lg:col-span-7">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display inline-flex items-center gap-1.5 text-base font-bold text-[#252525] dark:text-[#F5EBDD]">
                          <Clock className="h-4 w-4 text-[#C94F7C] dark:text-[#F08AA8]" />
                          <span>2. Créneau &amp; format (30 min)</span>
                        </span>
                        <span className="text-[11px] font-medium text-[#252525]/60 dark:text-[#F5EBDD]/60">
                          Heure de Paris
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {TIME_SLOTS.map((slot) => {
                          const active = selectedSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              aria-pressed={active}
                              className={`rounded-xl px-3.5 py-2 text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#252525] text-white shadow-xs dark:bg-[#F5EBDD] dark:text-[#252525]'
                                  : 'border border-[#252525]/12 bg-[#FFFDF9] text-[#252525] hover:border-[#C94F7C] dark:border-[#F5EBDD]/15 dark:bg-[#1E191B] dark:text-[#F5EBDD]'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {MEETING_MODES.map((mode) => {
                          const Icon = mode.icon;
                          const active = meetingMode === mode.value;
                          return (
                            <button
                              key={mode.value}
                              type="button"
                              onClick={() => {
                                setMeetingMode(mode.value);
                                setValidationError(null);
                              }}
                              aria-pressed={active}
                              className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#C94F7C] bg-[#F6DCD8]/70 text-[#252525] dark:border-[#F08AA8] dark:bg-[#3F2A31] dark:text-[#F5EBDD]'
                                  : 'border-[#252525]/12 bg-[#FFFDF9] text-[#252525]/80 hover:bg-[#F5EBDD]/50 dark:border-[#F5EBDD]/15 dark:bg-[#1E191B] dark:text-[#F5EBDD]/80'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5 shrink-0 text-[#C94F7C] dark:text-[#F08AA8]" />
                              <span>{mode.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="border-t border-[#252525]/10 pt-4 dark:border-[#F5EBDD]/12">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-display text-base font-bold text-[#252525] dark:text-[#F5EBDD]">
                          3. Vos coordonnées
                        </p>
                        <span className="text-[11px] font-medium text-[#C94F7C] dark:text-[#F08AA8]">
                          {isVisio && 'Visio : adresse e-mail obligatoire'}
                          {isPhone && 'Téléphone : numéro obligatoire'}
                          {isInPerson && 'Présentiel : adresse du lieu obligatoire'}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor="rdv-last-name"
                            className="block text-xs font-semibold text-[#252525]/80 dark:text-[#F5EBDD]/85"
                          >
                            Nom <span className="text-[#C94F7C] dark:text-[#F08AA8]">*</span>
                          </label>
                          <input
                            id="rdv-last-name"
                            type="text"
                            required
                            autoComplete="family-name"
                            placeholder="Dupont"
                            value={form.lastName}
                            onChange={(e) => updateField('lastName', e.target.value)}
                            className={inputBaseClass}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="rdv-first-name"
                            className="block text-xs font-semibold text-[#252525]/80 dark:text-[#F5EBDD]/85"
                          >
                            Prénom <span className="text-[#C94F7C] dark:text-[#F08AA8]">*</span>
                          </label>
                          <input
                            id="rdv-first-name"
                            type="text"
                            required
                            autoComplete="given-name"
                            placeholder="Camille"
                            value={form.firstName}
                            onChange={(e) => updateField('firstName', e.target.value)}
                            className={inputBaseClass}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="rdv-company"
                            className="block text-xs font-semibold text-[#252525]/80 dark:text-[#F5EBDD]/85"
                          >
                            Entreprise
                          </label>
                          <input
                            id="rdv-company"
                            type="text"
                            autoComplete="organization"
                            placeholder="Entreprise / Agence"
                            value={form.company}
                            onChange={(e) => updateField('company', e.target.value)}
                            className={inputBaseClass}
                          />
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="rdv-email"
                            className="block text-xs font-semibold text-[#252525]/80 dark:text-[#F5EBDD]/85"
                          >
                            E-mail{' '}
                            {isVisio ? (
                              <>
                                (obligatoire pour la visio){' '}
                                <span className="text-[#C94F7C] dark:text-[#F08AA8]">*</span>
                              </>
                            ) : (
                              '(facultatif)'
                            )}
                          </label>
                          <input
                            id="rdv-email"
                            type="email"
                            required={isVisio}
                            autoComplete="email"
                            placeholder="camille@entreprise.fr"
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            className={inputBaseClass}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="rdv-phone"
                            className="block text-xs font-semibold text-[#252525]/80 dark:text-[#F5EBDD]/85"
                          >
                            Téléphone{' '}
                            {isPhone ? (
                              <>
                                (obligatoire pour l&rsquo;appel){' '}
                                <span className="text-[#C94F7C] dark:text-[#F08AA8]">*</span>
                              </>
                            ) : (
                              '(facultatif)'
                            )}
                          </label>
                          <input
                            id="rdv-phone"
                            type="tel"
                            required={isPhone}
                            autoComplete="tel"
                            placeholder="06 12 34 56 78"
                            value={form.phone}
                            onChange={(e) => updateField('phone', e.target.value)}
                            className={inputBaseClass}
                          />
                        </div>
                      </div>

                      {isInPerson && (
                        <div className="mt-3">
                          <label
                            htmlFor="rdv-address"
                            className="block text-xs font-semibold text-[#252525]/80 dark:text-[#F5EBDD]/85"
                          >
                            Adresse du rendez-vous (obligatoire en présentiel){' '}
                            <span className="text-[#C94F7C] dark:text-[#F08AA8]">*</span>
                          </label>
                          <input
                            id="rdv-address"
                            type="text"
                            required
                            autoComplete="street-address"
                            placeholder="Ex. 12 rue de Paris, 77700 Chessy (bureaux / métro / RER A)"
                            value={form.address}
                            onChange={(e) => updateField('address', e.target.value)}
                            className={inputBaseClass}
                          />
                        </div>
                      )}

                      <div className="mt-3">
                        <label
                          htmlFor="rdv-notes"
                          className="block text-xs font-semibold text-[#252525]/80 dark:text-[#F5EBDD]/85"
                        >
                          Sujet / précisions (facultatif)
                        </label>
                        <input
                          id="rdv-notes"
                          type="text"
                          placeholder="Ex. Poste d’alternance en stratégie marketing..."
                          value={form.notes}
                          onChange={(e) => updateField('notes', e.target.value)}
                          className={inputBaseClass}
                        />
                      </div>
                    </div>

                    {validationError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-2xl border border-[#C94F7C]/30 bg-[#F6DCD8]/60 px-4 py-2.5 text-xs font-medium text-[#8C284C] dark:border-[#F08AA8]/30 dark:bg-[#3F242E]/75 dark:text-[#F5B7C8]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{validationError}</span>
                      </div>
                    )}

                    {submitStatus === 'error' && (
                      <div
                        role="alert"
                        className="flex flex-col gap-3 rounded-2xl border border-[#C94F7C]/30 bg-[#F6DCD8]/60 p-4 text-xs text-[#8C284C] dark:border-[#F08AA8]/30 dark:bg-[#3F242E]/75 dark:text-[#F5B7C8]"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{errorDetail}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pl-6">
                          <a
                            href={buildMailtoHref()}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#252525] px-4 py-2 text-xs font-semibold text-white dark:bg-[#F5EBDD] dark:text-[#252525]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span>Envoyer par e-mail</span>
                          </a>
                          <a
                            href={buildGoogleCalendarUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#252525]/20 bg-white px-4 py-2 text-xs font-semibold text-[#252525] dark:border-[#F5EBDD]/20 dark:bg-[#1E1A1C] dark:text-[#F5EBDD]"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" />
                            <span>Google Agenda</span>
                          </a>
                          <button
                            type="button"
                            onClick={handleCopySummary}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#252525]/20 bg-white px-4 py-2 text-xs font-semibold text-[#252525] cursor-pointer dark:border-[#F5EBDD]/20 dark:bg-[#1E1A1C] dark:text-[#F5EBDD]"
                          >
                            {copiedFallback ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#4F6638] dark:text-[#C5D9AA]" />
                                <span>Copié</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copier</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={handleDownloadIcs}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#252525]/75 underline decoration-[#C94F7C]/50 underline-offset-4 hover:text-[#C94F7C] cursor-pointer dark:text-[#F5EBDD]/75 dark:hover:text-[#F08AA8]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Télécharger (.ics)</span>
                        </button>
                        <a
                          href={buildGoogleCalendarUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-[#252525]/75 underline decoration-[#C94F7C]/50 underline-offset-4 hover:text-[#C94F7C] dark:text-[#F5EBDD]/75 dark:hover:text-[#F08AA8]"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          <span>Google Agenda</span>
                        </a>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={submitting}
                        whileHover={reducedMotion || submitting ? undefined : { y: -2, scale: 1.02 }}
                        whileTap={reducedMotion || submitting ? undefined : { scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#252525] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(37,37,37,0.4)] transition-colors hover:bg-[#C94F7C] disabled:opacity-60 cursor-pointer dark:bg-[#F5EBDD] dark:text-[#252525] dark:hover:bg-[#F08AA8]"
                      >
                        <CalendarIcon className="h-4 w-4 text-[#E7A49B] dark:text-[#C94F7C]" />
                        <span>{submitting ? 'Envoi en cours…' : 'Demander ce rendez-vous'}</span>
                      </motion.button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
