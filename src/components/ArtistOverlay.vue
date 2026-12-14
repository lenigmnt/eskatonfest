<script setup lang="ts">
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";
import { useFestivalStore } from "../stores/festival";
import ArtistDetails from "../components/ArtistDetails.vue";

const route = useRoute();
const router = useRouter();
const { artists, days, stages, loading, error } =
  storeToRefs(useFestivalStore());
const artist = computed(() =>
  artists.value.find((item) => item.artist_id === Number(route.query.artiste)),
);
function close() {
  router.replace({ name: "home", hash: "#programme" });
}
</script>

<template>
  <ArtistDetails
    v-if="artist"
    :key="artist.artist_id"
    :artist="artist"
    :days="days"
    :stages="stages"
    @close="close"
    @reserve="router.push({ name: 'tickets' })"
  />
  <section v-else-if="!loading && !error" class="missing-artist" role="status">
    <h2>Artiste introuvable</h2>
    <p>Cet artiste ne fait pas partie de la programmation de cette édition.</p>
    <RouterLink
      class="secondary-button"
      :to="{ name: 'home', hash: '#programme' }"
      >Revenir au programme</RouterLink
    >
  </section>
</template>

<style scoped>
.missing-artist {
  padding: 40px 24px;
  text-align: center;
}
</style>
