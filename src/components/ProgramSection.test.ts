import { beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter } from "vue-router";
import ProgramSection from "./ProgramSection.vue";
import { useFestivalStore } from "../stores/festival";
vi.mock("../utils/supabase", () => ({ supabase: null }));

beforeEach(() => {
  setActivePinia(createPinia());
});
async function render() {
  const store = useFestivalStore();
  store.loading = false;
  store.festival = {
    festival_id: 1,
    name: "Festival",
    location: "France",
    start_date: "2027-09-12",
    end_date: "2027-09-14",
    description: null,
  };
  store.days = [1, 2, 3].map((id) => ({
    day_id: id,
    festival_id: 1,
    date: `2027-09-${11 + id}`,
    label: `Jour ${id}`,
  }));
  store.stages = [
    { stage_id: 1, festival_id: 1, name: "Scène A" },
    { stage_id: 2, festival_id: 1, name: "Scène B" },
  ];
  store.artists = [
    {
      artist_id: 1,
      name: "Éclipse",
      genre: "Metal",
      image: null,
      description: null,
      performance: [
        {
          performance_id: 1,
          artist_id: 1,
          day_id: 3,
          stage_id: 2,
          start_time: "20:00",
          end_time: "21:00",
        },
      ],
    },
    {
      artist_id: 2,
      name: "Lunara",
      genre: "Gothic",
      image: null,
      description: null,
      performance: [
        {
          performance_id: 2,
          artist_id: 2,
          day_id: 1,
          stage_id: 1,
          start_time: "19:00",
          end_time: "20:00",
        },
      ],
    },
  ];
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/", name: "home", component: { template: "<div />" } }],
  });
  await router.push("/");
  await router.isReady();
  return mount(ProgramSection, { global: { plugins: [router] } });
}
describe("ProgramSection et ses filtres", () => {
  it("filtre le troisième jour et la scène, puis réinitialise un résultat vide", async () => {
    const wrapper = await render();
    const day = wrapper
      .findAll("button")
      .find((button) => button.text().includes("Jour 3"))!;
    await day.trigger("click");
    expect(wrapper.findAll("article")).toHaveLength(1);
    expect(wrapper.get("article").text()).toContain("Éclipse");
    await wrapper.get("select").setValue(1);
    expect(wrapper.text()).toContain("Aucun concert");
    await wrapper
      .findAll("button")
      .find((button) => button.text() === "Réinitialiser les filtres")!
      .trigger("click");
    expect(wrapper.findAll("article")).toHaveLength(2);
  });
  it("recherche sans accents et affiche les horaires correspondants", async () => {
    const wrapper = await render();
    await wrapper.get('input[type="search"]').setValue("eclipse");
    expect(wrapper.findAll("article")).toHaveLength(1);
    await wrapper
      .findAll("button")
      .find((button) => button.text() === "Horaires")!
      .trigger("click");
    expect(wrapper.get(".schedule").text()).toContain("20:00");
    expect(wrapper.get(".schedule").text()).toContain("Scène B");
    expect(wrapper.get(".schedule").text()).not.toContain("Lunara");
  });
});
