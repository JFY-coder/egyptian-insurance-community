import {
  Briefcase,
  CalendarDays,
  GraduationCap,
  Home,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

export const ICON_MAP = {
  Home,
  MessageSquare,
  Users,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  CalendarDays,
  Sparkles,
};

export function NavIcon({ name, className = 'w-4 h-4' }) {
  const IconComponent = ICON_MAP[name] || MessageSquare;
  return <IconComponent className={className} />;
}
