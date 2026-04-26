import { inject } from 'vue';
import { socketService, socketServiceKey } from '../lib/socket';

export function useSocket() {
  return inject(socketServiceKey, socketService);
}
