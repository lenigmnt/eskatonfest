import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import TicketOffice from "./TicketOffice.vue";
import { useFestivalStore } from "../stores/festival";
import { useBookingStore } from "../stores/booking";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("../utils/supabase", () => ({ supabase: { rpc } }));
beforeEach(() => {
  setActivePinia(createPinia());
  rpc.mockReset();
  const festival = useFestivalStore();
  festival.festival = {
    festival_id: 1,
    name: "Festival",
    location: "France",
    start_date: "2027-09-12",
    end_date: "2027-09-14",
    description: null,
  };
  festival.offers = [
    {
      ticket_offer_id: 1,
      festival_id: 1,
      name: "Pass test",
      price: 50,
      stock: 375,
      total_capacity: 500,
      sales_start: null,
      sales_end: null,
      ticket_offer_day: [],
    },
  ];
});
afterEach(() => vi.useRealTimers());

describe("TicketOffice", () => {
  it("bloque la confirmation sans billet et respecte les dates de vente", async () => {
    const wrapper = mount(TicketOffice);
    expect(
      wrapper.get('button[type="submit"]').attributes("disabled"),
    ).toBeDefined();
    expect(wrapper.text()).toContain("Sélectionnez au moins un billet");
    useFestivalStore().offers[0]!.sales_start = "2099-01-01T00:00:00Z";
    await wrapper.vm.$nextTick();
    expect(
      wrapper
        .get('button[aria-label="Ajouter un billet Pass test"]')
        .attributes("disabled"),
    ).toBeDefined();
    wrapper.unmount();
  });
  it("confirme une réservation et affiche le stock renvoyé après rechargement", async () => {
    rpc.mockResolvedValue({
      data: { order_id: 42, total_amount: 50 },
      error: null,
    });
    const festival = useFestivalStore();
    vi.spyOn(festival, "refreshOffers").mockImplementation(async () => {
      festival.offers[0]!.stock = 374;
      return true;
    });
    const wrapper = mount(TicketOffice);
    await wrapper
      .get('button[aria-label="Ajouter un billet Pass test"]')
      .trigger("click");
    await wrapper.get('input[autocomplete="given-name"]').setValue("Camille");
    await wrapper.get('input[autocomplete="family-name"]').setValue("Test");
    await wrapper
      .get('input[type="email"]')
      .setValue("camille@example.invalid");
    await wrapper.get('input[type="checkbox"]').setValue(true);
    expect(
      wrapper.get('button[type="submit"]').attributes("disabled"),
    ).toBeUndefined();
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(rpc).toHaveBeenCalledWith(
      "reserve_festival_tickets",
      expect.objectContaining({
        p_items: [{ ticket_offer_id: 1, quantity: 1 }],
      }),
    );
    expect(wrapper.get('[role="status"]').text()).toContain("42");
    expect(wrapper.text()).toContain("374 places disponibles");
    expect(wrapper.text()).toContain("126 / 500 places réservées");
    wrapper.unmount();
  });
  it("conserve la confirmation quand le rechargement du stock échoue", async () => {
    rpc.mockResolvedValue({
      data: { order_id: 43, total_amount: 50 },
      error: null,
    });
    vi.spyOn(useFestivalStore(), "refreshOffers").mockResolvedValue(false);
    const wrapper = mount(TicketOffice);
    const booking = useBookingStore();
    booking.change(useFestivalStore().offers[0]!, 1);
    Object.assign(booking.contact, {
      firstName: "Camille",
      lastName: "Test",
      email: "camille@example.invalid",
      consent: true,
    });
    await wrapper.vm.$nextTick();
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(wrapper.get('[role="status"]').text()).toContain("43");
    expect(wrapper.get('[role="status"]').text()).toContain(
      "stock affiché n’a pas pu être actualisé",
    );
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    wrapper.unmount();
  });
  it("arrête le rafraîchissement périodique quand on quitte la billetterie", () => {
    vi.useFakeTimers();
    const update = vi.spyOn(useBookingStore(), "updateNow");
    const wrapper = mount(TicketOffice);
    expect(update).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(30000);
    expect(update).toHaveBeenCalledTimes(2);
    wrapper.unmount();
    vi.advanceTimersByTime(60000);
    expect(update).toHaveBeenCalledTimes(2);
  });
});
