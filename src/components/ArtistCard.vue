<script setup lang="ts">
import { ref } from "vue";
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
const emit = defineEmits<{ select: [artistId: number] }>();
const imageFailed = ref(false);
function dayLabel(dayId: number) {
  const day = props.days.find((item) => item.day_id === dayId);
  return day ? day.label || formatDate(day.date) : "Date à préciser";
}
</script>

<template>
  <article class="artist-card">
    <img
      class="artist-card__ornament"
      src="/images/ornament-card-top.webp"
      alt=""
      aria-hidden="true"
      loading="lazy"
    />
    <div class="artist-card__image">
      <img
        v-if="artist.image && !imageFailed"
        :src="artist.image"
        :alt="`Photo de ${artist.name}`"
        loading="lazy"
        @error="imageFailed = true"
      />
      <span v-else class="artist-card__placeholder" aria-hidden="true">✦</span>
    </div>
    <div class="artist-card__content">
      <h3>
        <button
          class="artist-card__open"
          type="button"
          :aria-label="`Découvrir ${artist.name}`"
          aria-haspopup="dialog"
          @click="emit('select', artist.artist_id)"
        >
          {{ artist.name }}
        </button>
      </h3>
      <p v-if="artist.genre" class="artist-card__genre">{{ artist.genre }}</p>
      <p v-if="artist.description" class="artist-card__description">
        {{ artist.description }}
      </p>
      <ul class="artist-card__slots" aria-label="Concerts">
        <li v-for="slot in artist.performance" :key="slot.performance_id">
          <span>{{ dayLabel(slot.day_id) }}</span>
          <strong
            >{{ slot.start_time.slice(0, 5) }} —
            {{ slot.end_time.slice(0, 5) }}</strong
          >
          <small>{{
            stages.find((stage) => stage.stage_id === slot.stage_id)?.name ||
            "Scène à préciser"
          }}</small>
        </li>
      </ul>
      <span class="artist-card__more" aria-hidden="true"
        >Découvrir l’artiste ↗</span
      >
    </div>
  </article>
</template>

<style scoped>
.artist-card__open {
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}
.artist-card__open::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 6px;
}
.artist-card:focus-within {
  outline: 2px solid var(--gold-400);
  outline-offset: 5px;
}
.artist-card:hover {
  border-color: var(--gold-300);
}
.artist-card__open:hover {
  color: var(--gold-300);
}
.artist-card__description {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}
.artist-card__more {
  display: block;
  margin-top: 18px;
  font-size: 12px;
  color: var(--gold-300);
}

.artist-card {
  position: relative;
  margin-top: 42px;
  background: #351519;
  border: 1px solid #b5a34a66;
  border-radius: 6px;
  min-width: 0;
}
.artist-card__ornament {
  position: absolute;
  top: -42px;
  left: 50%;
  transform: translateX(-50%);
  width: 112%;
  max-width: none;
  z-index: 2;
  pointer-events: none;
}
.artist-card__image {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #1e2630;
  border-radius: 6px 6px 0 0;
  display: grid;
  place-items: center;
}
.artist-card__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
}
.artist-card__placeholder {
  color: var(--gold-600);
  font-size: 48px;
}
.artist-card__content {
  padding: 22px;
}
.artist-card__genre {
  font-size: 14px;
  font-weight: 600;
  color: var(--gold-600);
  margin-bottom: 8px;
}
.artist-card h3 {
  font-family: var(--font-body);
  margin: 0 0 14px;
  font-size: 20px;
  overflow-wrap: anywhere;
}
.artist-card__description {
  font-size: 12px;
  line-height: 1.8;
  color: var(--neutral-a-300);
}
.artist-card__slots {
  list-style: none;
  padding: 14px 0 0;
  margin: 18px 0 0;
  border-top: 1px solid #cabf8324;
}
.artist-card__slots li {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 8px;
  font-size: 10px;
  padding-top: 6px;
}
.artist-card__slots strong {
  color: var(--gold-300);
  font-weight: 400;
}
.artist-card__slots small {
  flex-basis: 100%;
  color: var(--neutral-a-400);
}
@media (max-width: 640px) {
  .artist-card {
    margin-top: 46px;
  }
  .artist-card__ornament {
    top: -46px;
    width: 110%;
  }
}
</style>
