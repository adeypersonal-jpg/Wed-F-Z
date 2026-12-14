"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar, MapPin, Heart } from "lucide-react";
import type { WeddingData } from "@/lib/supabase/types";
import { formatDate } from "@/lib/utils";
import { BotanicalOrnament, LeafDivider } from "@/components/ui/BotanicalOrnament";

interface HeroSectionProps {
  data: WeddingData;
}

export function HeroSection({ data }: HeroSectionProps) {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20 bg-gradient-to-b from-creamy-oat via-creamy-oat to-creamy-oat-dark overflow-hidden">
      {/* Botanical decorations */}
      <BotanicalOrnament
        className="ornament-top-left"
        variant="mixed"
        size="lg"
      />
      <BotanicalOrnament
        className="ornament-top-right"
        variant="mixed"
        size="lg"
      />

      <div className="relative z-10 max-w-2xl mx-auto text-center space-y-8">
        {/* Intro text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-3"
        >
          <p className="text-sm uppercase tracking-[0.3em] text-text-secondary font-medium">
            Dengan Memohon Rahmat Allah SWT
          </p>
          <p className="text-text-secondary leading-relaxed max-w-md mx-auto">
            Kami bermaksud menyelenggarakan acara pernikahan kami, yang insya Allah akan dilaksanakan pada:
          </p>
        </motion.div>

        {/* Couple names */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="space-y-4"
        >
          <h1 className="font-display text-6xl sm:text-7xl font-bold text-deep-matcha leading-tight">
            {data.bride_nickname}
          </h1>
          <div className="flex items-center justify-center gap-4">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-matcha-sage" />
            <Heart className="w-6 h-6 text-berry fill-berry" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-matcha-sage" />
          </div>
          <h1 className="font-display text-6xl sm:text-7xl font-bold text-deep-matcha leading-tight">
            {data.groom_nickname}
          </h1>
        </motion.div>

        {/* Date & Location */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="space-y-3"
        >
          <div className="flex items-center justify-center gap-2 text-text-primary">
            <Calendar className="w-5 h-5 text-matcha-sage" />
            <span className="font-display text-xl sm:text-2xl font-semibold">
              {formatDate(data.akad_date)}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2 text-text-secondary">
            <MapPin className="w-4 h-4 text-matcha-sage" />
            <span className="text-base">{data.akad_location}</span>
          </div>
        </motion.div>

        <LeafDivider className="max-w-xs mx-auto" />

        {/* Quote */}
        <motion.blockquote
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="space-y-3 max-w-lg mx-auto"
        >
          <p className="font-display text-lg sm:text-xl italic text-text-secondary leading-relaxed">
            "{data.quote}"
          </p>
          {data.quote_author && (
            <cite className="block text-sm text-berry font-medium not-italic">
              — {data.quote_author} —
            </cite>
          )}
        </motion.blockquote>

        {/* Cover photo */}
        {data.cover_photo_url && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="relative w-full max-w-md mx-auto mt-10"
          >
            <div className="absolute -inset-3 bg-gradient-to-br from-matcha-sage/20 to-berry/20 rounded-[2rem] blur-xl" />
            <div className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-strong">
              <Image
                src={data.cover_photo_url}
                alt="Foto Pasangan"
                width={600}
                height={800}
                className="w-full h-auto object-cover aspect-[3/4]"
                priority
              />
            </div>
            <BotanicalOrnament
              className="absolute -bottom-6 -right-6 w-20 h-20"
              variant="mixed"
              size="lg"
            />
          </motion.div>
        )}
      </div>
    </section>
  );
}