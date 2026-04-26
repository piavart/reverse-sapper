import { useAuthStore } from '../stores/authStore';
import { useApi } from './useApi';

export function useRooms() {
  const api = useApi();
  const { userId } = useAuthStore();

  return {
    createRoom: (size: number, diamondsCount: number) => {
      return api.post<{ roomId: string }>('/rooms/create', {
        size,
        diamondsCount,
        userId: userId.value,
      });
    },
  };
}
