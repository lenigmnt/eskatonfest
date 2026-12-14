import { beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import NewsletterSignup from "./NewsletterSignup.vue";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("../utils/supabase", () => ({ supabase: { rpc } }));
beforeEach(() => {
  rpc.mockReset();
});

async function fill(wrapper: ReturnType<typeof mount>) {
  await wrapper.get('input[type="email"]').setValue("Camille@Exemple.fr");
  await wrapper.get('input[type="checkbox"]').setValue(true);
}
describe("NewsletterSignup", () => {
  it("ne transmet rien sans consentement", async () => {
    const wrapper = mount(NewsletterSignup);
    await wrapper.get("form").trigger("submit");
    expect(rpc).not.toHaveBeenCalled();
    expect(wrapper.get("button").attributes("disabled")).toBeDefined();
  });
  it("normalise l’adresse et confirme l’inscription", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    const wrapper = mount(NewsletterSignup);
    await fill(wrapper);
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(rpc).toHaveBeenCalledWith("subscribe_newsletter", {
      p_email: "camille@exemple.fr",
      p_consent: true,
    });
    expect(wrapper.get('[role="status"]').text()).toContain("enregistrée");
    expect(
      (wrapper.get('input[type="email"]').element as HTMLInputElement).value,
    ).toBe("");
  });
  it("affiche une erreur et conserve les coordonnées pour réessayer", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "indisponible" } });
    const wrapper = mount(NewsletterSignup);
    await fill(wrapper);
    await wrapper.get("form").trigger("submit");
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain("n’a pas pu");
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    expect(
      (wrapper.get('input[type="email"]').element as HTMLInputElement).value,
    ).toBe("Camille@Exemple.fr");
  });
  it("empêche les envois simultanés", async () => {
    let resolve!: (value: unknown) => void;
    rpc.mockImplementation(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    const wrapper = mount(NewsletterSignup);
    await fill(wrapper);
    await wrapper.get("form").trigger("submit");
    await wrapper.get("form").trigger("submit");
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(wrapper.get("button").attributes("disabled")).toBeDefined();
    resolve({ data: true, error: null });
    await flushPromises();
    wrapper.unmount();
  });
});
