'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';

const ProfileDetails = dynamic(() => import('../components/ClientDynamicWrappers').then(m => m.ProfileDetails), { ssr: false });
const CallButton = dynamic(() => import('../components/ClientDynamicWrappers').then(m => m.CallButton), { ssr: false });
const WhatsAppButton = dynamic(() => import('../components/ClientDynamicWrappers').then(m => m.WhatsAppButton), { ssr: false });
const RegistrationPopup = dynamic(() => import('../components/ClientDynamicWrappers').then(m => m.RegistrationPopup), { ssr: false });

export default function CustomerOverlays() {
  const pathname = usePathname();
  const [isSuspendedView, setIsSuspendedView] = useState(true);

  useEffect(() => {
    const checkSuspended = () => {
      const hasSuspendedScreen = Boolean(document.getElementById('hosting-expired-screen'));
      setIsSuspendedView(hasSuspendedScreen || pathname === '/hosting-expired');
    };
    checkSuspended();
  }, [pathname]);

  if (isSuspendedView) {
    return null;
  }

  return (
    <>
      <ProfileDetails />
      <CallButton />
      <WhatsAppButton />
      <RegistrationPopup />
    </>
  );
}
