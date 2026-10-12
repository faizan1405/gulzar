import type { Metadata } from 'next';
import HostingExpiredPage from '@/components/HostingExpiredPage';
import { getHostingRenewalUrl } from '@/lib/maintenance';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Hosting Expired — Renew Now',
  description:
    'This website is currently unavailable because its hosting subscription has expired. Please renew your hosting plan to restore access.',
  openGraph: {
    title: 'Hosting Expired — Renew Now',
    description:
      'This website is currently unavailable because its hosting subscription has expired. Please renew your hosting plan to restore access.',
    images: [],
  },
  twitter: {
    card: 'summary',
    title: 'Hosting Expired — Renew Now',
    description:
      'This website is currently unavailable because its hosting subscription has expired. Please renew your hosting plan to restore access.',
    images: [],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function HostingExpiredRoute() {
  const renewalUrl = getHostingRenewalUrl();
  return <HostingExpiredPage renewalUrl={renewalUrl} />;
}
