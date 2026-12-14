"use client";

import { motion } from "framer-motion";
import { Coffee, Heart, Gem, Infinity as InfinityIcon } from "lucide-react";
import type { WeddingData, LoveStoryItem } from "@/lib/supabase/types";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";

interface LoveStorySectionProps {
  data: WeddingData;
}

const iconMap: Record<string, React.ReactNode> = {
  coffee: <Coffee className="w-5 h-5" />,
  heart: <Heart className="w-5 h-5" />,
  gem: <Gem className="w-5 h-5" />,
  infinity: <InfinityIcon className="w-5 h-5" />,
  default: <Heart className="w-5 h-5" />,
};

export function componentIcon(icon: string) {
  return iconMap[icon] || iconMap.default;
}

export function LoveStorySection({ data }: LoveStorySectionProps) {
  const storyItems = [...(data.love_story ?? [])].sort((a, b) => a.display_order - b.display_order);

  if (storyItems.length === 0) {
    return null;
  }

  return (
    <section className="section bg-creamy-oat">
      <div className="container">
        <SectionTitle
          title="Love Story"
          subtitle="Perjalanan Cinta"
          description="Setiap kisah cinta indah dimulai dengan sebuah pertemuan. Berikut adalah perjalanan kami menuju hari bahagia."
        />

        <div className="relative max-w-3xl mx-auto mt-16">
          {/* Timeline line */}
          <div className="absolute left-6 sm:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-matcha-sage via-berry to-matcha-sage transform sm:-translate-x-1/2" />

          <div className="space-y-12 sm:space-y-16">
            {storyItems.map((item, index) => {
              const isEven = index % 2 === 0;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className={`relative flex items-start gap-4 sm:gap-8 ${
                    isEven ? "sm:flex-row" : "sm:flex-row-reverse"
                  }`}
                >
                  {/* Timeline dot */}
                  <div className="relative z-10 flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-matcha-sage to-deep-matcha text-white flex items-center justify-center shadow-medium border-4 border-creamy-oat">
                      {componentIcon(item.icon)}
                    </div>
                  </div>

                  {/* Card */}
                  <div className={`flex-1 ${isEven ? "sm:text-left" : "sm:text-right"}`}>
                    <Card className="p-6 sm:p-8">
                      <div className={`flex ${isEven ? "sm:flex-row" : "sm:flex-row-reverse"} flex-col gap-2 sm:gap-4 items-start sm:items-center justify-between mb-3`}>
                        <span className="inline-flex px-3 py-1 bg-creamy-oat-dark text-deep-matcha text-xs font-semibold uppercase tracking-wider rounded-full">
                          {item.date}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-deep-matcha mb-3">
                        {item.title}
                      </h3>
                      <p className="text-text-secondary leading-relaxed">
                        {item.description}
                      </p>
                    </Card>
                  </div>

                  {/* Spacer for desktop */}
                  <div className="hidden sm:block flex-1" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}