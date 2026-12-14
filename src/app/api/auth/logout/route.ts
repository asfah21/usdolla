import { destroySession } from '@/lib/auth';

export async function POST() {
  await destroySession();

  // Relative Location keeps the public host/protocol from the browser.
  // Behind Nginx Proxy Manager request.url is the internal container URL
  // (http://0.0.0.0:3000), so an absolute redirect would leak it.
  return new Response(null, {
    status: 303,
    headers: {
      Location: '/login',
      'Cache-Control': 'no-store',
    },
  });
}
