<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useFestivalStore } from "../stores/festival";
import { formatDate } from "../utils/format";
const { festival } = storeToRefs(useFestivalStore());
</script>
<template>
  <section id="infos" class="info-section" aria-labelledby="info-title">
    <div class="section-shell info-layout">
      <div>
        <h2 id="info-title">Informations<br />pratiques</h2>
      </div>
      <div class="faq">
        <details open>
          <summary>Où et quand se déroule le festival ?</summary>
          <p v-if="festival">
            Rendez-vous en {{ festival.location }}, du
            {{ formatDate(festival.start_date) }} au
            {{ formatDate(festival.end_date, true) }}. Les précisions d’accès
            seront communiquées par l’organisation.
          </p>
          <p v-else>
            Le lieu et les dates de la prochaine édition seront précisés
            prochainement.
          </p>
        </details>
        <details>
          <summary>Comment réserver mes places ?</summary>
          <p>
            Choisissez vos billets, renseignez vos coordonnées et confirmez
            votre réservation.
          </p>
        </details>
        <details>
          <summary>Comment connaître les horaires des concerts ?</summary>
          <p>
            Vous pouvez filtrer les concerts horaires, 
            par scène ou par jour afin de préparer votre
            parcours.
          </p>
        </details>
        <details>
          <summary>Accessibilité, transport et hébergement</summary>
          <p>
            Contactez l’organisation pour connaître les conditions d’accueil,
            les accès adaptés et les possibilités de transport ou d’hébergement
            avant votre venue.
          </p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.section-shell {
  max-width: 1200px;
  margin: auto;
  padding: 88px 40px;
}
.info-section {
  background: #101820;
  border-block: 1px solid #cabf8324;
}
.info-layout {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 80px;
}
.info-layout .muted {
  font-size: 13px;
}
.faq details {
  border-bottom: 1px solid #cabf8333;
}
.faq summary {
  padding: 22px 25px 22px 0;
  font-size: 14px;
  cursor: pointer;
}
.faq p {
  color: var(--neutral-a-300);
  font-size: 12px;
  line-height: 1.9;
  padding-right: 24px;
}
@media (max-width: 900px) {
  .section-shell {
    padding: 64px 28px;
  }
  .info-layout {
    gap: 40px;
  }
}
@media (max-width: 640px) {
  .section-shell {
    padding: 48px 20px;
  }
  .info-layout {
    grid-template-columns: 1fr;
  }
}
</style>
