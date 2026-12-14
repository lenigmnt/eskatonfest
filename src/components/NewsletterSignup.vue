<script setup lang="ts">
import { useNewsletter } from "../composables/useNewsletter";

const { email, consent, busy, success, error, subscribe } = useNewsletter();
</script>

<template>
  <section class="newsletter" aria-labelledby="newsletter-title">
    <div>
      <h2 id="newsletter-title">Ne ratez aucune exclu</h2>
      <p>
        Recevez les annonces du festival et les nouveautés de la programmation.
      </p>
    </div>
    <form class="newsletter__form" @submit.prevent="subscribe">
      <label for="newsletter-email">Votre adresse e-mail</label>
      <div class="newsletter__fields">
        <input
          id="newsletter-email"
          v-model="email"
          type="email"
          autocomplete="email"
          name="email"
          maxlength="254"
          placeholder="vous@exemple.fr"
          required
          :disabled="busy"
        />
        <button
          class="primary-button"
          type="submit"
          :disabled="busy || !consent"
        >
          {{ busy ? "Inscription…" : "S’inscrire" }}
        </button>
      </div>
      <label class="newsletter__consent"
        ><input
          v-model="consent"
          type="checkbox"
          required
          :disabled="busy"
        /><span
          >J’accepte de recevoir la newsletter Eskatonfest par e-mail.</span
        ></label
      >
      <p class="newsletter__privacy">
        Votre adresse est utilisée pour la newsletter. Pour retirer votre
        inscription, contactez
        <a
          href="#"
          >l’organisation</a
        >.
      </p>
      <p v-if="success" class="newsletter__success" role="status">
        Votre inscription est enregistrée. À bientôt pour les prochaines
        annonces !
      </p>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    </form>
  </section>
</template>

<style scoped>
.newsletter {
  max-width: 1200px;
  margin: auto;
  padding: 64px 40px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 60px;
}
.newsletter h2 {
  font-size: clamp(25px, 3vw, 34px);
}
.newsletter p {
  color: var(--color-text-secondary);
  font-size: 13px;
}
.newsletter__form > label {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
}
.newsletter__fields {
  display: flex;
  gap: 10px;
}
.newsletter__fields input {
  flex: 1;
}
.newsletter__form .newsletter__consent {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-top: 16px;
}
.newsletter__consent input {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  margin: 3px 0 0;
  accent-color: var(--gold-600);
}
.newsletter p.newsletter__privacy {
  font-size: 11px;
  color: var(--neutral-a-400);
}
.newsletter p.newsletter__success {
  color: #b8d9bf;
}
.newsletter p.form-error {
  color: #f4b4bc;
}
@media (max-width: 640px) {
  .newsletter {
    grid-template-columns: 1fr;
    padding: 48px 20px;
    gap: 20px;
  }
  .newsletter__fields {
    flex-direction: column;
  }
}
</style>
