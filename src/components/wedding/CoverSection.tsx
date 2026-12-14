"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { MailOpen, Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BotanicalOrnament } from "@/components/ui/BotanicalOrnament";
import type { WeddingData } from "@/lib/supabase/types";
import { formatDate } from "@/lib/utils";

interface CoverSectionProps {
  data: WeddingData;
  guestName: string;
  onOpen: () => void;
}

export function CoverSection({ data, guestName, onOpen }: CoverSectionProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    setIsOpening(true);
    setTimeout(() => {
      onOpen();
    }, 600);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-creamy-oat overflow-hidden"
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
    >
      {/* Background Image */}
      {data.cover_photo_url && (
        <div className="absolute inset-0">
          <Image
            src={data.cover_photo_url}
            alt="Cover Pernikahan"
            fill
            className="object-cover"
            priority
            quality={90}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-creamy-oat/40 via-creamy-oat/60 to-creamy-oat" />
        </div>
      )}

      {/* Decorative ornaments */}
      <BotanicalOrnament
        className="ornament-top-left text-matcha-sage"
        variant="mixed"
        size="lg"
      />
      <BotanicalOrnament
        className="ornament-top-right text-matcha-sage"
        variant="mixed"
        size="lg"
      />

      <div className="relative z-10 px-6 py-12 max-w-md w-full mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="space-y-6"
        >
          {/* Invitation text */}
          <p className="text-sm uppercase tracking-[0.3em] text-text-secondary font-medium">
            Undangan Pernikahan
          </p>

          {/* Couple names */}
          <div className="space-y-2">
            <h1 className="font-display text-5xl sm:text-6xl font-bold text-deep-matcha leading-tight">
              {data.bride_nickname}
            </h1>
            <div className="flex items-center justify-center gap-3 my-3">
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-matcha-sage" />
              <span className="font-display italic text-3xl text-berry">&</span>
              <div className="h-px w-12 bg-gradient-to-l from-transparent to-matcha-sage" />
            </div>
            <h1 className="font-display text-5xl sm:text-6xl font-bold text-deep-matcha leading-tight">
              {data.groom_nickname}
            </h1>
          </div>

          {/* Date */}
          <div className="flex items-center justify-center gap-2 text-text-secondary">
            <Calendar className="w-4 h-4" />
            <p className="text-sm sm:text-base font-medium">
              {formatDate(data.akad_date)}
            </p>
          </div>

          {/* Guest name */}
          <div className="pt-4 space-y-2">
            <p className="text-xs uppercase tracking-widest text-text-muted">
              Kepada Yth.
            </p>
            <p className="font-display text-2xl font-semibold text-text-primary">
              {guestName || "Bapak/Ibu/Saudara/i"}
            </p>
            <p className="text-sm text-text-secondary">
              Di Tempat
            </p>
          </div>

          {/* Open button */}
          <motion.div
            animate={isOpening ? { scale: 0.95 } : {}}
            transition={{ duration: 0.2 }}
          >
            <Button
              onClick={handleOpen}
              size="lg"
              icon={<MailOpen className="w-5 h-5" />}
              className="w-full sm:w-auto shadow-strong"
            >
              {isOpening ? "Membuka..." : "Buka Undangan"}
            </Button>
          </motion.div>

          <p className="text-xs text-text-muted pt-2">
            Kami berharap kehadiran Anda untuk merayakan hari bahagia kami
          </p>
        </motion.div>
      </div>

      {/* Bottom ornament */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
        <BotanicalOrnament
          variant="matcha"
          size="sm"
          className="rotate-180 opacity-40"
        />
      </div>
    </motion.div>
  );
}