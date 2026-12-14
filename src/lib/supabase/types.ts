export interface WeddingData {
  id: string;
  bride_name: string;
  bride_nickname: string;
  bride_father: string;
  bride_mother: string;
  groom_name: string;
  groom_nickname: string;
  groom_father: string;
  groom_mother: string;
  quote: string;
  quote_author?: string;
  akad_date: string;
  akad_time: string;
  akad_location: string;
  akad_address: string;
  akad_maps_link: string;
  reception_date: string;
  reception_time: string;
  reception_location: string;
  reception_address: string;
  reception_maps_link: string;
  love_story: LoveStoryItem[];
  cover_photo_url: string;
  bride_photo_url: string;
  groom_photo_url: string;
  background_music_url: string;
  created_at: string;
  updated_at: string;
}

export interface LoveStoryItem {
  id: string;
  date: string;
  title: string;
  description: string;
  icon: string;
  display_order: number;
}

export interface GalleryImage {
  id: string;
  url: string;
  alt: string;
  display_order: number;
  created_at: string;
}

export interface Rsvp {
  id: string;
  name: string;
  attendance: "hadir" | "tidak_hadir";
  guest_count: number;
  message: string;
  created_at: string;
}

export interface GiftAccount {
  id: string;
  bank_name: string;
  account_name: string;
  account_number: string;
  type: "bank" | "ewallet";
  logo_url?: string;
  is_active: boolean;
  display_order: number;
}

export interface ShippingAddress {
  id: string;
  name: string;
  address: string;
  phone: string;
  is_default: boolean;
}

export interface AdminUser {
  id: string;
  email: string;
  pin_hash: string;
  created_at: string;
}

export interface GuestLink {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}