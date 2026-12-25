import { io } from 'socket.io-client';
import type { QueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { isDemoMode } from '@/lib/app-mode';
import { useSession } from '@/stores/session';

const listingUpdate = z.object({ listingId: z.uuid() });

/** Call after acquiring a real session. The caller owns the returned connection's cleanup. */
export function connectRealtime(queryClient: QueryClient) {
  const { accessToken } = useSession.getState();
  if (isDemoMode || !accessToken) return undefined;

  const url = z
    .url({ protocol: /^https?$/ })
    .parse(process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:4000');
  const socket = io(url, { auth: { accessToken } });
  const stopWatching = useSession.subscribe((state) => {
    if (state.accessToken !== accessToken) disconnect();
  });

  function disconnect() {
    stopWatching();
    socket.disconnect();
  }

  socket.on('auth:expired', () => useSession.getState().setAccessToken(null));
  socket.on('connect', () => {
    void queryClient.invalidateQueries({ queryKey: ['listings'] });
  });
  socket.on('listing:updated', (payload: unknown) => {
    const result = listingUpdate.safeParse(payload);
    if (!result.success) return;
    void queryClient.invalidateQueries({ queryKey: ['listings'] });
    void queryClient.invalidateQueries({ queryKey: ['listing', result.data.listingId] });
  });

  return disconnect;
}
