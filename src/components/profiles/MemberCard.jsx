import { Link } from 'react-router-dom';
import { Award, Briefcase, MapPin } from 'lucide-react';
import { MemberAvatar } from './MemberAvatar';
import { Badge } from '../shared/Badge';
import { useLanguage } from '../../hooks/useLanguage';
import {
  getCityLabel,
  getMemberTypeInfo,
  getSpecialtyLabel,
} from '../../features/profiles/profileConstants';

export function MemberCard({ member }) {
  const { lang } = useLanguage();
  const typeInfo = getMemberTypeInfo(member.member_type, lang);
  const specialtyLabel = getSpecialtyLabel(member.insurance_specialty, lang);
  const cityLabel = getCityLabel(member.city, lang);

  return (
    <Link
      to={`/members/${member.id}`}
      className="group bg-white rounded-2xl p-5 ring-1 ring-slate-200/85 hover:ring-teal-600/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
    >
      <div className="space-y-3.5">
        <div className="flex items-start gap-3.5">
          <MemberAvatar name={member.display_name} avatarUrl={member.avatar_url} size="md" />
          <div className="min-w-0 flex-1">
            <h3 className="font-display font-bold text-base text-navy-900 group-hover:text-teal-800 truncate transition-colors">
              {member.display_name}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge variant={typeInfo.badge}>{typeInfo.label}</Badge>
            </div>
          </div>
        </div>

        {(member.job_title || member.company) && (
          <p className="text-xs sm:text-sm font-medium text-slate-700 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" />
            <span className="truncate">
              {member.job_title}
              {member.job_title && member.company ? ' — ' : ''}
              {member.company}
            </span>
          </p>
        )}

        {member.bio && (
          <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {member.bio}
          </p>
        )}

        {Array.isArray(member.certifications) && member.certifications.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {member.certifications.slice(0, 3).map((cert) => (
              <span
                key={cert}
                className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-900 px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-amber-600/20"
              >
                <Award className="w-3 h-3 text-amber-600" />
                {cert}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span className="truncate font-medium text-teal-800">
          {specialtyLabel || (lang === 'ar' ? 'مجتمع التأمين المصري' : 'Community Member')}
        </span>
        {cityLabel && (
          <span className="inline-flex items-center gap-1 flex-shrink-0">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {cityLabel}
          </span>
        )}
      </div>
    </Link>
  );
}
