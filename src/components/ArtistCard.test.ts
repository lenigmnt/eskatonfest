import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import ArtistCard from "./ArtistCard.vue";
import type { ArtistWithPerformances } from "../utils/interfaces";

const artist: ArtistWithPerformances = {
  artist_id: 7,
  name: "Lunara",
  image: "/lunara.webp",
  genre: "Metal",
  description: "Une voix symphonique.",
  performance: [
    {
      performance_id: 1,
      artist_id: 7,
      day_id: 3,
      stage_id: 2,
      start_time: "21:30:00",
      end_time: "22:30:00",
    },
  ],
};
const props = {
  artist,
  days: [{ day_id: 3, festival_id: 1, date: "2027-09-14", label: "Jour 3" }],
  stages: [{ stage_id: 2, festival_id: 1, name: "Cathédrale" }],
};

describe("ArtistCard", () => {
  it("présente les informations et le concert associés à l’artiste", () => {
    const wrapper = mount(ArtistCard, { props });
    expect(wrapper.text()).toContain("Lunara");
    expect(wrapper.text()).toContain("Jour 3");
    expect(wrapper.text()).toContain("21:30 — 22:30");
    expect(wrapper.text()).toContain("Cathédrale");
  });
  it("reste affichée si les données du jour sont absentes", () => {
    const wrapper = mount(ArtistCard, { props: { ...props, days: [] } });
    expect(wrapper.text()).toContain("Date à préciser");
    expect(wrapper.text()).toContain("Lunara");
  });
  it("demande l’ouverture de la fiche avec le bon identifiant", async () => {
    const wrapper = mount(ArtistCard, { props });
    await wrapper.get('button[aria-haspopup="dialog"]').trigger("click");
    expect(wrapper.emitted("select")).toEqual([[7]]);
  });
  it("remplace une photo en erreur par le symbole de secours", async () => {
    const wrapper = mount(ArtistCard, { props });
    await wrapper.get('img[alt="Photo de Lunara"]').trigger("error");
    expect(wrapper.find('img[alt="Photo de Lunara"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("✦");
  });
});
