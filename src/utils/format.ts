export const formatDate = (value: string, long = false) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: long ? "long" : "short",
    ...(long ? { year: "numeric" } : {}),
  }).format(new Date(`${value}T12:00:00`));

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(value);

export function offerAvailability(
  offer: {
    stock: number;
    sales_start: string | null;
    sales_end: string | null;
  },
  now = Date.now(),
) {
  if (offer.stock <= 0) return "Épuisé";
  if (offer.sales_start && Date.parse(offer.sales_start) > now)
    return "Bientôt disponible";
  if (offer.sales_end && Date.parse(offer.sales_end) <= now)
    return "Ventes terminées";
  return "Disponible";
}
