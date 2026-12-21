import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Crown,
  Lock,
  MailWarning,
  Megaphone,
  PlusCircle,
  Settings,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  PROJECT_TYPES,
  TEAM_ROLES,
  applyToVolunteerTeam,
  cancelTeamMembership,
  createNewVolunteerTeam,
  fetchTeamMembersForManagement,
  fetchVolunteerHub,
  publishTeamUpdate,
  updateTeamMemberStatus,
} from '../../features/volunteers';
import { formatPostTimestamp } from '../../features/community/communityConstants';
import { NavIcon } from '../../components/navigation/NavIcon';
import { Badge } from '../../components/shared/Badge';
import { MemberAvatar } from '../../components/profiles/MemberAvatar';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../hooks/useLanguage';

export function VolunteerTeamsPage() {
  const { lang } = useLanguage();
  const { user, isAuthenticated, isEmailVerified, isModerator } = useAuth();

  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [myMemberships, setMyMemberships] = useState({});
  const [selectedTeamFilter, setSelectedTeamFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals state
  const [applyModalTeam, setApplyModalTeam] = useState(null);
  const [motivation, setMotivation] = useState('');
  const [submittingApply, setSubmittingApply] = useState(false);

  const [manageModalTeam, setManageModalTeam] = useState(null);
  const [teamRoster, setTeamRoster] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(false);

  const [updateModalTeam, setUpdateModalTeam] = useState(null);
  const [updateForm, setUpdateForm] = useState({
    title: '',
    description: '',
    projectType: 'announcement',
    status: 'active',
  });
  const [submittingUpdate, setSubmittingUpdate] = useState(false);

  const [createTeamOpen, setCreateTeamOpen] = useState(false);
  const [newTeamForm, setNewTeamForm] = useState({
    nameAr: '',
    nameEn: '',
    descriptionAr: '',
    descriptionEn: '',
  });
  const [submittingNewTeam, setSubmittingNewTeam] = useState(false);

  const loadHub = useCallback(() => {
    setLoading(true);
    fetchVolunteerHub(user?.id || null).then(({ teams: t, projects: p, myMemberships: m }) => {
      setTeams(t);
      setProjects(p);
      setMyMemberships(m);
      setLoading(false);
    });
  }, [user?.id]);

  useEffect(() => {
    loadHub();
  }, [loadHub]);

  const canManageTeam = (team) => {
    if (!user?.id) return false;
    if (isModerator) return true;
    if (team.leader_id === user.id) return true;
    const myMem = myMemberships[team.id];
    return (
      myMem?.status === 'approved' &&
      (myMem.role === 'leader' || myMem.role === 'coordinator')
    );
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!user?.id || !applyModalTeam) return;
    setSubmittingApply(true);
    const { error } = await applyToVolunteerTeam({
      teamId: applyModalTeam.id,
      userId: user.id,
      motivation,
    });
    setSubmittingApply(false);
    if (!error) {
      setApplyModalTeam(null);
      setMotivation('');
      loadHub();
    }
  };

  const handleCancelApplication = async (teamId) => {
    if (!user?.id) return;
    const { error } = await cancelTeamMembership({ teamId, userId: user.id });
    if (!error) loadHub();
  };

  const openManageModal = async (team) => {
    setManageModalTeam(team);
    setLoadingRoster(true);
    const { members } = await fetchTeamMembersForManagement(team.id);
    setTeamRoster(members);
    setLoadingRoster(false);
  };

  const handleReviewMember = async (membershipId, { status, role }) => {
    if (!user?.id || !manageModalTeam) return;
    await updateTeamMemberStatus(membershipId, user.id, { status, role });
    const { members } = await fetchTeamMembersForManagement(manageModalTeam.id);
    setTeamRoster(members);
    loadHub();
  };

  const handlePublishUpdate = async (e) => {
    e.preventDefault();
    if (!user?.id || !updateModalTeam) return;
    setSubmittingUpdate(true);
    const { error } = await publishTeamUpdate({
      teamId: updateModalTeam.id,
      authorId: user.id,
      title: updateForm.title,
      description: updateForm.description,
      projectType: updateForm.projectType,
      status: updateForm.status,
    });
    setSubmittingUpdate(false);
    if (!error) {
      setUpdateModalTeam(null);
      setUpdateForm({
        title: '',
        description: '',
        projectType: 'announcement',
        status: 'active',
      });
      loadHub();
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setSubmittingNewTeam(true);
    const { error } = await createNewVolunteerTeam(newTeamForm);
    setSubmittingNewTeam(false);
    if (!error) {
      setCreateTeamOpen(false);
      setNewTeamForm({ nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '' });
      loadHub();
    }
  };

  const filteredProjects = selectedTeamFilter
    ? projects.filter((p) => String(p.team_id) === String(selectedTeamFilter))
    : projects;

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <NavIcon name="Users" className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <Badge variant="emerald">
                {lang === 'ar' ? 'القسم الثاني • العمل التطوعي' : 'Section 02 • Volunteer Teams'}
              </Badge>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-navy-900">
                {lang === 'ar' ? 'المجتمع وفرق المتطوعين' : 'Community & Volunteer Teams'}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {lang === 'ar'
                  ? 'انضم إلى فرق العمل التطوعية والمبادرات المجتمعية التي يقودها أعضاء المجتمع لإثراء المعرفة التأمينية ودعم الكوادر الجديدة.'
                  : 'Join community-led volunteer teams, mentorship initiatives, and industry events across Egypt.'}
              </p>
            </div>
          </div>

          {isModerator && (
            <button
              type="button"
              onClick={() => setCreateTeamOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-4 py-2.5 shadow-2xs transition-colors cursor-pointer flex-shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إنشاء فريق تطوعي' : 'New Volunteer Team'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Teams Grid */}
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            {lang === 'ar' ? 'جاري تحميل فرق المتطوعين...' : 'Loading volunteer teams...'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {teams.map((team) => {
              const myMem = myMemberships[team.id];
              const isManager = canManageTeam(team);

              return (
                <div
                  key={team.id}
                  className="bg-white rounded-2xl p-6 ring-1 ring-slate-200/85 flex flex-col justify-between gap-5 shadow-2xs"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                      <Badge variant={team.status === 'open' ? 'emerald' : 'slate'}>
                        {team.status === 'open'
                          ? lang === 'ar'
                            ? 'مفتوح للانضمام'
                            : 'Open for Volunteers'
                          : lang === 'ar'
                          ? 'فريق نشط'
                          : 'Active Team'}
                      </Badge>
                    </div>

                    <div>
                      <h2 className="font-display font-bold text-lg text-navy-900">
                        {lang === 'ar' ? team.name_ar : team.name_en || team.name_ar}
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {lang === 'ar'
                          ? team.description_ar
                          : team.description_en || team.description_ar}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span>
                        {lang === 'ar'
                          ? `${team.members_count || 0} متطوع معتمد`
                          : `${team.members_count || 0} approved members`}
                      </span>
                      {team.leader && (
                        <Link
                          to={`/members/${team.leader.id}`}
                          className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline"
                        >
                          <Crown className="w-3.5 h-3.5 text-amber-500" />
                          <span>{team.leader.display_name}</span>
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {/* Member Status / Apply Button */}
                    {!isAuthenticated ? (
                      <Link
                        to="/login"
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 py-2 text-xs font-semibold text-navy-900 transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5 text-teal-700" />
                        <span>
                          {lang === 'ar' ? 'سجّل الدخول للتطوع' : 'Sign in to Apply'}
                        </span>
                      </Link>
                    ) : !isEmailVerified ? (
                      <Link
                        to="/verify-email"
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 py-2 text-xs font-semibold text-amber-900"
                      >
                        <MailWarning className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'ar' ? 'فعّل بريدك للتقديم' : 'Verify Email to Apply'}
                        </span>
                      </Link>
                    ) : myMem?.status === 'approved' ? (
                      <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200/80 px-3 py-2 text-xs text-emerald-900 font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4 text-emerald-700" />
                          {myMem.role === 'leader'
                            ? lang === 'ar'
                              ? 'أنت قائد هذا الفريق'
                              : 'Team Leader'
                            : myMem.role === 'coordinator'
                            ? lang === 'ar'
                              ? 'أنت منسق بهذا الفريق'
                              : 'Team Coordinator'
                            : lang === 'ar'
                            ? 'أنت عضو بهذا الفريق'
                            : 'Approved Team Member'}
                        </span>
                      </div>
                    ) : myMem?.status === 'pending' ? (
                      <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950">
                        <span className="font-semibold">
                          {lang === 'ar' ? 'طلبك قيد المراجعة' : 'Application Pending'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCancelApplication(team.id)}
                          className="text-red-700 hover:underline font-semibold cursor-pointer"
                        >
                          {lang === 'ar' ? 'سحب الطلب' : 'Withdraw'}
                        </button>
                      </div>
                    ) : team.status === 'open' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setApplyModalTeam(team);
                          setMotivation('');
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'ar' ? 'التقديم للانضمام للفريق' : 'Apply to Join Team'}
                        </span>
                      </button>
                    ) : null}

                    {/* Leader / Coordinator / Staff Controls */}
                    {isManager && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openManageModal(team)}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 py-2 text-xs font-semibold text-navy-900 cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'إدارة الأعضاء' : 'Members'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setUpdateModalTeam(team)}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100/70 py-2 text-xs font-semibold text-teal-900 cursor-pointer"
                        >
                          <Megaphone className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'نشر مبادرة' : 'Post Update'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Team Initiatives & Announcements Stream */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-xl text-navy-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <span>
                  {lang === 'ar'
                    ? 'المبادرات وإعلانات فرق المتطوعين'
                    : 'Team Initiatives, Events & Updates'}
                </span>
              </h2>
            </div>

            <select
              value={selectedTeamFilter}
              onChange={(e) => setSelectedTeamFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              <option value="">
                {lang === 'ar' ? 'كل الفرق التطوعية' : 'All Volunteer Teams'}
              </option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {lang === 'ar' ? t.name_ar : t.name_en || t.name_ar}
                </option>
              ))}
            </select>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 ring-1 ring-slate-200/80 text-center text-sm text-slate-500">
              {lang === 'ar'
                ? 'لا توجد تحديثات منشورة لهذا الفريق حالياً.'
                : 'No announcements or initiatives posted yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredProjects.map((proj) => {
                const pType =
                  PROJECT_TYPES.find((pt) => pt.value === proj.project_type) ||
                  PROJECT_TYPES[0];
                return (
                  <div
                    key={proj.id}
                    className="bg-white rounded-2xl p-5 sm:p-6 ring-1 ring-slate-200/80 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={pType.badge}>{pType[lang]}</Badge>
                        {proj.team && (
                          <Badge variant="navy">
                            {lang === 'ar' ? proj.team.name_ar : proj.team.name_en}
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">
                        {formatPostTimestamp(proj.created_at, lang)}
                      </span>
                    </div>

                    <h3
                      dir="auto"
                      className="font-display font-bold text-base sm:text-lg text-navy-900"
                    >
                      {proj.title}
                    </h3>
                    <p
                      dir="auto"
                      className="text-sm text-slate-600 leading-relaxed whitespace-pre-line"
                    >
                      {proj.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Modal 1: Apply to Join Team */}
      {applyModalTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-navy-900">
                {lang === 'ar'
                  ? `الانضمام إلى ${applyModalTeam.name_ar}`
                  : `Apply to ${applyModalTeam.name_en}`}
              </h3>
              <button
                type="button"
                onClick={() => setApplyModalTeam(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {lang === 'ar'
                    ? 'كيف ترغب في المساهمة مع الفريق؟ (اختياري)'
                    : 'How would you like to contribute? (Optional)'}
                </label>
                <textarea
                  rows={4}
                  dir="auto"
                  maxLength={1000}
                  value={motivation}
                  onChange={(e) => setMotivation(e.target.value)}
                  placeholder={
                    lang === 'ar'
                      ? 'اذكر باختصار اهتمامك أو خبرتك التي تود مشاركتها مع الفريق...'
                      : 'Briefly share your interest, availability, or skills...'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalTeam(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submittingApply}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {submittingApply
                    ? lang === 'ar'
                      ? 'جاري الإرسال...'
                      : 'Submitting...'
                    : lang === 'ar'
                    ? 'إرسال طلب الانضمام'
                    : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Manage Team Roster & Applications */}
      {manageModalTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden my-8">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-navy-900">
                {lang === 'ar'
                  ? `إدارة أعضاء وطلبات: ${manageModalTeam.name_ar}`
                  : `Manage Team: ${manageModalTeam.name_en}`}
              </h3>
              <button
                type="button"
                onClick={() => setManageModalTeam(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
              {loadingRoster ? (
                <p className="text-center text-sm text-slate-500 py-8">
                  {lang === 'ar' ? 'جاري تحميل الأعضاء...' : 'Loading team roster...'}
                </p>
              ) : teamRoster.length === 0 ? (
                <p className="text-center text-sm text-slate-500 py-8">
                  {lang === 'ar'
                    ? 'لا توجد طلبات انضمام أو أعضاء مسجلون في هذا الفريق بعد.'
                    : 'No applications or members in this team yet.'}
                </p>
              ) : (
                teamRoster.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <MemberAvatar
                          name={item.user?.display_name || ''}
                          avatarUrl={item.user?.avatar_url || ''}
                          size="sm"
                        />
                        <div>
                          <Link
                            to={`/members/${item.user_id}`}
                            className="font-bold text-sm text-navy-900 hover:underline"
                          >
                            {item.user?.display_name || 'Member'}
                          </Link>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Badge
                              variant={
                                item.status === 'approved'
                                  ? 'emerald'
                                  : item.status === 'pending'
                                  ? 'amber'
                                  : 'slate'
                              }
                            >
                              {item.status === 'approved'
                                ? lang === 'ar'
                                  ? 'معتمد'
                                  : 'Approved'
                                : item.status === 'pending'
                                ? lang === 'ar'
                                  ? 'طلب جديد'
                                  : 'Pending'
                                : lang === 'ar'
                                ? 'معتذر عنه'
                                : 'Rejected'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      {item.motivation && (
                        <p
                          dir="auto"
                          className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5"
                        >
                          {item.motivation}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {item.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handleReviewMember(item.id, {
                                status: 'approved',
                                role: 'member',
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{lang === 'ar' ? 'قبول' : 'Approve'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleReviewMember(item.id, { status: 'rejected' })
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{lang === 'ar' ? 'اعتذار' : 'Decline'}</span>
                          </button>
                        </>
                      ) : item.status === 'approved' ? (
                        <select
                          value={item.role}
                          onChange={(e) =>
                            handleReviewMember(item.id, {
                              status: 'approved',
                              role: e.target.value,
                            })
                          }
                          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900"
                        >
                          {TEAM_ROLES.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r[lang]}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Publish Team Initiative / Announcement */}
      {updateModalTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-navy-900">
                {lang === 'ar'
                  ? `نشر تحديث أو مبادرة — ${updateModalTeam.name_ar}`
                  : `Post Team Update — ${updateModalTeam.name_en}`}
              </h3>
              <button
                type="button"
                onClick={() => setUpdateModalTeam(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublishUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'نوع النشر' : 'Update Type'}
                </label>
                <select
                  value={updateForm.projectType}
                  onChange={(e) =>
                    setUpdateForm((prev) => ({ ...prev, projectType: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                >
                  {PROJECT_TYPES.map((pt) => (
                    <option key={pt.value} value={pt.value}>
                      {pt[lang]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'العنوان' : 'Title'}
                </label>
                <input
                  type="text"
                  dir="auto"
                  required
                  minLength={4}
                  maxLength={180}
                  value={updateForm.title}
                  onChange={(e) =>
                    setUpdateForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'التفاصيل' : 'Description'}
                </label>
                <textarea
                  rows={4}
                  dir="auto"
                  required
                  minLength={10}
                  maxLength={4000}
                  value={updateForm.description}
                  onChange={(e) =>
                    setUpdateForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setUpdateModalTeam(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submittingUpdate}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {submittingUpdate
                    ? lang === 'ar'
                      ? 'جاري النشر...'
                      : 'Publishing...'
                    : lang === 'ar'
                    ? 'نشر التحديث'
                    : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Create New Team (Staff) */}
      {createTeamOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl ring-1 ring-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-navy-900">
                {lang === 'ar' ? 'إنشاء فريق تطوعي جديد' : 'Create New Volunteer Team'}
              </h3>
              <button
                type="button"
                onClick={() => setCreateTeamOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {lang === 'ar' ? 'اسم الفريق بالعربية *' : 'Arabic Team Name *'}
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={newTeamForm.nameAr}
                  onChange={(e) =>
                    setNewTeamForm((p) => ({ ...p, nameAr: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {lang === 'ar' ? 'اسم الفريق بالإنجليزية' : 'English Team Name'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={newTeamForm.nameEn}
                  onChange={(e) =>
                    setNewTeamForm((p) => ({ ...p, nameEn: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {lang === 'ar' ? 'وصف مهام الفريق *' : 'Team Description *'}
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={newTeamForm.descriptionAr}
                  onChange={(e) =>
                    setNewTeamForm((p) => ({ ...p, descriptionAr: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateTeamOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submittingNewTeam}
                  className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                >
                  {lang === 'ar' ? 'إنشاء الفريق' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
