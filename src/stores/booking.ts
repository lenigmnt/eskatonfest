import { computed, reactive, ref, watch } from "vue";
import { defineStore } from "pinia";
import { useFestivalStore } from "./festival";
import { supabase } from "../utils/supabase";
import type { TicketOffer } from "../utils/interfaces";
import { offerAvailability } from "../utils/format";

export const useBookingStore = defineStore("booking", () => {
  const festival = useFestivalStore();
  const quantities = reactive<Record<number, number>>({});
  const contact = reactive({
    firstName: "",
    lastName: "",
    email: "",
    consent: false,
  });
  const busy = ref(false);
  const error = ref("");
  const stockWarning = ref("");
  const confirmation = ref<{ order_id: number; total_amount: number } | null>(
    null,
  );
  const requestId = ref(crypto.randomUUID());
  const now = ref(Date.now());
  function updateNow() {
    now.value = Date.now();
  }
  const lines = computed(() =>
    festival.offers
      .filter((offer) => quantities[offer.ticket_offer_id] > 0)
      .map((offer) => ({
        offer,
        quantity: quantities[offer.ticket_offer_id] ?? 0,
      })),
  );
  const total = computed(() =>
    lines.value.reduce(
      (sum, line) => sum + line.offer.price * line.quantity,
      0,
    ),
  );
  const count = computed(() =>
    lines.value.reduce((sum, line) => sum + line.quantity, 0),
  );
  const valid = computed(
    () =>
      count.value > 0 &&
      count.value <= 10 &&
      lines.value.every(
        (line) =>
          offerAvailability(line.offer, now.value) === "Disponible" &&
          line.quantity <= line.offer.stock,
      ),
  );
  watch(
    () => festival.festival?.festival_id,
    () => {
      for (const key in quantities) delete quantities[key];
      confirmation.value = null;
    },
  );
  watch([quantities, contact], () => {
    requestId.value = crypto.randomUUID();
    error.value = "";
  });

  function change(offer: TicketOffer, delta: number) {
    confirmation.value = null;
    quantities[offer.ticket_offer_id] = Math.max(
      0,
      Math.min(
        10,
        offer.stock,
        (quantities[offer.ticket_offer_id] ?? 0) + delta,
      ),
    );
  }
  async function reserve() {
    updateNow();
    if (!valid.value || busy.value || !contact.consent || !festival.festival)
      return false;
    busy.value = true;
    error.value = "";
    stockWarning.value = "";
    try {
      if (!supabase)
        throw new Error("La réservation est momentanément indisponible.");
      const { data, error: resultError } = await supabase.rpc(
        "reserve_festival_tickets",
        {
          p_request_id: requestId.value,
          p_festival_id: festival.festival?.festival_id,
          p_first_name: contact.firstName.trim(),
          p_last_name: contact.lastName.trim(),
          p_email: contact.email.trim().toLowerCase(),
          p_items: lines.value.map((line) => ({
            ticket_offer_id: line.offer.ticket_offer_id,
            quantity: line.quantity,
          })),
        },
      );
      if (resultError) {
        if (resultError.message.includes("OFFER_UNAVAILABLE"))
          throw new Error(
            "Une offre a changé ou ne dispose plus du stock demandé. Actualisez les offres avant de réessayer.",
          );
        throw new Error(
          "La réservation n’a pas pu être confirmée. Réessayez dans quelques instants ou contactez le festival.",
        );
      }
      if (
        !data ||
        typeof data.order_id !== "number" ||
        !Number.isFinite(Number(data.total_amount))
      )
        throw new Error(
          "La confirmation n’a pas pu être vérifiée. Contactez le festival avant de réessayer.",
        );
      for (const key in quantities) delete quantities[key];
      confirmation.value = {
        order_id: data.order_id,
        total_amount: Number(data.total_amount),
      };
      if (!(await festival.refreshOffers())) {
        stockWarning.value =
          "Votre réservation est enregistrée, mais le stock affiché n’a pas pu être actualisé. Rechargez la page pour voir les disponibilités à jour.";
      }
      return true;
    } catch (cause) {
      error.value =
        cause instanceof Error
          ? cause.message
          : "La réservation a échoué. Veuillez réessayer.";
      return false;
    } finally {
      busy.value = false;
    }
  }

  return {
    quantities,
    contact,
    busy,
    error,
    stockWarning,
    confirmation,
    requestId,
    now,
    lines,
    total,
    count,
    valid,
    change,
    reserve,
    updateNow,
  };
});
