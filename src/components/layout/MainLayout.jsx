import { Outlet } from 'react-router-dom';
import { Navbar } from '../navigation/Navbar';
import { Footer } from './Footer';
import { SupabaseConfigBanner } from '../shared/SupabaseConfigBanner';
import { OfficialAnnouncementStrip } from '../shared/OfficialAnnouncementStrip';
import { EmailVerificationBanner } from '../../features/authentication/EmailVerificationBanner';

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <SupabaseConfigBanner />
      <OfficialAnnouncementStrip />
      <EmailVerificationBanner />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
