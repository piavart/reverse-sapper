import { readonly, ref } from 'vue';

const USER_ID_STORAGE_KEY = 'reverse-sapper:userId';

const userId = ref('');
let isInitialized = false;

function createUserId(): string {
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function readOrCreateUserId(): string {
  const storedUserId = window.localStorage.getItem(USER_ID_STORAGE_KEY);

  if (storedUserId) {
    return storedUserId;
  }

  const nextUserId = createUserId();
  window.localStorage.setItem(USER_ID_STORAGE_KEY, nextUserId);

  return nextUserId;
}

export function initAuthStore(): void {
  if (isInitialized || typeof window === 'undefined') {
    return;
  }

  userId.value = readOrCreateUserId();
  isInitialized = true;
}

export function useAuthStore() {
  return {
    userId: readonly(userId),
  };
}
