import { nextTick } from "vue";
import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("../views/HomeView.vue"),
      meta: { title: "Accueil" },
    },
    {
      path: "/billetterie",
      name: "tickets",
      component: () => import("../views/TicketsView.vue"),
      meta: { title: "Billetterie" },
    },
    // Conserver les anciens liens partagés, sans créer de pages supplémentaires.
    { path: "/programme", redirect: { name: "home", hash: "#programme" } },
    { path: "/infos", redirect: { name: "home", hash: "#infos" } },
    {
      path: "/programme/artistes/:id",
      redirect: (to) => ({
        name: "home",
        query: { artiste: to.params.id },
        hash: "#programme",
      }),
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("../views/NotFoundView.vue"),
      meta: { title: "Page introuvable" },
    },
  ],
  async scrollBehavior(to, from, savedPosition) {
    await nextTick();
    if (
      to.name === "home" &&
      from.name === "home" &&
      to.query.artiste !== from.query.artiste
    )
      return false;
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, top: 114 };
    return { top: 0 };
  },
});

router.beforeEach((to) => {
  if (to.path === "/" && to.hash === "#billetterie")
    return { name: "tickets", replace: true };
});
router.afterEach(async (to, from) => {
  document.title = `${String(to.meta.title ?? "Festival")} — Eskatonfest`;
  await nextTick();
  if (
    to.name === "home" &&
    from.name === "home" &&
    to.query.artiste !== from.query.artiste
  )
    return;
  document.getElementById("main")?.focus({ preventScroll: true });
});
