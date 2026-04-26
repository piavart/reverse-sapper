<template>
  <main class="container py-4 py-lg-5">
    <h1>Создать игру</h1>
    <BFormGroup label="Размер поля">
      <BInput type="number" v-model="size"></BInput>
    </BFormGroup>
    <BFormGroup label="Количество алмазов" class="mt-2">
      <BInput type="number" v-model="diamondsCount"></BInput>
    </BFormGroup>
    <BButton variant="success" class="mt-2" @click="createRoomHandler"
      >Создать</BButton
    >
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRooms } from '../composables/useRooms';
import { useRouter } from 'vue-router';

const size = ref(10);
const diamondsCount = ref(20);

const { createRoom } = useRooms();
const router = useRouter();

async function createRoomHandler() {
  const { roomId } = await createRoom(size.value, diamondsCount.value);
  router.push(`/room/${roomId}`);
}
</script>
