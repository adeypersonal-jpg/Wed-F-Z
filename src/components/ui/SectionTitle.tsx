import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LeafDivider } from "@/components/ui/BotanicalOrnament";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  description?: string;
  className?: string;
  icon?: ReactNode;
  align?: "left" | "center" | "right";
}

export function SectionTitle({
  title,
  subtitle,
  description,
  className,
  icon,
  align = "center",
}: SectionTitleProps) {
  const alignClasses = {
    left: "text-left items-start",
    center: "text-center items-center",
    right: "text-right items-end",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className={cn("flex flex-col gap-3 max-w-2xl mx-auto", alignClasses[align], className)}
    >
      {subtitle && (
        <p className="text-sm uppercase tracking-[0.25em] text-berry font-semibold">
          {subtitle}
        </p>
      )}
      <div className="flex items-center gap-3">
        {icon}
        <h2 className="font-display text-4xl sm:text-5xl font-bold text-deep-matcha">
          {title}
        </h2>
      </div>
      {description && (
        <p className="text-text-secondary leading-relaxed">
          {description}
        </p>
      )}
      <LeafDivider className={cn(align === "left" ? "justify-start" : align === "center" ? "justify-center" : "justify-end", "w-full max-w-[200px]")} />
    </motion.div>
  );
}