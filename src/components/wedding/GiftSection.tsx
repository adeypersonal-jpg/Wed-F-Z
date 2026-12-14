"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Gift, MapPin, Phone, ExternalLink } from "lucide-react";
import type { GiftAccount, ShippingAddress } from "@/lib/supabase/types";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cn } from "@/lib/utils";

interface GiftSectionProps {
  gifts: GiftAccount[];
  addresses: ShippingAddress[];
}

function GiftCard({ gift }: { gift: GiftAccount }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(gift.account_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = gift.account_number;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <Card className="h-full flex flex-col">
        <CardContent className="p-6 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                gift.type === "bank"
                  ? "bg-matcha-sage/10 text-deep-matcha"
                  : "bg-berry/10 text-berry"
              )}
            >
              {gift.bank_name}
            </span>
            <span className="text-xs text-text-muted uppercase tracking-wider">
              {gift.type === "bank" ? "Bank" : "E-Wallet"}
            </span>
          </div>

          <div className="space-y-2 flex-1">
            <p className="text-sm text-text-secondary">A.n. {gift.account_name}</p>
            <p className="font-mono text-xl sm:text-2xl font-bold text-text-primary tracking-wider">
              {gift.account_number}
            </p>
          </div>

          <Button
            variant={copied ? "accent" : "primary"}
            size="sm"
            icon={copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            onClick={handleCopy}
            className={cn("w-full mt-4 transition-all", copied && "bg-matcha-sage")}
          >
            {copied ? "Berhasil Disalin!" : "Salin Nomor"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function GiftSection({ gifts, addresses }: GiftSectionProps) {
  const activeGifts = gifts.filter((g) => g.is_active).sort((a, b) => a.display_order - b.display_order);
  const defaultAddress = addresses.find((a) => a.is_default) || addresses[0];

  if (activeGifts.length === 0 && addresses.length === 0) {
    return null;
  }

  return (
    <section className="section bg-gradient-to-b from-creamy-oat-dark to-creamy-oat">
      <div className="container">
        <SectionTitle
          title="Wedding Gift"
          subtitle="Amplop Digital"
          description="Doa restu Anda adalah hadiah terindah bagi kami. Namun jika berkenan memberikan tanda kasih, kami sediakan amplop digital berikut:"
        />

        {activeGifts.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-5xl mx-auto mt-12">
            {activeGifts.map((gift) => (
              <GiftCard key={gift.id} gift={gift} />
            ))}
          </div>
        )}

        {defaultAddress && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="max-w-2xl mx-auto mt-10"
          >
            <Card>
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-berry to-berry-dark text-white flex items-center justify-center flex-shrink-0">
                    <Gift className="w-6 h-6" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-deep-matcha">
                        Kirim Kado Fisik
                      </h3>
                      <p className="text-sm text-text-muted">
                        Jika Anda ingin mengirimkan kado secara langsung:
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="font-medium text-text-primary">{defaultAddress.name}</p>
                      <div className="flex items-start gap-2 text-sm text-text-secondary">
                        <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-matcha-sage" />
                        <p className="leading-relaxed">{defaultAddress.address}</p>
                      </div>
                      {defaultAddress.phone && (
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                          <Phone className="w-4 h-4 text-matcha-sage" />
                          <a
                            href={`https://wa.me/${defaultAddress.phone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-berry transition-colors inline-flex items-center gap-1"
                          >
                            {defaultAddress.phone}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Copy className="w-4 h-4" />}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            `${defaultAddress.name}\n${defaultAddress.address}\n${defaultAddress.phone}`
                          );
                        } catch {}
                      }}
                    >
                      Salin Alamat
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm text-text-muted mt-8 max-w-md mx-auto"
        >
          Terima kasih atas kebaikan dan kemurahan hati Anda. Semoga Allah SWT membalas dengan berlimpah.
        </motion.p>
      </div>
    </section>
  );
}