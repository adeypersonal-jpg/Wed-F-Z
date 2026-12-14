-- Supabase Schema for Matcha Strawberry Wedding Invitation
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Wedding Data Table (Single row config)
CREATE TABLE IF NOT EXISTS wedding_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bride_name TEXT NOT NULL,
  bride_nickname TEXT NOT NULL,
  bride_father TEXT NOT NULL,
  bride_mother TEXT NOT NULL,
  groom_name TEXT NOT NULL,
  groom_nickname TEXT NOT NULL,
  groom_father TEXT NOT NULL,
  groom_mother TEXT NOT NULL,
  quote TEXT NOT NULL,
  quote_author TEXT,
  akad_date TIMESTAMPTZ NOT NULL,
  akad_time TEXT NOT NULL,
  akad_location TEXT NOT NULL,
  akad_address TEXT NOT NULL,
  akad_maps_link TEXT NOT NULL,
  reception_date TIMESTAMPTZ NOT NULL,
  reception_time TEXT NOT NULL,
  reception_location TEXT NOT NULL,
  reception_address TEXT NOT NULL,
  reception_maps_link TEXT NOT NULL,
  love_story JSONB DEFAULT '[]'::jsonb,
  cover_photo_url TEXT NOT NULL DEFAULT '',
  bride_photo_url TEXT NOT NULL DEFAULT '',
  groom_photo_url TEXT NOT NULL DEFAULT '',
  background_music_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Gallery Images Table
CREATE TABLE IF NOT EXISTS gallery_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  url TEXT NOT NULL,
  alt TEXT DEFAULT '',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RSVP Table
