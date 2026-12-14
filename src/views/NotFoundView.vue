<template>
  <section class="not-found">
    <span class="eyebrow">404</span>
    <h1>Cette page n’existe pas</h1>
    <RouterLink class="primary-button" :to="{ name: 'home' }"
      >Revenir à l’accueil</RouterLink
    >
  </section>
</template>

<style scoped>
.not-found {
  padding: 100px 24px;
  text-align: center;
}
.not-found h1 {
  font-family: var(--font-heading);
}
</style>
