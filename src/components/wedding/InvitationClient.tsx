"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { WeddingData, GalleryImage, GiftAccount, ShippingAddress } from "@/lib/supabase/types";
import { useMusicPlayer, MusicPlayer } from "./MusicPlayer";
import { CoverSection } from "./CoverSection";
import { HeroSection } from "./HeroSection";
import { Countdown } from "./Countdown";
import { CoupleSection } from "./CoupleSection";
import { EventsSection } from "./EventsSection";
import { LoveStorySection } from "./LoveStorySection";
import { GallerySection } from "./GallerySection";
import { RsvpSection } from "./RsvpSection";
import { GiftSection } from "./GiftSection";
import { Footer } from "./Footer";

interface InvitationClientProps {
  data: WeddingData;
  galleryImages: GalleryImage[];
  giftAccounts: GiftAccount[];
  shippingAddresses: ShippingAddress[];
  guestName: string;
}

export default function InvitationClient({
  data,
  galleryImages,
  giftAccounts,
  shippingAddresses,
  guestName,
}: InvitationClientProps) {
  const [isOpened, setIsOpened] = useState(false);
  const { isPlaying, toggle, play } = useMusicPlayer(data.background_music_url || "");

  useEffect(() => {
    document.body.style.overflow = isOpened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpened]);

  const handleOpen = () => {
    setIsOpened(true);
    if (data.background_music_url) {
      play();
    }
  };

  return (
    <main className="relative min-h-screen bg-creamy-oat text-text-primary overflow-x-hidden">
      <AnimatePresence>
        {!isOpened && (
          <CoverSection key="cover" data={data} guestName={guestName} onOpen={handleOpen} />
        )}
      </AnimatePresence>

      <HeroSection data={data} />
      <Countdown targetDate={data.akad_date} />
      <CoupleSection data={data} />
      <EventsSection data={data} />
      <LoveStorySection data={data} />
      <GallerySection images={galleryImages} />
      <GiftSection gifts={giftAccounts} addresses={shippingAddresses} />
      <RsvpSection weddingId={data.id} guestName={guestName} />
      <Footer data={data} />

      {isOpened && data.background_music_url && (
        <MusicPlayer musicUrl={data.background_music_url} isPlaying={isPlaying} onToggle={toggle} />
      )}
    </main>
  );
}
