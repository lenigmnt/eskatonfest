import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import TicketAvailability from "./TicketAvailability.vue";
import type { TicketOffer } from "../utils/interfaces";

const offer: TicketOffer = {
  ticket_offer_id: 1,
  festival_id: 1,
  name: "Pass",
  price: 50,
  stock: 375,
  total_capacity: 500,
  sales_start: null,
  sales_end: null,
  ticket_offer_day: [],
};
describe("TicketAvailability", () => {
  it("actualise la jauge après réception du nouveau stock", async () => {
    const wrapper = mount(TicketAvailability, { props: { offer } });
    expect(wrapper.get("progress").attributes("value")).toBe("125");
    await wrapper.setProps({ offer: { ...offer, stock: 374 } });
    expect(wrapper.text()).toContain("126 / 500 places réservées");
    expect(wrapper.get("progress").attributes("value")).toBe("126");
  });
  it.each([null, 0, 200])(
    "masque une capacité absente ou incohérente : %s",
    (capacity) => {
      const wrapper = mount(TicketAvailability, {
        props: { offer: { ...offer, total_capacity: capacity } },
      });
      expect(wrapper.find("progress").exists()).toBe(false);
      expect(wrapper.text()).toContain("375 places disponibles");
    },
  );
  it("distingue les dernières places d’une offre complète", async () => {
    const wrapper = mount(TicketAvailability, {
      props: { offer: { ...offer, stock: 50 } },
    });
    expect(wrapper.text()).toContain("Dernières places");
    await wrapper.setProps({ offer: { ...offer, stock: 0 } });
    expect(wrapper.text()).toContain("Complet");
    expect(wrapper.text()).not.toContain("Dernières places");
  });
});
