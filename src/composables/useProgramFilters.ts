import { computed, ref, type Ref } from "vue";
import type { ArtistWithPerformances, FestivalDay } from "../utils/interfaces";

// Les filtres restent locaux à la programmation ; les données viennent du store.
export function useProgramFilters(
  artists: Ref<ArtistWithPerformances[]>,
  days: Ref<FestivalDay[]>,
) {
  const selectedDay = ref<number | "all">("all");
  const selectedStage = ref<number | "all">("all");
  const search = ref("");
  const view = ref<"artists" | "schedule">("artists");
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("fr");
  const filteredArtists = computed(() =>
    artists.value
      .map((artist) => ({
        ...artist,
        performance: artist.performance.filter(
          (slot) =>
            (selectedDay.value === "all" ||
              slot.day_id === selectedDay.value) &&
            (selectedStage.value === "all" ||
              slot.stage_id === selectedStage.value),
        ),
      }))
      .filter(
        (artist) =>
          artist.performance.length &&
          normalize(`${artist.name} ${artist.genre ?? ""}`).includes(
            normalize(search.value.trim()),
          ),
      ),
  );
  const schedule = computed(() =>
    days.value
      .map((day) => ({
        ...day,
        slots: filteredArtists.value
          .flatMap((artist) =>
            artist.performance
              .filter((slot) => slot.day_id === day.day_id)
              .map((slot) => ({ ...slot, artist })),
          )
          .sort((a, b) => a.start_time.localeCompare(b.start_time)),
      }))
      .filter((day) => day.slots.length),
  );
  function resetFilters() {
    selectedDay.value = "all";
    selectedStage.value = "all";
    search.value = "";
  }

  return {
    selectedDay,
    selectedStage,
    search,
    view,
    filteredArtists,
    schedule,
    resetFilters,
  };
}
