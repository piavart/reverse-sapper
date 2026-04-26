<template>
  <main class="container py-4 py-lg-5">
    <section class="">
      <p class="eyebrow">Room</p>
      <h1 class="display-6 fw-semibold mb-3">{{ roomId }}</h1>

      <BAlert
        v-if="roomError"
        class="mb-3"
        variant="danger"
        :model-value="true"
      >
        {{ roomError }}
      </BAlert>

      <div v-if="roomState" class="row g-3">
        <div class="col-md-4">
          <article class="status-card h-100">
            <span>Этап:</span>
            <strong>{{ stageName }}</strong>
          </article>
        </div>

        <div class="col-md-4">
          <article class="status-card h-100">
            <span>Сейчас ходит:</span>
            <strong>{{ roomState.actor ?? 'none' }}</strong>
          </article>
        </div>

        <div class="col-md-4">
          <article class="status-card h-100">
            <span>Версия состояния</span>
            <strong>{{ roomState.__v }}</strong>
          </article>
        </div>
      </div>

      <div v-if="roomState && roomState.stage !== 0">
        <h3>Счет</h3>
        <div class="mt-1" v-for="({ goals }, id) of roomState.actors">
          <span>{{ id }}:</span><strong>{{ goals }}</strong>
        </div>
      </div>

      <div v-if="roomState" class="mt-4">
        <table>
          <tr v-for="(row, y) in roomState.field" :key="`r:${y}`">
            <td
              v-for="(cell, x) in row"
              :key="`c:${x}:${y}`"
              class="cell"
              :class="{ opened: cell.state === 1 }"
              @click="openHandler(x, y)"
            >
              <span v-if="cell.value && cell.value === -1">💵</span>
              <span v-else-if="cell.value">{{ cell.value.toString() }}</span>
              <span v-else></span>
            </td>
          </tr>
        </table>
      </div>

      <BButton
        v-if="roomState && hasSlot && !roomState.actors[userId]"
        variant="success"
        @click="connectHamdler"
        class="mt-2"
        >Присоединиться</BButton
      >
    </section>
  </main>
</template>

<script setup lang="ts">
import type {
  RoomConnectPayload,
  RoomErrorPayload,
  RoomOpenCellPayload,
  RoomStatePayload,
} from '@reverse-sapper/shared';
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import { useSocketEvent } from '../composables/useSocketEvent';
import { useSocket } from '../composables/useSocket';

const route = useRoute();
const { emit } = useSocket();
const { userId } = useAuthStore();

const roomId = computed(() => String(route.params.id ?? 'unknown'));
const roomState = ref<RoomStatePayload | null>(null);
const roomError = ref<string | null>(null);

const hasSlot = computed(
  () => !!roomState.value && Object.keys(roomState.value.actors).length < 2,
);

const stageName = computed(() => {
  if (!roomState.value) return '';
  switch (roomState.value.stage) {
    case 0:
      return 'Подбор противника';
    case 1:
      return 'Бой';
    case 2:
      return 'Завершен';
  }
});

useSocketEvent('room:state', (payload: RoomStatePayload) => {
  if (payload.roomId !== roomId.value) {
    return;
  }

  roomError.value = null;
  roomState.value = payload;
});

useSocketEvent('room:error', (payload: RoomErrorPayload) => {
  if (payload.roomId !== roomId.value) {
    return;
  }

  roomError.value = payload.message;
});

onMounted(() => {
  roomState.value = null;
  roomError.value = null;
  emit('room:join', { roomId: roomId.value });
});

function connectHamdler() {
  const payload: RoomConnectPayload = {
    userId: userId.value,
    roomId: roomId.value,
    __v: roomState.value?.__v as number,
  };

  emit('room:connect', payload);
}

function openHandler(x: number, y: number): void {
  if (!roomState.value) {
    return;
  }

  roomError.value = null;

  const payload: RoomOpenCellPayload = {
    roomId: roomId.value,
    userId: userId.value,
    x,
    y,
    __v: roomState.value.__v,
  };

  emit('room:open-cell', payload);
}
</script>

<style>
.cell {
  height: 30px;
  width: 30px;
  background-color: aquamarine;
  border: 1px solid gray;
}
.cell.opened {
  background-color: aqua;
}
</style>