CREATE TABLE IF NOT EXISTS rsvp (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK (attendance IN ('hadir', 'tidak_hadir')),
  guest_count INTEGER DEFAULT 1,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Gift Accounts Table
CREATE TABLE IF NOT EXISTS gift_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bank_name TEXT NOT NULL,
  account_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'bank' CHECK (type IN ('bank', 'ewallet')),
  logo_url TEXT,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shipping Address Table
CREATE TABLE IF NOT EXISTS shipping_addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Guest Links Table
CREATE TABLE IF NOT EXISTS guest_links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin Users Table (for PIN auth)
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  pin_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE wedding_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvp ENABLE ROW LEVEL SECURITY;
ALTER TABLE gift_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE guest_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Permissions: Public read access for wedding data
-- (DROP IF EXISTS dulu supaya skema aman dijalankan berulang)
DROP POLICY IF EXISTS "Public can read wedding_data" ON wedding_data;
CREATE POLICY "Public can read wedding_data" ON wedding_data
  FOR SELECT USING (true);

-- Permissions: Anyone can submit RSVP
DROP POLICY IF EXISTS "Anyone can submit RSVP" ON rsvp;
CREATE POLICY "Anyone can submit RSVP" ON rsvp
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public can read RSVP" ON rsvp;
CREATE POLICY "Public can read RSVP" ON rsvp
  FOR SELECT USING (true);

-- Policies: Authenticated admin can manage everything
DROP POLICY IF EXISTS "Admins can update wedding_data" ON wedding_data;
CREATE POLICY "Admins can update wedding_data" ON wedding_data
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Permissions: Public read access for all tables
GRANT SELECT ON wedding_data TO anon, authenticated, service_role;
GRANT SELECT ON gallery_images TO anon, authenticated, service_role;
GRANT SELECT ON gift_accounts TO anon, authenticated, service_role;
GRANT SELECT ON shipping_addresses TO anon, authenticated, service_role;
GRANT SELECT ON guest_links TO anon, authenticated, service_role;
GRANT SELECT ON rsvp TO anon, authenticated, service_role;

-- Permissions: Authenticated admin can manage all tables
GRANT INSERT, UPDATE, DELETE ON wedding_data TO authenticated, service_role;
GRANT INSERT, UPDATE, DELETE ON gallery_images TO authenticated, service_role;
GRANT INSERT, UPDATE, DELETE ON gift_accounts TO authenticated, service_role;
GRANT INSERT, UPDATE, DELETE ON shipping_addresses TO authenticated, service_role;
GRANT INSERT, UPDATE, DELETE ON guest_links TO authenticated, service_role;
GRANT INSERT, UPDATE, DELETE ON rsvp TO authenticated, service_role;

-- Permissions: Public read access for gallery
DROP POLICY IF EXISTS "Public can read gallery" ON gallery_images;
CREATE POLICY "Public can read gallery" ON gallery_images
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can insert gallery" ON gallery_images;
CREATE POLICY "Admins can insert gallery" ON gallery_images
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can update gallery" ON gallery_images;
CREATE POLICY "Admins can update gallery" ON gallery_images
  FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can delete gallery" ON gallery_images;
CREATE POLICY "Admins can delete gallery" ON gallery_images
  FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can delete RSVP" ON rsvp;
CREATE POLICY "Admins can delete RSVP" ON rsvp
  FOR DELETE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can manage gifts" ON gift_accounts;
CREATE POLICY "Admins can manage gifts" ON gift_accounts
  FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can manage shipping" ON shipping_addresses;
CREATE POLICY "Admins can manage shipping" ON shipping_addresses
  FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can manage guest links" ON guest_links;
CREATE POLICY "Admins can manage guest links" ON guest_links
  FOR ALL USING (auth.role() = 'authenticated');

-- Storage Bucket for photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('wedding-photos', 'wedding-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Public read photos" ON storage.objects;
CREATE POLICY "Public read photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'wedding-photos');

DROP POLICY IF EXISTS "Authenticated upload photos" ON storage.objects;
CREATE POLICY "Authenticated upload photos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'wedding-photos' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated update photos" ON storage.objects;
CREATE POLICY "Authenticated update photos" ON storage.objects
  FOR UPDATE USING (bucket_id = 'wedding-photos' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated delete photos" ON storage.objects;
CREATE POLICY "Authenticated delete photos" ON storage.objects
  FOR DELETE USING (bucket_id = 'wedding-photos' AND auth.role() = 'authenticated');

-- Insert default wedding data (EXAMPLE - Change these values!)
INSERT INTO wedding_data (
  bride_name,
  bride_nickname,
  bride_father,
  bride_mother,
  groom_name,
  groom_nickname,
  groom_father,
  groom_mother,
  quote,
  quote_author,
  akad_date,
  akad_time,
  akad_location,
  akad_address,
  akad_maps_link,
  reception_date,
  reception_time,
  reception_location,
  reception_address,
  reception_maps_link,
  cover_photo_url,
  bride_photo_url,
  groom_photo_url,
  background_music_url,
  love_story
) VALUES (
  'Salsabila Zahra, S.Pd.',
  'Salsa',
  'Bapak Ahmad Zaki',
  'Ibu Fatimah Zahra',
  'Rizky Pratama, S.T.',
  'Rizky',
  'Bapak Budi Pratama',
  'Ibu Sri Wahyuni',
  'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.',
  'QS. Ar-Rum: 21',
  '2026-08-15 08:00:00+07',
  '08.00 - 09.00 WIB',
  'Mesjid Agung Al-Azhar',
  'Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan',
  'https://maps.google.com/?q=Masjid+Agung+Al-Azhar+Jakarta',
  '2026-08-16 11:00:00+07',
  '11.00 - 14.00 WIB',
  'Balai Kartini',
  'Jl. Gatot Subroto Kav. 37, Setiabudi, Jakarta Selatan',
  'https://maps.google.com/?q=Balai+Kartini+Jakarta',
  '',
  '',
  '',
  '/music/romantic-piano.mp3',
  '[
    {
      "id": "1",
      "date": "2020",
      "title": "Pertemuan Pertama",
      "description": "Kami bertemu di sebuah kedai kopi kecil di Jakarta. Salsa sedang membaca buku, Rizky tanpa sengaja menumpahkan kopi ke meja sebelah. Dari permintaan maaf, percakapan berlanjut hingga senja.",
      "icon": "coffee",
      "display_order": 1
    },
    {
      "id": "2",
      "date": "2021",
      "title": "Jadian",
      "description": "Setelah satu tahun berteman dekat, Rizky memberanikan diri menyatakan perasaan saat piknik di Taman Menteng. Salsa mengiyakan dengan senyum yang sampai sekarang Rizky ingat sebagai momen terindah.",
      "icon": "heart",
      "display_order": 2
    },
    {
      "id": "3",
      "date": "2024",
      "title": "Tunangan",
      "description": "Di sebuah kafe favorit mereka, Rizky berlutut dan melamar Salsa di hadapan keluarga terdekat. Air mata bahagia dan janji untuk selamanya mengikat dua hati menjadi satu.",
      "icon": "gem",
      "display_order": 3
    },
    {
      "id": "4",
      "date": "2026",
      "title": "Pernikahan",
      "description": "Hari yang dinanti tiba. Dua keluarga menyatu, dua hati berjanji sehidup semati. Ini awal dari babak baru perjalanan cinta kami yang abadi.",
      "icon": "infinity",
      "display_order": 4
    }
  ]'::jsonb
) ON CONFLICT DO NOTHING;

-- Insert sample gift accounts (idempotent: skip if any gift account already exists)
INSERT INTO gift_accounts (bank_name, account_name, account_number, type, is_active, display_order)
SELECT v.bank_name, v.account_name, v.account_number, v.type, v.is_active, v.display_order
FROM (VALUES
  ('BCA', 'Salsabila Zahra', '1234567890', 'bank', true, 1),
  ('Mandiri', 'Rizky Pratama', '1404567890123', 'bank', true, 2),
  ('OVO', 'Salsabila Zahra', '081234567890', 'ewallet', true, 3),
  ('DANA', 'Rizky Pratama', '081298765432', 'ewallet', true, 4)
) AS v(bank_name, account_name, account_number, type, is_active, display_order)
WHERE NOT EXISTS (SELECT 1 FROM gift_accounts);

-- Insert sample shipping address (idempotent: skip if one already exists)
INSERT INTO shipping_addresses (name, address, phone, is_default)
SELECT 'Kediaman Mempelai Wanita', 'Jl. Contoh No. 123, RT 01/RW 02, Kel. Menteng, Kec. Menteng, Jakarta Pusat 10310', '081234567890', true
WHERE NOT EXISTS (SELECT 1 FROM shipping_addresses);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_wedding_data_updated_at ON wedding_data;
CREATE TRIGGER update_wedding_data_updated_at
  BEFORE UPDATE ON wedding_data
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable realtime for RSVP
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname='supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='rsvp') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE rsvp;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='wedding_data') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE wedding_data;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='gallery_images') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE gallery_images;
  END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_rsvp_created_at ON rsvp(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gallery_order ON gallery_images(display_order ASC);
CREATE INDEX IF NOT EXISTS idx_gifts_active ON gift_accounts(is_active, display_order ASC);