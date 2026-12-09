import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getAllProfilesRaw } from '@/lib/profileStore';

async function isAdmin() {
  const session = await auth();
  return session?.user?.role === 'ADMIN';
}

export async function GET(req: NextRequest) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const gender = searchParams.get('gender') || '';
    const state = searchParams.get('state') || '';
    const verificationStatus = searchParams.get('verificationStatus') || '';
    const approvalStatus = searchParams.get('approvalStatus') || '';
    const hasPaid = searchParams.get('hasPaid') || '';

    let skip = parseInt(searchParams.get('skip') || '0');
    let take = parseInt(searchParams.get('take') || '50');
    if (skip < 0 || isNaN(skip)) skip = 0;
    if (take < 1 || take > 100) take = 50;

    let profiles: any[] = await getAllProfilesRaw();

    if (gender) profiles = profiles.filter((p: any) => p.gender === gender);
    if (state) profiles = profiles.filter((p: any) => p.state?.toLowerCase().includes(state.toLowerCase()));
    if (verificationStatus) profiles = profiles.filter((p: any) => p.verificationStatus === verificationStatus);
    if (approvalStatus) profiles = profiles.filter((p: any) => p.adminApprovalStatus === approvalStatus);
    if (hasPaid === 'true') profiles = profiles.filter((p: any) => p.hasPaid === true);
    if (hasPaid === 'false') profiles = profiles.filter((p: any) => !p.hasPaid);

    if (search) {
      profiles = profiles.filter((p: any) =>
        p.fullName?.toLowerCase().includes(search) ||
        p.city?.toLowerCase().includes(search) ||
        p.state?.toLowerCase().includes(search) ||
        p.phoneNumber?.toLowerCase().includes(search) ||
        p.occupation?.toLowerCase().includes(search) ||
        p.biradari?.toLowerCase().includes(search) ||
        p.maslak?.toLowerCase().includes(search)
      );
    }

    profiles.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = profiles.length;
    const paged = profiles.slice(skip, skip + take);

    return NextResponse.json({ profiles: paged, total, skip, take });
  } catch (error) {
    console.error('Admin profiles GET failed:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
