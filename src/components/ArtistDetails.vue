<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import type {
  ArtistWithPerformances,
  FestivalDay,
  Stage,
} from "../utils/interfaces";
import { formatDate } from "../utils/format";

const props = defineProps<{
  artist: ArtistWithPerformances;
  days: FestivalDay[];
  stages: Stage[];
}>();
const emit = defineEmits<{ close: []; reserve: [] }>();
const dialog = ref<HTMLDialogElement | null>(null);
const imageFailed = ref(false);
const previousOverflow = document.body.style.overflow;
const trigger =
  document.activeElement instanceof HTMLElement ? document.activeElement : null;
const concerts = computed(() =>
  props.artist.performance
    .map((slot) => ({
      ...slot,
      day: props.days.find((day) => day.day_id === slot.day_id),
      stage: props.stages.find((stage) => stage.stage_id === slot.stage_id),
    }))
    .sort((a, b) =>
      `${a.day?.date ?? ""} ${a.start_time}`.localeCompare(
        `${b.day?.date ?? ""} ${b.start_time}`,
      ),
    ),
);

onMounted(() => {
  dialog.value?.showModal();
  document.body.style.overflow = "hidden";
});
onUnmounted(() => {
  dialog.value?.close();
  document.body.style.overflow = previousOverflow;
  trigger?.focus({ preventScroll: true });
});
function close() {
  dialog.value?.close();
}
function closeOnBackdrop(event: MouseEvent) {
  if (event.target !== dialog.value || !dialog.value) return;
  const rect = dialog.value.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    close();
}
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="artist-details"
      aria-labelledby="artist-details-title"
      @close="emit('close')"
      @click="closeOnBackdrop"
    >
      <button
        class="close-button"
        type="button"
        aria-label="Fermer la fiche artiste"
        autofocus
        @click="close"
      >
        ×
      </button>
      <img
        v-if="artist.image && !imageFailed"
        class="artist-details__image"
        :src="artist.image"
        :alt="`Photo de ${artist.name}`"
        @error="imageFailed = true"
      />
      <div class="artist-details__content">
        <p class="eyebrow">{{ artist.genre || "Artiste Eskatonfest" }}</p>
        <h2 id="artist-details-title">{{ artist.name }}</h2>
        <p class="artist-details__bio">
          {{
            artist.description ||
            "La biographie de cet artiste sera publiée prochainement."
          }}
        </p>
        <h3>Ses concerts au festival</h3>
        <ul v-if="concerts.length" class="concerts">
          <li v-for="concert in concerts" :key="concert.performance_id">
            <div>
              <strong>{{
                concert.day
                  ? formatDate(concert.day.date, true)
                  : "Date à confirmer"
              }}</strong><span v-if="concert.day?.label">{{
                concert.day.label
              }}</span>
            </div>
            <p>
              <time>{{ concert.start_time.slice(0, 5) }}</time> —
              <time>{{ concert.end_time.slice(0, 5) }}</time>
            </p>
            <p>{{ concert.stage?.name || "Scène à confirmer" }}</p>
          </li>
        </ul>
        <p v-else class="muted">Les horaires seront annoncés prochainement.</p>
        <button class="primary-button" type="button" @click="emit('reserve')">
          Acheter mon billet ↗
        </button>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.artist-details {
  width: min(720px, calc(100vw - 32px));
  max-height: calc(100dvh - 40px);
  padding: 0;
  border: 1px solid var(--gold-700);
  border-radius: 8px;
  background: var(--color-bg-page);
  color: var(--color-text-primary);
  overflow-y: auto;
}
.artist-details::backdrop {
  background: #000b;
  backdrop-filter: blur(5px);
}
.close-button {
  position: sticky;
  top: 12px;
  float: right;
  margin: 12px 12px -56px 0;
  z-index: 1;
  width: 44px;
  height: 44px;
  border: 1px solid var(--gold-600);
  border-radius: 50%;
  background: #0b1118ed;
  color: var(--neutral-a-100);
  font-size: 28px;
}
.artist-details__image {
  width: 100%;
  max-height: 330px;
  object-fit: cover;
  object-position: center top;
}
.artist-details__content {
  padding: 32px;
}
.artist-details h2 {
  overflow-wrap: anywhere;
}
.artist-details__bio {
  white-space: pre-line;
  color: var(--color-text-secondary);
  line-height: 1.8;
}
.artist-details h3 {
  margin-top: 32px;
  font-family: var(--font-heading);
}
.concerts {
  list-style: none;
  padding: 0;
  margin: 0 0 28px;
}
.concerts li {
  padding: 16px 0;
  border-top: 1px solid #cabf8344;
}
.concerts li > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.concerts span {
  color: var(--neutral-a-400);
  font-size: 12px;
}
.concerts p {
  margin: 5px 0 0;
  font-size: 14px;
}
.concerts time {
  color: var(--gold-300);
}
@media (max-width: 640px) {
  .artist-details__content {
    padding: 24px 20px;
  }
  .artist-details__image {
    max-height: 230px;
  }
}
</style>
