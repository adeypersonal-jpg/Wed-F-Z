"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import type { WeddingData } from "@/lib/supabase/types";
import { LeafDivider } from "@/components/ui/BotanicalOrnament";

interface FooterProps {
  data: WeddingData;
}

export function Footer({ data }: FooterProps) {
  return (
    <footer className="relative bg-deep-matcha text-text-on-matcha py-16 overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-matcha-sage rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-berry rounded-full blur-3xl" />
      </div>

      <div className="container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-6 max-w-2xl mx-auto"
        >
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.3em] text-creamy-oat/70">
              Turut Mengundang
            </p>
            <p className="text-creamy-oat/90 leading-relaxed">
              Merupakan suatu kehormatan dan kebahagiaan bagi kami beserta keluarga besar,
              apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada kedua mempelai.
            </p>
          </div>

          <LeafDivider className="max-w-xs mx-auto [&>div]:bg-gradient-to-r [&>div]:from-creamy-oat/30 [&>div]:to-transparent" />

          <div className="space-y-2">
            <p className="font-display text-3xl sm:text-4xl font-bold">
              {data.bride_nickname} & {data.groom_nickname}
            </p>
            <p className="text-sm text-creamy-oat/70">
              Beserta keluarga besar kedua mempelai
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-lg text-creamy-oat">
              Wassalamu'alaikum Warahmatullahi Wabarakatuh
            </p>
            <div className="flex items-center justify-center gap-2 text-creamy-oat/70 text-sm">
              <Heart className="w-4 h-4 fill-berry text-berry" />
              <span>Kami yang berbahagia</span>
              <Heart className="w-4 h-4 fill-berry text-berry" />
            </div>
          </div>

          <div className="pt-8 border-t border-creamy-oat/20">
            <p className="text-xs text-creamy-oat/50">
              Undangan digital dibuat dengan cinta • Matcha Strawberry Theme
            </p>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}