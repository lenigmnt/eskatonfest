<script setup lang="ts">
import { useProgramFilters } from "../composables/useProgramFilters";
import { useRouter } from "vue-router";
import ArtistCard from "../components/ArtistCard.vue";
import { storeToRefs } from "pinia";
import { useFestivalStore } from "../stores/festival";
import { formatDate } from "../utils/format";
const store = useFestivalStore();
const { festival, days, stages, artists, loading, error } = storeToRefs(store);
const router = useRouter();
function openArtist(id: number) {
  router.push({ name: "home", query: { artiste: id }, hash: "#programme" });
}
const {
  selectedDay,
  selectedStage,
  search,
  view,
  filteredArtists,
  schedule,
  resetFilters,
} = useProgramFilters(artists, days);
</script>
<template>
  <section
    id="programme"
    class="program-section"
    aria-labelledby="program-title"
  >
    <div class="section-shell">
      <header class="section-header">
        <div><h2 id="program-title">Programmation</h2></div>
      </header>
      <div v-if="loading" class="state-panel" role="status">
        Chargement de la programmation…
      </div>
      <div v-else-if="error" class="state-panel" role="alert">
        <p>{{ error }}</p>
        <button class="secondary-button" @click="store.load(true)">
          Réessayer
        </button>
      </div>
      <div v-else-if="!festival" class="state-panel">
        La prochaine édition sera annoncée ici. À très bientôt.
      </div>
      <template v-else>
        <div class="program-toolbar">
          <div
            class="program-filters"
            role="group"
            aria-label="Filtrer par jour"
          >
            <button
              class="filter-button"
              :aria-pressed="selectedDay === 'all'"
              @click="selectedDay = 'all'"
            >
              Tous les jours</button
            ><button
              v-for="day in days"
              :key="day.day_id"
              class="filter-button"
              :aria-pressed="selectedDay === day.day_id"
              @click="selectedDay = day.day_id"
            >
              {{ day.label || formatDate(day.date)
              }}<small>{{ day.label ? formatDate(day.date) : "" }}</small>
            </button>
          </div>
          <div class="view-toggle" role="group" aria-label="Mode d’affichage">
            <button
              :aria-pressed="view === 'artists'"
              @click="view = 'artists'"
            >
              Artistes</button
            ><button
              :aria-pressed="view === 'schedule'"
              @click="view = 'schedule'"
            >
              Horaires
            </button>
          </div>
        </div>
        <div class="program-search">
          <label
            ><span class="sr-only">Rechercher un artiste ou un genre</span
            ><input
              v-model="search"
              type="search"
              placeholder="Rechercher un artiste, un genre…" /></label
          ><label
            ><span class="sr-only">Filtrer par scène</span
            ><select v-model="selectedStage">
              <option value="all">Toutes les scènes</option>
              <option
                v-for="stage in stages"
                :key="stage.stage_id"
                :value="stage.stage_id"
              >
                {{ stage.name }}
              </option>
            </select></label
          >
          <p aria-live="polite">
            {{ filteredArtists.length }} artiste{{
              filteredArtists.length > 1 ? "s" : ""
            }}
          </p>
        </div>
        <div v-if="!filteredArtists.length" class="state-panel">
          <p>
            {{
              artists.length
                ? "Aucun concert ne correspond à ces critères."
                : "Les premiers artistes seront annoncés prochainement."
            }}
          </p>
          <button
            v-if="artists.length"
            class="secondary-button"
            @click="resetFilters"
          >
            Réinitialiser les filtres
          </button>
        </div>
        <div v-else-if="view === 'artists'" class="program-grid">
          <ArtistCard
            v-for="artist in filteredArtists"
            :key="artist.artist_id"
            :artist="artist"
            :days="days"
            :stages="stages"
            @select="openArtist"
          />
        </div>
        <div v-else class="schedule">
          <section
            v-for="day in schedule"
            :key="day.day_id"
            :aria-labelledby="`day-${day.day_id}`"
          >
            <h3 :id="`day-${day.day_id}`">
              {{ day.label || formatDate(day.date) }}
              <span>{{ formatDate(day.date, true) }}</span>
            </h3>
            <ul>
              <li v-for="slot in day.slots" :key="slot.performance_id">
                <time
                  >{{ slot.start_time.slice(0, 5)
                  }}<small>{{ slot.end_time.slice(0, 5) }}</small></time
                >
                <div>
                  <button
                    class="schedule-artist"
                    type="button"
                    aria-haspopup="dialog"
                    :aria-label="`Découvrir ${slot.artist.name}`"
                    @click="openArtist(slot.artist.artist_id)"
                  >
                    {{ slot.artist.name }}
                  </button>
                  <p>{{ slot.artist.genre }}</p>
                </div>
                <span class="stage-label">{{
                  stages.find((stage) => stage.stage_id === slot.stage_id)?.name
                }}</span>
              </li>
            </ul>
          </section>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.schedule-artist {
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  font-weight: 600;
  text-align: left;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.schedule-artist:hover {
  color: var(--gold-300);
}

.section-shell {
  max-width: 1200px;
  margin: auto;
  padding: 88px 40px;
}
.program-section {
  background: #571f28;
  border-block: 1px solid #cabf8324;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 32px;
  margin-bottom: 36px;
}
.section-header h2 {
  margin-bottom: 0;
  color: var(--gold-600);
}
.section-header > p {
  color: var(--neutral-a-400);
  font-size: 13px;
  margin-bottom: 4px;
}
.program-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  border-bottom: 1px solid #cabf8324;
  padding-bottom: 20px;
}
.program-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.filter-button {
  background: transparent;
  border: 1px solid #cabf8333;
  color: var(--neutral-a-300);
  padding: 8px 18px;
  font-size: 12px;
  border-radius: 2px;
}
.filter-button small {
  display: block;
  font-size: 9px;
  opacity: 0.75;
}
.filter-button[aria-pressed="true"] {
  background: var(--neutral-a-100);
  border-color: var(--neutral-a-100);
  color: var(--wine-950);
}
.view-toggle {
  display: flex;
  padding: 3px;
  border: 1px solid #cabf8333;
  border-radius: 3px;
}
.view-toggle button {
  color: var(--neutral-a-300);
  background: transparent;
  border: 0;
  padding: 7px 12px;
  font-size: 11px;
}
.view-toggle button[aria-pressed="true"] {
  background: #cabf8324;
  color: var(--gold-200);
}
.program-search {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 22px 0 26px;
}
.program-search label:first-child {
  flex: 1;
  max-width: 340px;
}
.program-search input,
.program-search select {
  font-size: 12px;
}
.program-search p {
  margin: 0 0 0 auto;
  font-size: 11px;
  color: var(--neutral-a-400);
  white-space: nowrap;
}
.program-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 36px 32px;
}
.state-panel {
  padding: 40px 20px;
  text-align: center;
  color: var(--neutral-a-300);
  border: 1px dashed #cabf8344;
  border-radius: 4px;
}
.state-panel p {
  margin-bottom: 20px;
}
.schedule h3 {
  color: var(--gold-300);
  font-family: var(--font-heading);
  margin: 32px 0 16px;
}
.schedule h3 span {
  display: inline-block;
  color: var(--neutral-a-400);
  font: 12px var(--font-body);
  margin-left: 12px;
}
.schedule ul {
  list-style: none;
  padding: 0;
}
.schedule li {
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 20px 0;
  border-top: 1px solid #cabf8324;
}
.schedule time {
  color: var(--gold-300);
  font-size: 18px;
  min-width: 55px;
}
.schedule time small {
  display: block;
  color: var(--neutral-a-400);
  font-size: 11px;
}
.schedule li p {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--neutral-a-400);
}
.stage-label {
  margin-left: auto;
  border: 1px solid #cabf8344;
  padding: 4px 10px;
  font-size: 10px;
  color: var(--gold-300);
}
@media (max-width: 900px) {
  .section-shell {
    padding: 64px 28px;
  }
  .program-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .section-shell {
    padding: 48px 20px;
  }
  .section-header {
    display: block;
  }
  .section-header > p {
    margin-top: 14px;
  }
  .program-toolbar {
    gap: 14px;
  }
  .filter-button {
    padding: 8px 12px;
  }
  .program-search {
    flex-wrap: wrap;
    gap: 10px;
  }
  .program-search label:first-child {
    flex-basis: 100%;
    max-width: none;
  }
  .program-search label:nth-child(2) {
    flex: 1;
  }
  .program-grid {
    grid-template-columns: 1fr;
    padding: 0 8px;
    gap: 32px;
  }
  .schedule li {
    gap: 14px;
    flex-wrap: wrap;
  }
  .stage-label {
    margin-left: 69px;
  }
  .schedule h3 span {
    display: block;
    margin: 7px 0;
  }
}
</style>
