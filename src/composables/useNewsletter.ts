import { ref } from "vue";
import { supabase } from "../utils/supabase";

// État local à chaque formulaire, sans stocker ces coordonnées dans Pinia.
export function useNewsletter() {
  const email = ref("");
  const consent = ref(false);
  const busy = ref(false);
  const success = ref(false);
  const error = ref("");

  async function subscribe() {
    if (busy.value || !consent.value) return;
    busy.value = true;
    success.value = false;
    error.value = "";
    try {
      if (!supabase)
        throw new Error(
          "Les inscriptions sont momentanément indisponibles. Veuillez réessayer plus tard.",
        );
      const { data, error: responseError } = await supabase.rpc(
        "subscribe_newsletter",
        {
          p_email: email.value.trim().toLowerCase(),
          p_consent: consent.value,
        },
      );
      if (responseError || data !== true)
        throw new Error(
          "Votre inscription n’a pas pu être enregistrée. Veuillez réessayer.",
        );
      success.value = true;
      email.value = "";
      consent.value = false;
    } catch (cause) {
      error.value =
        cause instanceof Error
          ? cause.message
          : "Une erreur est survenue. Veuillez réessayer.";
    } finally {
      busy.value = false;
    }
  }

  return { email, consent, busy, success, error, subscribe };
}
