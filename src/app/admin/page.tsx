import { dbReady } from '@/lib/db';
import { adminReady, isAdmin } from '@/lib/server';
import Admin from './admin';
export const dynamic = 'force-dynamic';
export default async function Page() { return <Admin signed={await isAdmin()} ready={adminReady() && dbReady()} mail={!!(process.env.ADMIN_EMAIL && process.env.RESEND_API_KEY && process.env.MAIL_FROM)} />; }
