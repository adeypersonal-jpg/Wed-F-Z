"use client";

import { motion } from "framer-motion";
import { Calendar, MapPin, Navigation, CalendarPlus, Landmark, Heart } from "lucide-react";
import type { WeddingData } from "@/lib/supabase/types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { formatDate } from "@/lib/utils";

interface EventsSectionProps {
  data: WeddingData;
}

function generateCalendarLink(
  title: string,
  description: string,
  location: string,
  startDate: string,
  durationHours = 2
): string {
  const start = new Date(startDate);
  const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);

  const formatDateForGoogle = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  };

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${formatDateForGoogle(start)}/${formatDateForGoogle(end)}`,
    details: description,
    location: location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function EventCard({
  title,
  date,
  time,
  location,
  address,
  mapsLink,
  icon,
  gradient,
  delay = 0,
}: {
  title: string;
  date: string;
  time: string;
  location: string;
  address: string;
  mapsLink: string;
  icon: React.ReactNode;
  gradient: string;
  delay?: number;
}) {
  const calendarLink = generateCalendarLink(
    title,
    `Pernikahan ${title}`,
    `${location}, ${address}`,
    date
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.6 }}
    >
      <Card className="overflow-hidden">
        {/* Card Header */}
        <div className={`bg-gradient-to-r ${gradient} px-6 py-6 text-white`}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              {icon}
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold">{title}</h3>
              <p className="text-white/80 text-sm">{formatDate(date)}</p>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-matcha-sage mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-text-primary">{formatDate(date)}</p>
              <p className="text-sm text-text-secondary">{time}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-matcha-sage mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-text-primary">{location}</p>
              <p className="text-sm text-text-secondary leading-relaxed">{address}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              variant="primary"
              size="sm"
              icon={<Navigation className="w-4 h-4" />}
              onClick={() => window.open(mapsLink, "_blank")}
              className="flex-1"
            >
              Buka Google Maps
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<CalendarPlus className="w-4 h-4" />}
              onClick={() => window.open(calendarLink, "_blank")}
              className="flex-1"
            >
              Simpan ke Kalender
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function EventsSection({ data }: EventsSectionProps) {
  return (
    <section className="section bg-gradient-to-b from-creamy-oat-dark to-creamy-oat">
      <div className="container">
        <SectionTitle
          title="Rangkaian Acara"
          subtitle="Waktu & Tempat"
          description="Kami berharap Anda dapat hadir menyaksikan momen bahagia kami pada waktu dan tempat berikut"
        />

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto mt-12">
          <EventCard
            title="Akad Nikah"
            date={data.akad_date}
            time={data.akad_time}
            location={data.akad_location}
            address={data.akad_address}
            mapsLink={data.akad_maps_link}
            icon={<Landmark className="w-6 h-6 text-white" />}
            gradient="from-deep-matcha to-matcha-sage-dark"
            delay={0}
          />
          <EventCard
            title="Resepsi"
            date={data.reception_date}
            time={data.reception_time}
            location={data.reception_location}
            address={data.reception_address}
            mapsLink={data.reception_maps_link}
            icon={<Heart className="w-6 h-6 text-white" />}
            gradient="from-berry to-berry-dark"
            delay={0.15}
          />
        </div>

        {/* Note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm text-text-muted mt-8 max-w-md mx-auto"
        >
          Mohon hadir tepat waktu. Dress code: Semi formal. Terima kasih atas kehadiran Anda.
        </motion.p>
      </div>
    </section>
  );
}