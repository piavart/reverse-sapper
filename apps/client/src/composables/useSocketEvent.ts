import type { ServerToClientEvents } from '@reverse-sapper/shared';
import { onMounted, onUnmounted } from 'vue';
import { useSocket } from './useSocket';

export function useSocketEvent<Event extends keyof ServerToClientEvents>(
  event: Event,
  listener: ServerToClientEvents[Event],
): void {
  const { on } = useSocket();
  let stopListening: (() => void) | undefined;

  onMounted(() => {
    stopListening = on(event, listener);
  });

  onUnmounted(() => {
    stopListening?.();
  });
}
