<script setup lang="ts">
import { computed } from "vue";
import type { TicketOffer } from "../utils/interfaces";

const props = defineProps<{ offer: TicketOffer }>();
const capacity = computed(() => props.offer.total_capacity);
const hasCapacity = computed(
  () =>
    Number.isInteger(capacity.value) &&
    capacity.value! > 0 &&
    props.offer.stock >= 0 &&
    props.offer.stock <= capacity.value!,
);
const reserved = computed(() =>
  hasCapacity.value ? capacity.value! - props.offer.stock : 0,
);
const percentage = computed(() =>
  hasCapacity.value ? Math.round((reserved.value / capacity.value!) * 100) : 0,
);
const nearlyFull = computed(
  () =>
    hasCapacity.value &&
    props.offer.stock > 0 &&
    props.offer.stock / capacity.value! <= 0.1,
);
</script>

<template>
  <div
    class="availability-gauge"
    :class="{
      'availability-gauge--low': nearlyFull,
      'availability-gauge--full': offer.stock === 0,
    }"
  >
    <div
      class="availability-gauge__labels"
      aria-live="polite"
      aria-atomic="true"
    >
      <span v-if="hasCapacity"
        >{{ reserved }} / {{ capacity }} places réservées</span
      >
      <strong>{{
        offer.stock === 0
          ? "Complet"
          : `${offer.stock} place${offer.stock > 1 ? "s" : ""} disponible${offer.stock > 1 ? "s" : ""}`
      }}</strong>
    </div>
    <progress
      v-if="hasCapacity"
      :value="reserved"
      :max="capacity!"
      :aria-label="`Places réservées pour ${offer.name}`"
      :aria-valuetext="`${reserved} places réservées sur ${capacity}, ${offer.stock} disponibles`"
    >
      {{ percentage }} %
    </progress>
    <p v-if="nearlyFull">
      Dernières places : il reste au maximum 10 % des billets de cette offre.
    </p>
  </div>
</template>

<style scoped>
.availability-gauge {
  margin: 18px 0;
}
.availability-gauge__labels {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 5px 12px;
  font-size: 11px;
  color: var(--neutral-a-300);
}
.availability-gauge__labels strong {
  color: var(--gold-300);
}
progress {
  display: block;
  width: 100%;
  height: 9px;
  margin-top: 10px;
  border: 0;
  border-radius: 20px;
  overflow: hidden;
  background: #cabf8324;
  accent-color: var(--gold-500);
}
progress::-webkit-progress-bar {
  background: #cabf8324;
  border-radius: 20px;
}
progress::-webkit-progress-value {
  background: var(--gold-500);
  border-radius: 20px;
}
progress::-moz-progress-bar {
  background: var(--gold-500);
  border-radius: 20px;
}
.availability-gauge--low strong,
.availability-gauge--low p {
  color: #edbd87;
}
.availability-gauge--full strong {
  color: var(--neutral-a-300);
}
.availability-gauge p {
  margin: 8px 0 0;
  font-size: 11px;
}
</style>
