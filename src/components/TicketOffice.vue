<script setup lang="ts">
import TicketAvailability from "./TicketAvailability.vue";
import { nextTick, ref } from "vue";
import { useInterval } from "../composables/useInterval";
import { storeToRefs } from "pinia";
import { useFestivalStore } from "../stores/festival";
import { useBookingStore } from "../stores/booking";
import { formatDate, formatPrice, offerAvailability } from "../utils/format";

const { offers, days } = storeToRefs(useFestivalStore());
const booking = useBookingStore();
const {
  quantities,
  contact,
  busy,
  error,
  stockWarning,
  confirmation,
  now,
  lines,
  total,
  count,
  valid,
} = storeToRefs(booking);
const { change } = booking;
const confirmationPanel = ref<HTMLElement | null>(null);
const demoMode = import.meta.env.VITE_DEMO_MODE === "true";
useInterval(booking.updateNow, 30000);
async function reserve() {
  if (await booking.reserve()) {
    await nextTick();
    confirmationPanel.value?.focus();
  }
}
</script>

<template>
  <div
    v-if="confirmation"
    ref="confirmationPanel"
    class="reservation-success"
    role="status"
    tabindex="-1"
  >
    <span class="eyebrow">Votre rendez-vous est réservé</span>
    <h3>À bientôt dans les Ténèbres</h3>
    <p>
      Réservation n° {{ confirmation.order_id }} ·
      {{ formatPrice(confirmation.total_amount) }}
    </p>
    <p v-if="stockWarning">{{ stockWarning }}</p>
    <p>
      Aucun paiement n’a été effectué. Aucun e-mail automatique n’est envoyé.
    </p>
  </div>
  <div class="ticket-layout">
    <div class="ticket-offers">
      <article
        v-for="offer in offers"
        :key="offer.ticket_offer_id"
        class="ticket-card"
      >
        <div class="ticket-card__top">
          <span class="eyebrow">{{
            offer.ticket_offer_day.length > 1
              ? "Pass festival"
              : "Billet journée"
          }}</span
          ><span class="availability">{{ offerAvailability(offer, now) }}</span>
        </div>
        <h3>{{ offer.name }}</h3>
        <p class="ticket-price">
          {{ formatPrice(offer.price) }} <small>/ personne</small>
        </p>
        <p class="ticket-days">
          {{
            offer.ticket_offer_day
              .map((link) => days.find((day) => day.day_id === link.day_id))
              .filter(Boolean)
              .map((day) => formatDate(day!.date))
              .join(" · ") || "Dates à préciser"
          }}
        </p>
        <TicketAvailability :offer="offer" />
        <p
          v-if="
            offerAvailability(offer, now) === 'Bientôt disponible' &&
            offer.sales_start
          "
          class="booking-note"
        >
          Ouverture des réservations :
          {{ new Date(offer.sales_start).toLocaleString("fr-FR") }}.
        </p>
        <div class="ticket-card__bottom">
          <small>Choisir la quantité</small>
          <div
            class="quantity"
            :aria-label="`Quantité pour ${offer.name}`"
            role="group"
          >
            <button
              type="button"
              :disabled="busy || !quantities[offer.ticket_offer_id]"
              :aria-label="`Retirer un billet ${offer.name}`"
              @click="change(offer, -1)"
            >
              −
            </button>
            <output :aria-label="`Nombre de billets ${offer.name}`">{{
              quantities[offer.ticket_offer_id] || 0
            }}</output>
            <button
              type="button"
              :disabled="
                busy ||
                !Number.isFinite(offer.price) ||
                offer.price < 0 ||
                offerAvailability(offer, now) !== 'Disponible' ||
                count >= 10 ||
                (quantities[offer.ticket_offer_id] || 0) >= offer.stock
              "
              :aria-label="`Ajouter un billet ${offer.name}`"
              @click="change(offer, 1)"
            >
              +
            </button>
          </div>
        </div>
      </article>
    </div>
    <aside class="booking-panel" aria-labelledby="booking-title">
      <span class="eyebrow">Rejoignez les Ténèbres</span>
      <h3 id="booking-title">Votre réservation</h3>
      <p v-if="!lines.length" class="muted">
        Choisissez votre pass ou vos journées pour composer votre expérience.
      </p>
      <ul v-else class="booking-lines">
        <li v-for="line in lines" :key="line.offer.ticket_offer_id">
          <span>{{ line.quantity }} × {{ line.offer.name }}</span
          ><strong>{{ formatPrice(line.offer.price * line.quantity) }}</strong>
        </li>
      </ul>
      <div class="booking-total" aria-live="polite">
        <span>Total</span><strong>{{ formatPrice(total) }}</strong>
      </div>
      <form @submit.prevent="reserve">
        <fieldset :disabled="busy">
          <legend class="sr-only">Vos coordonnées</legend>
          <div class="name-fields">
            <label
              >Prénom<input
                v-model="contact.firstName"
                autocomplete="given-name"
                required
                maxlength="100"
                pattern=".*\S.*"
            /></label>
            <label
              >Nom<input
                v-model="contact.lastName"
                autocomplete="family-name"
                required
                maxlength="100"
                pattern=".*\S.*"
            /></label>
          </div>
          <label
            >Adresse e-mail<input
              v-model="contact.email"
              type="email"
              autocomplete="email"
              required
              maxlength="254"
              placeholder="vous@exemple.fr"
          /></label>
          <label class="consent"
            ><input v-model="contact.consent" type="checkbox" required /><span
              >J’accepte que mes coordonnées soient utilisées pour gérer ma
              réservation.</span
            ></label
          >
          <p class="booking-note">
            Réservation sans paiement en ligne. Jusqu’à 10 billets par
            réservation.
          </p>
          <p v-if="error" class="form-error" role="alert">{{ error }}</p>
          <p id="booking-help" class="booking-note" aria-live="polite">
            <template v-if="!count"
              >Sélectionnez au moins un billet avec le bouton + d’une offre
              disponible.</template
            ><template v-else-if="!valid"
              >Une offre sélectionnée n’est plus disponible pour cette
              quantité.</template
            ><template v-else-if="!contact.consent"
              >Cochez l’autorisation d’utilisation de vos coordonnées pour
              confirmer.</template
            ><template v-else
              >Complétez vos coordonnées, puis confirmez votre
              réservation.</template
            >
          </p>
          <button
            class="primary-button"
            aria-describedby="booking-help"
            :disabled="!valid || !contact.consent || busy"
            type="submit"
          >
            {{ busy ? "Réservation en cours…" : "Confirmer ma réservation" }}
          </button>
        </fieldset>
      </form>
    </aside>
  </div>
