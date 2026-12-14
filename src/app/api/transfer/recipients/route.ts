import { getCurrentUser } from '@/lib/auth';
import { jsonError } from '@/lib/api';
import { listTransferRecipients } from '@/lib/dal';

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError('You must be signed in.', 401);
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') ?? '';
  const recipients = await listTransferRecipients(user.id, query);

  return Response.json({ recipients });
}
