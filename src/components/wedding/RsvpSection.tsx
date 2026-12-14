"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle, XCircle, Send, Users, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { Rsvp } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";

const rsvpSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(100, "Nama terlalu panjang"),
  attendance: z.enum(["hadir", "tidak_hadir"], {
    message: "Pilih konfirmasi kehadiran",
  } as const),
  guest_count: z.number().min(1).max(10),
  message: z.string().min(1, "Ucapan wajib diisi").max(500, "Ucapan terlalu panjang (maks 500 karakter)"),
});

type RsvpFormData = z.infer<typeof rsvpSchema>;

interface RsvpSectionProps {
  weddingId: string;
  guestName?: string;
}

export function RsvpSection({ weddingId, guestName }: RsvpSectionProps) {
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<RsvpFormData>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      name: guestName || "",
      attendance: "hadir",
      guest_count: 1,
      message: "",
    },
  });

  const attendanceValue = watch("attendance");

  useEffect(() => {
    fetchRsvps();
  }, []);

  const fetchRsvps = async () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();
    setIsLoading(true);
    const { data, error } = await supabase
      .from("rsvp")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data) {
      setRsvps(data as Rsvp[]);
    }
    setIsLoading(false);
  };

  const onSubmit = async (formData: RsvpFormData) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          attendance: formData.attendance,
          guest_count: formData.guest_count,
          message: formData.message.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error || "Gagal mengirim ucapan.");
      }
      const data = (await res.json()) as Rsvp;
      setRsvps((prev) => [data, ...prev]);
      setSubmitSuccess(true);
      reset();
      setTimeout(() => {
        setSubmitSuccess(false);
        setShowForm(false);
      }, 3000);
      fetchRsvps();
    } catch {
      setSubmitError(
        "Maaf, ucapan belum bisa terkirim saat ini. Silakan coba lagi beberapa saat."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const hadirCount = rsvps.filter((r) => r.attendance === "hadir").length;
  const tidakHadirCount = rsvps.filter((r) => r.attendance === "tidak_hadir").length;
  const totalGuests = rsvps
    .filter((r) => r.attendance === "hadir")
    .reduce((sum, r) => sum + r.guest_count, 0);

  return (
    <section className="section bg-creamy-oat">
      <div className="container max-w-3xl">
        <SectionTitle
          title="RSVP & Ucapan"
          subtitle="Konfirmasi Kehadiran"
          description="Kami akan sangat senang jika Anda dapat hadir. Mohon konfirmasikan kehadiran Anda dan sampaikan doa restu untuk kami."
        />

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-3 gap-3 sm:gap-4 mt-10 mb-8"
        >
          <Card className="text-center p-4">
            <div className="flex items-center justify-center gap-1 text-matcha-sage mb-1">
              <CheckCircle className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Hadir</span>
            </div>
            <p className="font-display text-2xl font-bold text-deep-matcha">{hadirCount}</p>
          </Card>
          <Card className="text-center p-4">
            <div className="flex items-center justify-center gap-1 text-berry mb-1">
              <Users className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Tamu</span>
            </div>
            <p className="font-display text-2xl font-bold text-deep-matcha">{totalGuests}</p>
          </Card>
          <Card className="text-center p-4">
            <div className="flex items-center justify-center gap-1 text-text-muted mb-1">
              <XCircle className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Berhalangan</span>
            </div>
            <p className="font-display text-2xl font-bold text-text-secondary">{tidakHadirCount}</p>
          </Card>
        </motion.div>

        {/* RSVP Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card>
                <CardContent className="p-6 sm:p-8">
                  {submitSuccess ? (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-center py-8"
                    >
                      <CheckCircle className="w-16 h-16 text-matcha-sage mx-auto mb-4" />
                      <h3 className="font-display text-2xl font-bold text-deep-matcha mb-2">
                        Terima Kasih!
                      </h3>
                      <p className="text-text-secondary">
                        Konfirmasi dan ucapan Anda telah terkirim. Kami tunggu kehadirannya!
                      </p>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                      <Input
                        label="Nama Lengkap"
                        placeholder="Masukkan nama Anda"
                        error={errors.name?.message}
                        {...register("name")}
                      />

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-text-secondary">
                          Konfirmasi Kehadiran
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setValue("attendance", "hadir")}
                            className={cn(
                              "flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all",
                              attendanceValue === "hadir"
                                ? "border-matcha-sage bg-matcha-sage/10 text-deep-matcha"
                                : "border-border-medium bg-white text-text-secondary hover:border-matcha-sage/50"
                            )}
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span className="font-medium">Hadir</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setValue("attendance", "tidak_hadir")}
                            className={cn(
                              "flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all",
                              attendanceValue === "tidak_hadir"
                                ? "border-berry bg-berry/10 text-berry"
                                : "border-border-medium bg-white text-text-secondary hover:border-berry/50"
                            )}
                          >
                            <XCircle className="w-4 h-4" />
                            <span className="font-medium">Berhalangan</span>
                          </button>
                        </div>
                        {errors.attendance && (
                          <p className="text-sm text-error">{errors.attendance.message}</p>
                        )}
                      </div>

                      {attendanceValue === "hadir" && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                        >
                          <Input
                            label="Jumlah Tamu yang Hadir (termasuk Anda)"
                            type="number"
                            min={1}
                            max={10}
                            error={errors.guest_count?.message}
                            {...register("guest_count", { valueAsNumber: true })}
                          />
                        </motion.div>
                      )}

                      <Textarea
                        label="Ucapan & Doa"
                        placeholder="Tuliskan ucapan selamat dan doa untuk mempelai..."
                        rows={4}
                        error={errors.message?.message}
                        {...register("message")}
                      />

                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        icon={<Send className="w-5 h-5" />}
                        disabled={isSubmitting}
                        className="w-full"
                      >
                        {isSubmitting ? "Mengirim..." : "Kirim Konfirmasi & Ucapan"}
                      </Button>

                      {submitError && (
                        <p className="text-sm text-error text-center" role="alert">
                          {submitError}
                        </p>
                      )}
                    </form>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* RSVP List */}
        <div className="mt-10 space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle className="w-5 h-5 text-matcha-sage" />
            <h3 className="font-display text-xl font-bold text-deep-matcha">
              Ucapan & Doa dari Tamu
            </h3>
            <span className="text-sm text-text-muted">({rsvps.length})</span>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-matcha-sage/30 border-t-matcha-sage rounded-full animate-spin" />
              <p className="text-sm text-text-muted mt-3">Memuat ucapan...</p>
            </div>
          ) : rsvps.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <MessageCircle className="w-12 h-12 text-text-muted/30 mx-auto mb-3" />
                <p className="text-text-secondary">Belum ada ucapan. Jadilah yang pertama memberikan doa!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-matcha-sage/30 scrollbar-track-transparent">
              {rsvps.map((rsvp, index) => (
                <motion.div
                  key={rsvp.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-matcha-sage to-deep-matcha text-white flex items-center justify-center font-display font-bold">
                          {rsvp.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-text-primary">{rsvp.name}</p>
                          <p className="text-xs text-text-muted">
                            {formatDate(rsvp.created_at)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold",
                          rsvp.attendance === "hadir"
                            ? "bg-matcha-sage/10 text-deep-matcha"
                            : "bg-berry/10 text-berry"
                        )}
                      >
                        {rsvp.attendance === "hadir" ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Hadir{rsvp.guest_count > 1 ? ` (${rsvp.guest_count})` : ""}
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" />
                            Berhalangan
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-text-secondary text-sm leading-relaxed pl-[52px]">
                      {rsvp.message}
                    </p>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {!showForm && (
          <div className="text-center mt-6">
            <Button
              variant="secondary"
              onClick={() => setShowForm(true)}
            >
              Kirim Ucapan Lain
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}