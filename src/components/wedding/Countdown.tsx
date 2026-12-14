"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";

interface CountdownProps {
  targetDate: string;
  className?: string;
}

function getTimeRemaining(targetDate: string) {
  const total = Date.parse(targetDate) - Date.now();
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const seconds = Math.floor((total / 1000) % 60);

  return {
    days: total > 0 ? days : 0,
    hours: total > 0 ? hours : 0,
    minutes: total > 0 ? minutes : 0,
    seconds: total > 0 ? seconds : 0,
    total,
  };
}

function padZero(num: number) {
  return num.toString().padStart(2, "0");
}

export function Countdown({ targetDate, className }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(targetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const units = [
    { label: "Hari", value: timeLeft.days },
    { label: "Jam", value: timeLeft.hours },
    { label: "Menit", value: timeLeft.minutes },
    { label: "Detik", value: timeLeft.seconds },
  ];

  if (timeLeft.total <= 0) {
    return (
      <div className={className}>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center font-display text-2xl text-berry"
        >
          Hari yang dinanti telah tiba!
        </motion.p>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-md mx-auto">
        {units.map((unit, index) => (
          <motion.div
            key={unit.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
          >
            <Card className="text-center p-4 sm:p-5 bg-gradient-to-b from-white to-creamy-oat">
              <div className="font-display text-3xl sm:text-4xl font-bold text-deep-matcha">
                {padZero(unit.value)}
              </div>
              <div className="text-xs sm:text-sm text-text-secondary font-medium mt-1 uppercase tracking-wider">
                {unit.label}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}