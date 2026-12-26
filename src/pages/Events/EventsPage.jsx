import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  MailWarning,
  MapPin,
  PlusCircle,
  Search,
  ShieldAlert,
  Ticket,
  Trash2,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import {
  ATTENDANCE_MODES,
  EVENT_TYPES,
  createEventSubmission,
  deleteEventById,
  fetchEventsFeed,
  formatEventSchedule,
  getEventOptionLabel,
  isEventEnded,
  reviewEventSubmission,
  setEventCancelledState,
  setEventClosedState,
  toggleEventSeatRegistration,
} from '../../features/events';
import {
  EGYPTIAN_GOVERNORATES,
  getSpecialtyLabel,
} from '../../features/profiles/profileConstants';
import { INSURANCE_SPECIALTIES } from '../../utils/navigation';
import { NavIcon } from '../../components/navigation/NavIcon';
import { Badge } from '../../components/shared/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

function getDefaultStartInput() {
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  nextWeek.setMinutes(0, 0, 0);
  nextWeek.setHours(18);
  const pad = (n) => String(n).padStart(2, '0');
  return `${nextWeek.getFullYear()}-${pad(nextWeek.getMonth() + 1)}-${pad(
    nextWeek.getDate()
  )}T${pad(nextWeek.getHours())}:00`;
}

const INITIAL_EVENT_FORM = {
  title: '',
  organizer_name: '',
  event_type: 'webinar',
  attendance_mode: 'online',
  city: 'القاهرة',
  venue_or_platform: '',
  specialty: '',
  starts_at: getDefaultStartInput(),
  ends_at: '',
  capacity: '150',
  is_free: true,
  external_registration_url: '',
  description: '',
};