</template>

<style scoped>
.demo-notice {
  padding: 16px;
  border: 1px solid var(--gold-300);
  color: var(--gold-200);
  margin-bottom: 24px;
  font-size: 13px;
}

.ticket-layout {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 32px;
  align-items: start;
}
.ticket-offers {
  display: grid;
  gap: 16px;
}
.ticket-card {
  border: 1px solid #cabf8344;
  padding: 25px;
  background: linear-gradient(120deg, #1b2027, #111720);
  border-radius: 4px;
}
.ticket-card__top,
.ticket-card__bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.ticket-card__top .eyebrow {
  margin: 0;
}
.availability {
  font-size: 10px;
  color: var(--neutral-a-300);
}
.ticket-card h3 {
  font-family: var(--font-heading);
  font-weight: 500;
  margin: 16px 0 8px;
}
.ticket-price {
  font-size: 30px;
  font-family: var(--font-heading);
  color: var(--gold-200);
  margin-bottom: 8px;
}
.ticket-price small {
  font: 11px var(--font-body);
  color: var(--neutral-a-400);
}
.ticket-days {
  font-size: 12px;
  color: var(--neutral-a-300);
}
.ticket-card__bottom {
  border-top: 1px solid #cabf8324;
  padding-top: 18px;
}
.ticket-card__bottom > small {
  color: var(--neutral-a-400);
  font-size: 10px;
}
.quantity {
  display: flex;
  align-items: center;
  border: 1px solid #cabf8344;
  border-radius: 3px;
}
.quantity button {
  color: var(--gold-300);
  background: transparent;
  border: 0;
  width: 38px;
  height: 38px;
  font-size: 20px;
}
.quantity output {
  min-width: 28px;
  text-align: center;
  font-size: 13px;
}
.booking-panel {
  background: #21131b;
  border: 1px solid #cabf8344;
  padding: 28px;
  border-radius: 4px;
  position: sticky;
  top: 104px;
}
.booking-panel h3 {
  font-family: var(--font-heading);
  font-weight: 500;
  font-size: 24px;
}
.booking-panel p {
  font-size: 12px;
}
.booking-lines {
  list-style: none;
  padding: 0;
  font-size: 12px;
}
.booking-lines li {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 6px 0;
}
.booking-lines strong {
  white-space: nowrap;
}
.booking-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-block: 1px solid #cabf8333;
  margin: 20px 0;
}
.booking-total strong {
  font-size: 25px;
  font-family: var(--font-heading);
  color: var(--gold-300);
}
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}
.booking-panel label {
  display: block;
  font-size: 11px;
  color: var(--neutral-a-300);
  margin-bottom: 14px;
}
.booking-panel input {
  margin-top: 6px;
  font-size: 13px;
}
.name-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.booking-panel label.consent {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 10px;
}
.consent input {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  accent-color: var(--gold-600);
  margin-top: 2px;
}
.booking-note {
  color: var(--neutral-a-400);
  font-size: 10px !important;
}
.booking-panel .primary-button {
  width: 100%;
  gap: 10px;
}
.reservation-success {
  padding: 30px;
  margin-bottom: 28px;
  background: #162821;
  border: 1px solid #698c76;
}
.reservation-success p {
  margin-bottom: 8px;
}
@media (max-width: 900px) {
  .ticket-layout {
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  .ticket-card,
  .booking-panel {
    padding: 20px;
  }
}
@media (max-width: 640px) {
  .ticket-layout {
    grid-template-columns: 1fr;
  }
  .booking-panel {
    position: static;
  }
}
</style>
