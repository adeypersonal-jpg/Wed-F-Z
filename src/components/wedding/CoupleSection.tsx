"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import type { WeddingData } from "@/lib/supabase/types";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";

interface CoupleSectionProps {
  data: WeddingData;
}

export function CoupleSection({ data }: CoupleSectionProps) {
  const brideClassName = "Putri dari";
  const groomClassName = "Putra dari";

  return (
    <section className="section bg-creamy-oat">
      <div className="container">
        <SectionTitle
          title="Mempelai"
          subtitle="Assalamu'alaikum Warahmatullahi Wabarakatuh"
          description="Dengan rahmat Allah SWT, kami mengundang Anda untuk menyaksikan hari bahagia kami"
        />

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 max-w-4xl mx-auto mt-12">
          {/* Bride Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card className="overflow-hidden h-full">
              <div className="relative aspect-[4/5] overflow-hidden">
                {data.bride_photo_url ? (
                  <Image
                    src={data.bride_photo_url}
                    alt={data.bride_name}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-creamy-oat-dark to-creamy-oat flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <Heart className="w-16 h-16 mx-auto text-matcha-sage/30" />
                      <p className="text-text-muted text-sm">Foto Mempelai Wanita</p>
                    </div>
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-xs font-semibold text-deep-matcha shadow-soft">
                    <span className="w-2 h-2 rounded-full bg-berry" />
                    Mempelai Wanita
                  </span>
                </div>
              </div>
              <div className="p-6 sm:p-8 text-center space-y-3">
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-deep-matcha">
                  {data.bride_name}
                </h3>
                <div className="space-y-1">
                  <p className="text-sm text-text-muted uppercase tracking-wider">
                    {brideClassName}
                  </p>
                  <p className="text-base text-text-secondary leading-relaxed">
                    {data.bride_father} & {data.bride_mother}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Groom Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card className="overflow-hidden h-full">
              <div className="relative aspect-[4/5] overflow-hidden">
                {data.groom_photo_url ? (
                  <Image
                    src={data.groom_photo_url}
                    alt={data.groom_name}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-creamy-oat-dark to-creamy-oat flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <Heart className="w-16 h-16 mx-auto text-matcha-sage/30" />
                      <p className="text-text-muted text-sm">Foto Mempelai Pria</p>
                    </div>
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-xs font-semibold text-deep-matcha shadow-soft">
                    <span className="w-2 h-2 rounded-full bg-matcha-sage" />
                    Mempelai Pria
                  </span>
                </div>
              </div>
              <div className="p-6 sm:p-8 text-center space-y-3">
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-deep-matcha">
                  {data.groom_name}
                </h3>
                <div className="space-y-1">
                  <p className="text-sm text-text-muted uppercase tracking-wider">
                    {groomClassName}
                  </p>
                  <p className="text-base text-text-secondary leading-relaxed">
                    {data.groom_father} & {data.groom_mother}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}