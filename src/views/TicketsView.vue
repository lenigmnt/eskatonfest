<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useFestivalStore } from "../stores/festival";
import TicketOffice from "../components/TicketOffice.vue";
const store = useFestivalStore();
const { festival, offers, loading, error, ticketError } = storeToRefs(store);
</script>
<template>
  <section
    id="billetterie"
    class="ticket-section section-shell"
    aria-labelledby="tickets-title"
  >
    <header class="section-header">
      <div><h2 id="tickets-title" tabindex="-1">Billetterie</h2></div>
    </header>
    <div v-if="loading" class="state-panel" role="status">
      Chargement des billets…
    </div>
    <div v-else-if="error || ticketError" class="state-panel">
      <p>
        {{ ticketError || "La billetterie est momentanément indisponible." }}
      </p>
      <button class="secondary-button" @click="store.load(true)">
        Actualiser les offres
      </button>
    </div>
    <TicketOffice v-else-if="festival && offers.length" />
    <div v-else class="state-panel">
      Les offres de billets seront annoncées prochainement.
    </div>
  </section>
</template>

<style scoped>
.section-shell {
  max-width: 1200px;
  margin: auto;
  padding: 88px 40px;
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
}
.section-header > p {
  color: var(--neutral-a-400);
  font-size: 13px;
  margin-bottom: 4px;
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
@media (max-width: 900px) {
  .section-shell {
    padding: 64px 28px;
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
}
</style>
