import { createClient } from "@/lib/supabase/server";
import type { WeddingData, GalleryImage, GiftAccount, ShippingAddress } from "@/lib/supabase/types";

const defaultWeddingData: WeddingData = {
  id: "default",
  bride_name: "Salsabila Zahra, S.Pd.",
  bride_nickname: "Salsa",
  bride_father: "Bapak Ahmad Zaki",
  bride_mother: "Ibu Fatimah Zahra",
  groom_name: "Rizky Pratama, S.T.",
  groom_nickname: "Rizky",
  groom_father: "Bapak Budi Pratama",
  groom_mother: "Ibu Sri Wahyuni",
  quote:
    "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
  quote_author: "QS. Ar-Rum: 21",
  akad_date: "2026-08-15T08:00:00+07:00",
  akad_time: "08.00 - 09.00 WIB",
  akad_location: "Mesjid Agung Al-Azhar",
  akad_address: "Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan",
  akad_maps_link: "https://maps.google.com/?q=Masjid+Agung+Al-Azhar+Jakarta",
  reception_date: "2026-08-16T11:00:00+07:00",
  reception_time: "11.00 - 14.00 WIB",
  reception_location: "Balai Kartini",
  reception_address: "Jl. Gatot Subroto Kav. 37, Setiabudi, Jakarta Selatan",
  reception_maps_link: "https://maps.google.com/?q=Balai+Kartini+Jakarta",
  love_story: [
    {
      id: "1",
      date: "2020",
      title: "Pertemuan Pertama",
      description:
        "Kami bertemu di sebuah kedai kopi kecil di Jakarta. Salsa sedang membaca buku, Rizky tanpa sengaja menumpahkan kopi ke meja sebelah. Dari permintaan maaf, percakapan berlanjut hingga senja.",
      icon: "coffee",
      display_order: 1,
    },
    {
      id: "2",
      date: "2021",
      title: "Jadian",
      description:
        "Setelah satu tahun berteman dekat, Rizky memberanikan diri menyatakan perasaan saat piknik di Taman Menteng. Salsa mengiyakan dengan senyum yang sampai sekarang Rizky ingat sebagai momen terindah.",
      icon: "heart",
      display_order: 2,
    },
    {
      id: "3",
      date: "2024",
      title: "Tunangan",
      description:
        "Di sebuah kafe favorit mereka, Rizky berlutut dan melamar Salsa di hadapan keluarga terdekat. Air mata bahagia dan janji untuk selamanya mengikat dua hati menjadi satu.",
      icon: "gem",
      display_order: 3,
    },
    {
      id: "4",
      date: "2026",
      title: "Pernikahan",
      description:
        "Hari yang dinanti tiba. Dua keluarga menyatu, dua hati berjanji sehidup semati. Ini awal dari babak baru perjalanan cinta kami yang abadi.",
      icon: "infinity",
      display_order: 4,
    },
  ],
  cover_photo_url: "",
  bride_photo_url: "",
  groom_photo_url: "",
  background_music_url: "",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const defaultGifts: GiftAccount[] = [
  {
    id: "1",
    bank_name: "BCA",
    account_name: "Salsabila Zahra",
    account_number: "1234567890",
    type: "bank",
    is_active: true,
    display_order: 1,
  },
  {
    id: "2",
    bank_name: "Mandiri",
    account_name: "Rizky Pratama",
    account_number: "1404567890123",
    type: "bank",
    is_active: true,
    display_order: 2,
  },
  {
    id: "3",
    bank_name: "OVO",
    account_name: "Salsabila Zahra",
    account_number: "081234567890",
    type: "ewallet",
    is_active: true,
    display_order: 3,
  },
  {
    id: "4",
    bank_name: "DANA",
    account_name: "Rizky Pratama",
    account_number: "081298765432",
    type: "ewallet",
    is_active: true,
    display_order: 4,
  },
];

const defaultAddresses: ShippingAddress[] = [
  {
    id: "1",
    name: "Kediaman Mempelai Wanita",
    address:
      "Jl. Contoh No. 123, RT 01/RW 02, Kel. Menteng, Kec. Menteng, Jakarta Pusat 10310",
    phone: "081234567890",
    is_default: true,
  },
];

export async function getWeddingData(): Promise<WeddingData> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("wedding_data")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return defaultWeddingData;
    }

    return data as WeddingData;
  } catch {
    return defaultWeddingData;
  }
}

export async function getGalleryImages(): Promise<GalleryImage[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("gallery_images")
      .select("*")
      .order("display_order", { ascending: true });

    if (error || !data) {
      return [];
    }

    return data as GalleryImage[];
  } catch {
    return [];
  }
}

export async function getGiftAccounts(): Promise<GiftAccount[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("gift_accounts")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error || !data) {
      return defaultGifts;
    }

    return data as GiftAccount[];
  } catch {
    return defaultGifts;
  }
}

export async function getShippingAddresses(): Promise<ShippingAddress[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("shipping_addresses")
      .select("*")
      .order("is_default", { ascending: false });

    if (error || !data) {
      return defaultAddresses;
    }

    return data as ShippingAddress[];
  } catch {
    return defaultAddresses;
  }
}

export async function getAllData() {
  const [weddingData, galleryImages, giftAccounts, shippingAddresses] = await Promise.all([
    getWeddingData(),
    getGalleryImages(),
    getGiftAccounts(),
    getShippingAddresses(),
  ]);

  return {
    weddingData,
    galleryImages,
    giftAccounts,
    shippingAddresses,
  };
}