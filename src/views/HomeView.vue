<script setup lang="ts">
import ProgramSection from "../components/ProgramSection.vue";
import InfoSection from "../components/InfoSection.vue";
import ArtistOverlay from "../components/ArtistOverlay.vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { useFestivalStore } from "../stores/festival";
import { formatDate } from "../utils/format";
const route = useRoute();
const { festival, days, stages, artists, error } =
  storeToRefs(useFestivalStore());
</script>
<template>
  <header id="accueil" class="hero">
    <p class="eyebrow hero__eyebrow">Gothic · Dark · Symphonic</p>
    <h1 class="sr-only">
      {{ festival?.name || "Eskatonfest" }} — Festival de musiques sombres
    </h1>
    <img
      class="hero__logo"
      src="/images/logo-eskatonfest.webp"
      alt="Eskatonfest"
      fetchpriority="high"
    />
    <div class="hero__event-info">
      <p class="hero__date">
        {{
          festival
            ? `${formatDate(festival.start_date)} — ${formatDate(festival.end_date, true)}`
            : "Entrez dans la nuit"
        }}
      </p>
      <p class="hero__location">
        {{ festival?.location || "Une expérience gothique et symphonique" }}
      </p>
      <div class="hero__divider" aria-hidden="true">
        <span></span>✦<span></span>
      </div>
      <p v-if="festival && !error" class="hero__details">
        {{ days.length }} jours <span>·</span> {{ artists.length }} artistes
        <span>·</span> {{ stages.length }} scènes
      </p>
    </div>
    <div class="hero__actions">
      <RouterLink class="primary-button" to="/billetterie"
        >Réserver mon billet </RouterLink>
    </div>
  </header>
  <section
    id="festival"
    class="festival-poster"
    aria-label="L’affiche du festival"
  >
    <img
      src="/images/poster-eskatonfest.webp"
      alt="Affiche Eskatonfest. Retrouvez les artistes et horaires actualisés dans la programmation ci-dessous."
      loading="lazy"
    />
  </section>
  <ProgramSection />
  <InfoSection />
  <ArtistOverlay v-if="route.query.artiste" />
</template>

<style scoped>
.hero {
  padding: 48px 24px 44px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: #091217;
}
.hero__eyebrow,
.hero__caption {
  display: none;
}
.hero__logo {
  width: min(1400px, 88vw);
  height: auto;
  margin: 0 auto 32px;
}
.hero__event-info p {
  margin: 0;
}
.hero__date {
  color: var(--gold-600);
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: clamp(20px, 2.3vw, 32px);
  text-transform: uppercase;
}
.hero__location {
  margin-top: 8px !important;
  color: var(--neutral-a-300);
  font-weight: 600;
  font-size: 16px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
.hero__divider {
  color: var(--gold-600);
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: center;
  margin: 20px auto;
  width: min(460px, 80vw);
}
.hero__divider span {
  height: 1px;
  background: var(--gold-700);
  flex: 1;
}
.hero__details {
  color: var(--neutral-a-300);
  font-weight: 600;
  font-size: 15px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.hero__details span {
  margin: 0 10px;
}
.hero__actions {
  display: flex;
  align-items: center;
  gap: 28px;
  margin-top: 34px;
}
.festival-poster {
  padding: 72px 24px;
  background: url("/images/background-eskatonfest.webp") center / cover;
  text-align: center;
}
.festival-poster img {
  display: block;
  width: min(640px, 100%);
  margin: auto;
  height: auto;
  border: 1px solid var(--gold-600);
}
@media (max-width: 640px) {
  .hero {
    padding: 36px 16px;
  }
  .hero__logo {
    width: 100%;
  }
  .hero__location {
    font-size: 12px;
  }
  .hero__details {
    font-size: 11px;
  }
  .hero__actions {
    flex-direction: column;
    gap: 20px;
  }
  .festival-poster {
    padding: 32px 20px;
  }
}
</style>
