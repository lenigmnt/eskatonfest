export interface Festival {
  festival_id: number;
  name: string;
  location: string;
  start_date: string;
  end_date: string;
  description: string | null;
}
export interface FestivalDay {
  day_id: number;
  date: string;
  label: string | null;
  festival_id: number;
}
export interface Stage {
  stage_id: number;
  name: string;
  festival_id: number;
}
export interface Artist {
  artist_id: number;
  name: string;
  image: string | null;
  description: string | null;
  genre: string | null;
}
export interface Performance {
  performance_id: number;
  start_time: string;
  end_time: string;
  artist_id: number;
  day_id: number;
  stage_id: number;
}
export interface ArtistWithPerformances extends Artist {
  performance: Performance[];
}
export interface TicketOffer {
  ticket_offer_id: number;
  name: string;
  price: number;
  stock: number;
  total_capacity: number | null;
  sales_start: string | null;
  sales_end: string | null;
  festival_id: number;
  ticket_offer_day: { day_id: number }[];
}
