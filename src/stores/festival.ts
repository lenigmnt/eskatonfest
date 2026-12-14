import { ref } from "vue";
import { defineStore } from "pinia";
import { supabase } from "../utils/supabase";
import type {
  ArtistWithPerformances,
  Festival,
  FestivalDay,
  Stage,
  TicketOffer,
} from "../utils/interfaces";

export const useFestivalStore = defineStore("festival", () => {
  const festival = ref<Festival | null>(null);
  const days = ref<FestivalDay[]>([]);
  const stages = ref<Stage[]>([]);
  const artists = ref<ArtistWithPerformances[]>([]);
  const offers = ref<TicketOffer[]>([]);
  const loading = ref(true);
  const loaded = ref(false);
  let pending: Promise<void> | null = null;
  const error = ref("");
  const ticketError = ref("");
  const ticketLoadErrorMessage =
    "Les offres ne sont pas accessibles pour le moment. Réessayez dans quelques instants.";

  function load(force = false): Promise<void> {
    if (pending) return pending;
    if (loaded.value && !force) {
      // Les données principales sont chargées : réessayer uniquement les billets en cas d'échec.
      if (!ticketError.value) return Promise.resolve();
      pending = refreshOffers()
        .then(() => {})
        .finally(() => {
          pending = null;
        });
      return pending;
    }
    pending = fetchFestival().finally(() => {
      pending = null;
    });
    return pending;
  }

  async function fetchFestival() {
    loading.value = true;
    error.value = "";
    ticketError.value = "";
    try {
      if (!supabase) throw new Error("configuration");
      const result = await supabase
        .from("festival")
        .select("festival_id,name,location,start_date,end_date,description")
        .order("start_date");
      if (result.error) throw result.error;
      const festivals = result.data as Festival[];
      const configuredId = import.meta.env.VITE_FESTIVAL_ID;
      const today = new Date().toLocaleDateString("sv-SE");
      festival.value = configuredId
        ? (festivals.find(
            (item) => item.festival_id === Number(configuredId),
          ) ?? null)
        : (festivals.find((item) => item.end_date >= today) ??
          festivals.at(-1) ??
          null);
      if (!festival.value) {
        days.value = [];
        stages.value = [];
        artists.value = [];
        offers.value = [];
        return;
      }
      const id = festival.value.festival_id;
      const [dayResult, stageResult, artistResult, offerResult] =
        await Promise.all([
          supabase
            .from("day")
            .select("day_id,date,label,festival_id")
            .eq("festival_id", id)
            .order("date"),
          supabase
            .from("stage")
            .select("stage_id,name,festival_id")
            .eq("festival_id", id)
            .order("name"),
          supabase
            .from("artist")
            .select(
              "artist_id,name,image,description,genre,performance(performance_id,start_time,end_time,artist_id,day_id,stage_id)",
            )
            .order("name"),
          supabase
            .from("ticket_offer")
            .select(
              "ticket_offer_id,name,price,stock,total_capacity,sales_start,sales_end,festival_id,ticket_offer_day(day_id)",
            )
            .eq("festival_id", id)
            .order("price"),
        ]);
      for (const response of [dayResult, stageResult, artistResult]) {
        if (response.error) throw response.error;
      }
      days.value = (dayResult.data ?? []) as FestivalDay[];
      stages.value = (stageResult.data ?? []) as Stage[];
      const dayIds = new Set(days.value.map((day) => day.day_id));
      artists.value = ((artistResult.data ?? []) as ArtistWithPerformances[])
        .map((artist) => ({
          ...artist,
          performance: (artist.performance ?? []).filter((performance) =>
            dayIds.has(performance.day_id),
          ),
        }))
        .filter((artist) => artist.performance.length > 0);
      if (offerResult.error) {
        offers.value = [];
        ticketError.value = ticketLoadErrorMessage;
      } else {
        offers.value = (offerResult.data ?? []).map((offer) => ({
          ...offer,
          price: Number(offer.price),
        })) as TicketOffer[];
      }
    } catch (cause) {
      if (supabase) console.error("Chargement du festival impossible", cause);
      error.value = !supabase
        ? "La programmation sera bientôt disponible. Revenez découvrir les artistes et les billets du festival."
        : "Impossible de charger le festival. Vérifiez votre connexion et réessayez.";
    } finally {
      loaded.value = !error.value;
      loading.value = false;
    }
  }

  async function refreshOffers(): Promise<boolean> {
    if (!supabase || !festival.value) return false;
    try {
      const { data, error: refreshError } = await supabase
        .from("ticket_offer")
        .select(
          "ticket_offer_id,name,price,stock,total_capacity,sales_start,sales_end,festival_id,ticket_offer_day(day_id)",
        )
        .eq("festival_id", festival.value.festival_id)
        .order("price");
      if (refreshError || !data) {
        ticketError.value = ticketLoadErrorMessage;
        return false;
      }
      offers.value = data.map((offer) => ({
        ...offer,
        price: Number(offer.price),
      })) as TicketOffer[];
      ticketError.value = "";
      return true;
    } catch {
      ticketError.value = ticketLoadErrorMessage;
      return false;
    }
  }

  return {
    festival,
    days,
    stages,
    artists,
    offers,
    loading,
    error,
    ticketError,
    loaded,
    load,
    refreshOffers,
  };
});