export function EventsPage() {
  const { lang } = useLanguage();
  const { user, displayName, isAuthenticated, isEmailVerified, isModerator } = useAuth();

  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [eventType, setEventType] = useState('');
  const [attendanceMode, setAttendanceMode] = useState('');
  const [myRegisteredOnly, setMyRegisteredOnly] = useState(false);
  const [includePast, setIncludePast] = useState(false);
  const [moderationView, setModerationView] = useState('public');

  const [events, setEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [busyEventId, setBusyEventId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_EVENT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [bannerNotice, setBannerNotice] = useState(null);

  const loadFeed = useCallback(() => {
    setLoading(true);
    fetchEventsFeed({
      search,
      specialty,
      eventType,
      attendanceMode,
      includePast,
      moderationView: isModerator ? moderationView : 'public',
      currentUserId: user?.id || null,
    }).then(({ events: list, registeredIds: rIds }) => {
      setEvents(list);
      setRegisteredIds(rIds);
      setLoading(false);
    });
  }, [
    search,
    specialty,
    eventType,
    attendanceMode,
    includePast,
    isModerator,
    moderationView,
    user?.id,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => loadFeed(), 180);
    return () => clearTimeout(timer);
  }, [loadFeed]);

  const handleToggleRegistration = async (event) => {
    if (!user?.id) return;
    setBannerNotice(null);
    setBusyEventId(event.id);

    const currentlyRegistered = registeredIds.has(event.id);
    const { registered, error } = await toggleEventSeatRegistration(
      user.id,
      event.id,
      currentlyRegistered
    );
    setBusyEventId(null);

    if (error) {
      setBannerNotice({
        type: 'error',
        text: error.message.includes('maximum capacity')
          ? lang === 'ar'
            ? 'عذراً، اكتمل العدد المتاح للتسجيل في هذه الفعالية.'
            : 'Sorry, this event has reached its maximum seat capacity.'
          : error.message,
      });
      return;
    }

    setRegisteredIds((prev) => {
      const next = new Set(prev);
      if (registered) next.add(event.id);
      else next.delete(event.id);
      return next;
    });
    loadFeed();
  };

  const handleModerate = async (eventId, status) => {
    if (!user?.id) return;
    await reviewEventSubmission(eventId, user.id, status);
    loadFeed();
  };

  const handleToggleCancelled = async (event) => {
    await setEventCancelledState(event.id, !event.is_cancelled);
    loadFeed();
  };

  const handleToggleClosed = async (event) => {
    setBusyEventId(event.id);
    const { error } = await setEventClosedState(event.id, !event.is_closed);
    setBusyEventId(null);
    if (!error) loadFeed();
  };

  const handleDeleteEvent = async (eventId) => {
    setBusyEventId(eventId);
    const { error } = await deleteEventById(eventId);
    setBusyEventId(null);
    setConfirmDeleteId(null);
    if (error) {
      setBannerNotice({ type: 'error', text: error.message });
      return;
    }
    setBannerNotice({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم حذف الفعالية نهائياً.'
          : 'Event has been permanently deleted.',
    });
    loadFeed();
  };

  const handleOpenComposer = () => {
    setForm((prev) => ({
      ...INITIAL_EVENT_FORM,
      organizer_name: prev.organizer_name || displayName || '',
    }));
    setFormError('');
    setModalOpen(true);
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setFormError('');

    if (form.title.trim().length < 4 || form.organizer_name.trim().length < 2) {
      setFormError(
        lang === 'ar'
          ? 'يرجى إدخال عنوان الفعالية والجهة المنظمة بشكل صحيح.'
          : 'Please enter a valid event title and organizer name.'
      );
      return;
    }

    if (!form.starts_at) {
      setFormError(
        lang === 'ar'
          ? 'يرجى تحديد تاريخ ووقت بدء الفعالية.'
          : 'Please select the event start date and time.'
      );
      return;
    }

    if (
      form.ends_at &&
      new Date(form.ends_at).getTime() < new Date(form.starts_at).getTime()
    ) {
      setFormError(
        lang === 'ar'
          ? 'يجب أن يكون وقت الانتهاء بعد وقت البدء.'
          : 'End time must be after start time.'
      );
      return;
    }

    if (form.description.trim().length < 15) {
      setFormError(
        lang === 'ar'
          ? 'يرجى كتابة وصف واضح لمحاور الفعالية (15 حرفاً على الأقل).'
          : 'Event description must be at least 15 characters.'
      );
      return;
    }

    if (
      form.external_registration_url.trim() &&
      !/^https?:\/\/.+/i.test(form.external_registration_url.trim())
    ) {
      setFormError(
        lang === 'ar'
          ? 'يرجى إدخال رابط خارجي يبدأ بـ https:// أو تركه فارغاً للاكتفاء بالحجز الداخلي.'
          : 'External link must start with https:// or be left blank.'
      );
      return;
    }

    setSubmitting(true);
    const { error } = await createEventSubmission(user.id, isModerator, form);
    setSubmitting(false);

    if (error) {
      setFormError(error.message);
      return;
    }

    setModalOpen(false);
    setForm(INITIAL_EVENT_FORM);
    setBannerNotice({
      type: 'success',
      text: isModerator
        ? lang === 'ar'
          ? 'تم نشر الفعالية واعتمادها مباشرة في جدول الفعاليات المتاحة.'
          : 'Event published directly to the schedule.'
        : lang === 'ar'
        ? 'تم إرسال الفعالية بنجاح وستظهر في قائمة الفعاليات المتاحة فور اعتمادها من الإشراف.'
        : 'Event submitted and queued for moderator approval.',
    });
    loadFeed();
  };

  const visibleEvents = myRegisteredOnly
    ? events.filter((ev) => registeredIds.has(ev.id))
    : events;

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <NavIcon name="CalendarDays" className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <Badge variant="teal">
                {lang === 'ar'
                  ? 'القسم السادس • المؤتمرات والندوات وورش العمل'
                  : 'Section 06 • Conferences, Workshops & Meetups'}
              </Badge>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
                {lang === 'ar' ? 'الفعاليات المتاحة' : 'Available Events'}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {lang === 'ar'
                  ? 'تابع أحدث الندوات الإلكترونية، ورش العمل الفنية، المؤتمرات، ولقاءات التواصل المهني في قطاع التأمين المصري واحجز مقعد حضورك مباشرة.'
                  : 'Discover upcoming insurance webinars, workshops, conferences, and community meetups across Egypt and reserve your seat.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            {isModerator && (
              <button
                type="button"
                onClick={() =>
                  setModerationView((prev) =>
                    prev === 'public' ? 'pending_approval' : 'public'
                  )
                }
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  moderationView === 'pending_approval'
                    ? 'bg-amber-600 text-white'
                    : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>
                  {moderationView === 'pending_approval'
                    ? lang === 'ar'
                      ? 'العودة للفعاليات المعتمدة'
                      : 'Back to Approved Events'
                    : lang === 'ar'
                    ? 'مراجعة الفعاليات المعلقة'
                    : 'Review Pending Events'}
                </span>
              </button>
            )}

            {!isAuthenticated ? (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold px-4 py-2.5"
              >
                <Lock className="w-4 h-4 text-teal-300" />
                <span>
                  {lang === 'ar' ? 'سجّل الدخول لإضافة فعالية' : 'Sign in to Add Event'}
                </span>
              </Link>
            ) : !isEmailVerified ? (
              <Link
                to="/verify-email"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 text-white text-sm font-semibold px-4 py-2.5"
              >
                <MailWarning className="w-4 h-4" />
                <span>{lang === 'ar' ? 'فعّل بريدك للمشاركة' : 'Verify Email'}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleOpenComposer}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-5 py-2.5 shadow-2xs transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إضافة فعالية جديدة' : 'Submit Event'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters & Events Schedule */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {bannerNotice && (
          <div
            className={`rounded-2xl p-4 text-sm flex items-center justify-between gap-3 ${
              bannerNotice.type === 'error'
                ? 'bg-red-50 border border-red-200 text-red-900'
                : 'bg-emerald-50 border border-emerald-200 text-emerald-900'
            }`}
          >
            <span className="inline-flex items-center gap-2 font-medium">
              {bannerNotice.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              )}
              {bannerNotice.text}
            </span>
            <button
              type="button"
              onClick={() => setBannerNotice(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Filter Controls */}
        <div className="bg-white rounded-2xl p-4 ring-1 ring-slate-200/80 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                dir="auto"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'ابحث باسم الفعالية أو الجهة المنظمة...'
                    : 'Search event title, organizer, or venue...'
                }
                className="w-full rounded-xl border border-slate-300 ps-10 pe-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">
                  {lang === 'ar' ? 'كل أنواع الفعاليات' : 'All Event Types'}
                </option>
                {EVENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={attendanceMode}
                onChange={(e) => setAttendanceMode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">
                  {lang === 'ar' ? 'طريقة الحضور' : 'Attendance Mode'}
                </option>
                {ATTENDANCE_MODES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">
                  {lang === 'ar' ? 'كل التخصصات التأمينية' : 'All Specialties'}
                </option>
                {INSURANCE_SPECIALTIES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s[lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-1 text-xs text-slate-600">
            <div className="flex items-center gap-4 flex-wrap">
              {isAuthenticated && (
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={myRegisteredOnly}
                    onChange={(e) => setMyRegisteredOnly(e.target.checked)}
                    className="rounded border-slate-300 text-teal-700 accent-teal-700"
                  />
                  <span>
                    {lang === 'ar'
                      ? `حجوزاتي فقط (${registeredIds.size})`
                      : `My Registrations (${registeredIds.size})`}
                  </span>
                </label>
              )}

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includePast}
                  onChange={(e) => setIncludePast(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 accent-teal-700"
                />
                <span>
                  {lang === 'ar' ? 'إظهار الفعاليات السابقة' : 'Include past events'}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Events Feed */}
        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            {lang === 'ar' ? 'جاري تحميل الفعاليات المتاحة...' : 'Loading available events...'}
          </div>
        ) : visibleEvents.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 ring-1 ring-slate-200/80 text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <CalendarDays className="w-6 h-6" />
            </div>
            <h2 className="font-display font-bold text-lg text-navy-900">
              {lang === 'ar'
                ? 'لا توجد فعاليات مطابقة لخيارات البحث الحالية'
                : 'No events match your selected filters'}
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {lang === 'ar'
                ? 'يمكنك إزالة الفلاتر لعرض جميع الفعاليات القادمة، أو المبادرة بإضافة ورشة عمل أو ندوة جديدة للمجتمع.'
                : 'Clear your filters to see upcoming community events or submit a new industry event.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleEvents.map((ev) => {
              const typeInfo =
                EVENT_TYPES.find((t) => t.value === ev.event_type) || EVENT_TYPES[0];
              const schedule = formatEventSchedule(ev.starts_at, ev.ends_at, lang);
              const ended = isEventEnded(ev);
              const isFull =
                ev.capacity !== null &&
                ev.capacity !== undefined &&
                (ev.attendees_count || 0) >= ev.capacity;
              const isRegistered = registeredIds.has(ev.id);
              const isOwner = Boolean(user?.id && user.id === ev.organizer_id);
              const fillPercent = ev.capacity
                ? Math.min(100, Math.round(((ev.attendees_count || 0) / ev.capacity) * 100))
                : 0;

              return (
                <article
                  key={ev.id}
                  className={`bg-white rounded-2xl p-5 sm:p-6 ring-1 transition-all flex flex-col lg:flex-row gap-5 justify-between ${
                    ev.is_cancelled || ev.is_closed || ended
                      ? 'ring-slate-200 opacity-75 bg-slate-50/70'
                      : ev.moderation_status === 'pending_approval'
                      ? 'ring-amber-300 bg-amber-50/20'
                      : 'ring-slate-200/85 hover:ring-teal-600/45 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
                    {/* Calendar Date Block */}
                    <div className="w-16 sm:w-20 rounded-2xl bg-gradient-to-b from-navy-900 to-navy-800 text-white p-2.5 sm:p-3 text-center flex-shrink-0 shadow-xs">
                      <span className="block text-[11px] font-semibold text-amber-300 uppercase">
                        {schedule.monthShort}
                      </span>
                      <span className="block font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                        {schedule.dayNum}
                      </span>
                    </div>

                    {/* Event Details */}
                    <div className="space-y-2.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={typeInfo.badge}>{typeInfo[lang]}</Badge>
                        <Badge variant={ev.is_free ? 'emerald' : 'amber'}>
                          {ev.is_free
                            ? lang === 'ar'
                              ? 'مجانية'
                              : 'Free Entry'
                            : lang === 'ar'
                            ? 'برسوم تسجيل'
                            : 'Paid'}
                        </Badge>
                        {ev.specialty && (
                          <Badge variant="navy">
                            {getSpecialtyLabel(ev.specialty, lang)}
                          </Badge>
                        )}
                        {ev.is_cancelled && (
                          <Badge variant="slate">
                            {lang === 'ar' ? 'ملغاة' : 'Cancelled'}
                          </Badge>
                        )}
                        {!ev.is_cancelled && ev.is_closed && (
                          <Badge variant="slate">
                            {lang === 'ar' ? 'مغلقة / انتهى التسجيل' : 'Closed'}
                          </Badge>
                        )}
                        {!ev.is_cancelled && !ev.is_closed && ended && (
                          <Badge variant="slate">
                            {lang === 'ar' ? 'انتهت الفعالية' : 'Ended'}
                          </Badge>
                        )}
                        {ev.moderation_status === 'pending_approval' && (
                          <Badge variant="amber">
                            {lang === 'ar' ? 'بانتظار اعتماد الإشراف' : 'Pending Approval'}
                          </Badge>
                        )}
                      </div>

                      <h2
                        dir="auto"
                        className="font-display font-bold text-lg sm:text-xl text-navy-900 leading-snug"
                      >
                        {ev.title}
                      </h2>

                      <p className="text-xs sm:text-sm font-semibold text-teal-800">
                        {lang === 'ar' ? 'تنظيم: ' : 'Organized by: '}
                        {ev.organizer_name}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-teal-700 flex-shrink-0" />
                          <span>{schedule.fullText}</span>
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          {ev.attendance_mode === 'online' ? (
                            <Video className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                          ) : (
                            <MapPin className="w-4 h-4 text-amber-600 flex-shrink-0" />
                          )}
                          <span>
                            {getEventOptionLabel(
                              ATTENDANCE_MODES,
                              ev.attendance_mode,
                              lang
                            )}
                            {ev.attendance_mode !== 'online' && ev.city
                              ? ` • ${ev.city}`
                              : ''}
                            {ev.venue_or_platform ? ` (${ev.venue_or_platform})` : ''}
                          </span>
                        </span>
                      </div>

                      <p
                        dir="auto"
                        className="text-sm text-slate-600 leading-relaxed whitespace-pre-line pt-1"
                      >
                        {ev.description}
                      </p>
                    </div>
                  </div>

                  {/* Seat Capacity & Registration Column */}
                  <div className="lg:w-64 flex flex-col justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-s border-slate-100 lg:ps-5 flex-shrink-0">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Users className="w-3.5 h-3.5 text-teal-700" />
                          {lang === 'ar' ? 'المسجلون بالمنصة:' : 'Registered:'}
                        </span>
                        <span className="font-bold text-navy-900">
                          {ev.attendees_count || 0}
                          {ev.capacity ? ` / ${ev.capacity}` : ''}
                        </span>
                      </div>

                      {ev.capacity && (
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isFull ? 'bg-amber-500' : 'bg-teal-600'
                            }`}
                            style={{ width: `${fillPercent}%` }}
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      {ev.moderation_status === 'approved' &&
                        !ev.is_cancelled &&
                        !ev.is_closed &&
                        !ended && (
                          <>
                            {!isAuthenticated ? (
                              <Link
                                to="/login"
                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white py-2.5 px-4 text-xs sm:text-sm font-semibold transition-colors"
                              >
                                <Ticket className="w-4 h-4 text-teal-300" />
                                <span>
                                  {lang === 'ar'
                                    ? 'سجّل الدخول لحجز مقعدك'
                                    : 'Sign in to Register'}
                                </span>
                              </Link>
                            ) : !isEmailVerified ? (
                              <Link
                                to="/verify-email"
                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 text-white py-2.5 px-4 text-xs font-semibold"
                              >
                                <MailWarning className="w-4 h-4" />
                                <span>
                                  {lang === 'ar'
                                    ? 'فعّل بريدك للحجز'
                                    : 'Verify Email to RSVP'}
                                </span>
                              </Link>
                            ) : isRegistered ? (
                              <button
                                type="button"
                                disabled={busyEventId === ev.id}
                                onClick={() => handleToggleRegistration(ev)}
                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-red-50 border border-emerald-300 hover:border-red-200 text-emerald-900 hover:text-red-700 py-2.5 px-4 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <CalendarCheck className="w-4 h-4" />
                                <span>
                                  {lang === 'ar'
                                    ? 'تم حجز مقعدك (إلغاء الحجز)'
                                    : 'Seat Reserved (Cancel)'}
                                </span>
                              </button>
                            ) : isFull ? (
                              <button
                                type="button"
                                disabled
                                className="w-full rounded-xl bg-slate-200 text-slate-500 py-2.5 px-4 text-xs font-semibold cursor-not-allowed"
                              >
                                {lang === 'ar' ? 'اكتمل العدد المتاح' : 'Event Full'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busyEventId === ev.id}
                                onClick={() => handleToggleRegistration(ev)}
                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white py-2.5 px-4 text-xs sm:text-sm font-semibold shadow-2xs transition-colors cursor-pointer"
                              >
                                <Ticket className="w-4 h-4" />
                                <span>
                                  {lang === 'ar'
                                    ? 'تأكيد حجز الحضور'
                                    : 'Reserve My Seat'}
                                </span>
                              </button>
                            )}

                            {ev.external_registration_url && (
                              <a
                                href={ev.external_registration_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 py-2 px-3 text-xs font-semibold text-navy-900 transition-colors"
                              >
                                <span>
                                  {lang === 'ar'
                                    ? 'رابط الفعالية الخارجي'
                                    : 'External Event Page'}
                                </span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </>
                        )}

                      {ev.moderation_status === 'approved' &&
                        !ev.is_cancelled &&
                        ev.is_closed &&
                        !ended && (
                          <div className="w-full rounded-xl bg-slate-200/80 text-slate-600 py-2.5 px-4 text-xs font-semibold text-center">
                            {lang === 'ar'
                              ? 'تم إغلاق التسجيل في هذه الفعالية'
                              : 'Registration Closed'}
                          </div>
                        )}

                      {/* Organizer & Staff Controls */}
                      {(isOwner || isModerator) && (
                        <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5">
                          {isModerator &&
                            ev.moderation_status === 'pending_approval' && (
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleModerate(ev.id, 'approved')}
                                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 text-xs font-semibold cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{lang === 'ar' ? 'اعتماد' : 'Approve'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleModerate(ev.id, 'rejected')}
                                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 py-1.5 text-xs font-semibold cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>{lang === 'ar' ? 'رفض' : 'Reject'}</span>
                                </button>
                              </div>
                            )}

                          <button
                            type="button"
                            disabled={busyEventId === ev.id}
                            onClick={() => handleToggleClosed(ev)}
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 py-1.5 text-xs font-semibold text-navy-900 cursor-pointer disabled:opacity-60"
                          >
                            <Lock className="w-3.5 h-3.5 text-slate-600" />
                            <span>
                              {ev.is_closed
                                ? lang === 'ar'
                                  ? 'إعادة فتح الفعالية'
                                  : 'Reopen Event'
                                : lang === 'ar'
                                ? 'إغلاق الفعالية'
                                : 'Close Event'}
                            </span>
                          </button>

                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCancelled(ev)}
                              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                            >
                              {ev.is_cancelled
                                ? lang === 'ar'
                                  ? 'إعادة تفعيل'
                                  : 'Reactivate'
                                : lang === 'ar'
                                ? 'إلغاء الفعالية'
                                : 'Cancel'}
                            </button>

                            {confirmDeleteId === ev.id ? (
                              <div className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-50 border border-red-200 py-1.5 px-2 text-xs">
                                <button
                                  type="button"
                                  disabled={busyEventId === ev.id}
                                  onClick={() => handleDeleteEvent(ev.id)}
                                  className="font-bold text-red-700 hover:underline cursor-pointer"
                                >
                                  {lang === 'ar' ? 'تأكيد' : 'Yes'}
                                </button>
                                <span className="text-slate-300">|</span>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-slate-600 hover:underline cursor-pointer"
                                >
                                  {lang === 'ar' ? 'تراجع' : 'No'}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(ev.id)}
                                className="inline-flex items-center justify-center gap-1 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 py-1.5 text-xs font-semibold cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{lang === 'ar' ? 'حذف' : 'Delete'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Submit New Event */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-navy-900">
                {lang === 'ar'
                  ? 'إضافة فعالية أو ورشة عمل تأمينية'
                  : 'Submit Insurance Event or Workshop'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleCreateEvent}
              className="p-6 space-y-4 max-h-[78vh] overflow-y-auto"
            >
              {formError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs sm:text-sm text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'عنوان الفعالية *' : 'Event Title *'}
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder={
                      lang === 'ar'
                        ? 'مثال: ورشة عمل تسوية المطالبات الطبية'
                        : 'e.g. Medical Claims Settlement Workshop'
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'الجهة أو الفريق المنظم *' : 'Organizer *'}
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    required
                    value={form.organizer_name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, organizer_name: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'نوع الفعالية' : 'Event Type'}
                  </label>
                  <select
                    value={form.event_type}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, event_type: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {EVENT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'نظام الحضور' : 'Attendance Mode'}
                  </label>
                  <select
                    value={form.attendance_mode}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, attendance_mode: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {ATTENDANCE_MODES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'التخصص المرتبط' : 'Specialty'}
                  </label>
                  <select
                    value={form.specialty}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, specialty: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">{lang === 'ar' ? 'عام' : 'General'}</option>
                    {INSURANCE_SPECIALTIES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'تاريخ ووقت البدء *' : 'Start Date & Time *'}
                  </label>
                  <input
                    type="datetime-local"
                    dir="ltr"
                    required
                    value={form.starts_at}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, starts_at: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar'
                      ? 'تاريخ ووقت الانتهاء (اختياري)'
                      : 'End Date & Time (Optional)'}
                  </label>
                  <input
                    type="datetime-local"
                    dir="ltr"
                    value={form.ends_at}
                    onChange={(e) => setForm((p) => ({ ...p, ends_at: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar' ? 'المحافظة' : 'City'}
                  </label>
                  <select
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {EGYPTIAN_GOVERNORATES.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar'
                      ? 'مكان الانعقاد أو منصة البث (مثال: Zoom / قاعة المؤتمرات)'
                      : 'Venue or Streaming Platform'}
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    value={form.venue_or_platform}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, venue_or_platform: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {lang === 'ar'
                      ? 'الحد الأقصى للمقاعد (اتركه فارغاً لمفتوح)'
                      : 'Max Seats (Blank = Unlimited)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50000}
                    dir="ltr"
                    value={form.capacity}
                    onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between gap-3 pb-2">
                  <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_free}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, is_free: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-teal-700 accent-teal-700"
                    />
                    <span>
                      {lang === 'ar'
                        ? 'الفعالية مجانية لأعضاء المجتمع'
                        : 'Free for Community Members'}
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar'
                    ? 'رابط خارجي إضافي للفعالية أو البث (اختياري)'
                    : 'External Event / Meeting Link (Optional)'}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  placeholder="https://..."
                  value={form.external_registration_url}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      external_registration_url: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === 'ar' ? 'تفاصيل ومحاور الفعالية *' : 'Event Agenda & Details *'}
                </label>
                <textarea
                  rows={4}
                  dir="auto"
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              {!isModerator && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                  {lang === 'ar'
                    ? 'ملاحظة: تخضع الفعاليات المقترحة من الأعضاء لمراجعة سريعة من فريق الإشراف قبل ظهورها العام.'
                    : 'Note: Member-submitted events undergo quick moderator review before appearing publicly.'}
                </p>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {submitting
                    ? lang === 'ar'
                      ? 'جاري الحفظ...'
                      : 'Submitting...'
                    : isModerator
                    ? lang === 'ar'
                      ? 'نشر الفعالية الآن'
                      : 'Publish Event'
                    : lang === 'ar'
                    ? 'إرسال للاعتماد'
                    : 'Submit for Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
