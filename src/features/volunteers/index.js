import { isSupabaseConfigured, supabase } from '../../services/supabase';

export const PROJECT_TYPES = [
  { value: 'initiative', ar: 'مبادرة مجتمعية', en: 'Initiative', badge: 'emerald' },
  { value: 'announcement', ar: 'تحديث وإعلان فريق', en: 'Team Announcement', badge: 'teal' },
  { value: 'event', ar: 'فعالية أو ورشة عمل', en: 'Event / Workshop', badge: 'amber' },
];

export const TEAM_ROLES = [
  { value: 'member', ar: 'عضو متطوع', en: 'Volunteer Member' },
  { value: 'coordinator', ar: 'منسق فريق', en: 'Team Coordinator' },
  { value: 'leader', ar: 'قائد فريق', en: 'Team Leader' },
];

export async function fetchVolunteerHub(currentUserId = null) {
  if (!isSupabaseConfigured || !supabase) {
    return { teams: [], projects: [], myMemberships: {}, error: null };
  }

  const queries = [
    supabase
      .from('volunteer_teams')
      .select(
        `
        *,
        leader:public_profiles!volunteer_teams_leader_id_fkey (
          id,
          display_name,
          avatar_url,
          job_title
        )
      `
      )
      .order('id', { ascending: true }),
    supabase
      .from('team_projects')
      .select(
        `
        *,
        team:volunteer_teams!team_projects_team_id_fkey (
          id,
          name_ar,
          name_en
        ),
        author:public_profiles!team_projects_author_id_fkey (
          id,
          display_name,
          avatar_url
        )
      `
      )
      .order('created_at', { ascending: false })
      .limit(30),
  ];

  if (currentUserId) {
    queries.push(
      supabase
        .from('team_members')
        .select('id, team_id, role, status, motivation, created_at')
        .eq('user_id', currentUserId)
    );
  }

  const [teamsRes, projectsRes, myMemRes] = await Promise.all(queries);

  const myMemberships = {};
  if (myMemRes?.data) {
    myMemRes.data.forEach((m) => {
      myMemberships[m.team_id] = m;
    });
  }

  return {
    teams: teamsRes.data || [],
    projects: projectsRes.data || [],
    myMemberships,
    error: teamsRes.error || projectsRes.error || null,
  };
}

export async function fetchTeamMembersForManagement(teamId) {
  if (!isSupabaseConfigured || !supabase) {
    return { members: [], error: null };
  }

  const { data, error } = await supabase
    .from('team_members')
    .select(
      `
      id,
      team_id,
      user_id,
      role,
      status,
      motivation,
      created_at,
      user:public_profiles!team_members_user_id_fkey (
        id,
        display_name,
        avatar_url,
        job_title,
        insurance_specialty
      )
    `
    )
    .eq('team_id', Number(teamId))
    .order('created_at', { ascending: false });

  return { members: data || [], error };
}

export async function applyToVolunteerTeam({ teamId, userId, motivation = '' }) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { data, error } = await supabase
    .from('team_members')
    .insert({
      team_id: Number(teamId),
      user_id: userId,
      role: 'member',
      status: 'pending',
      motivation: motivation.trim(),
    })
    .select('*')
    .single();

  return { membership: data, error };
}

export async function cancelTeamMembership({ teamId, userId }) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { error } = await supabase
    .from('team_members')
    .delete()
    .eq('team_id', Number(teamId))
    .eq('user_id', userId);

  return { error };
}

export async function updateTeamMemberStatus(membershipId, reviewerId, { status, role }) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const payload = {
    reviewed_by: reviewerId,
    reviewed_at: new Date().toISOString(),
  };
  if (status) payload.status = status;
  if (role) payload.role = role;

  const { data, error } = await supabase
    .from('team_members')
    .update(payload)
    .eq('id', Number(membershipId))
    .select('*')
    .single();

  // If promoted to leader, also update volunteer_teams.leader_id
  if (!error && data && role === 'leader' && data.status === 'approved') {
    await supabase
      .from('volunteer_teams')
      .update({ leader_id: data.user_id })
      .eq('id', data.team_id);
  }

  return { membership: data, error };
}

export async function publishTeamUpdate({
  teamId,
  authorId,
  title,
  description,
  projectType = 'announcement',
  status = 'active',
}) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const { data, error } = await supabase
    .from('team_projects')
    .insert({
      team_id: Number(teamId),
      author_id: authorId,
      title: title.trim(),
      description: description.trim(),
      project_type: projectType,
      status,
    })
    .select('*')
    .single();

  return { project: data, error };
}

export async function createNewVolunteerTeam({
  nameAr,
  nameEn,
  descriptionAr,
  descriptionEn = '',
  status = 'open',
}) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: new Error('SUPABASE_NOT_CONFIGURED') };
  }

  const slug = `team-${Date.now().toString(36)}`;
  const { data, error } = await supabase
    .from('volunteer_teams')
    .insert({
      slug,
      name_ar: nameAr.trim(),
      name_en: (nameEn || nameAr).trim(),
      description_ar: descriptionAr.trim(),
      description_en: descriptionEn.trim(),
      status,
    })
    .select('*')
    .single();

  return { team: data, error };
}
