"use client";

import { cn } from "@/lib/utils";

interface BotanicalOrnamentProps {
  className?: string;
  variant?: "matcha" | "strawberry" | "mixed";
  size?: "sm" | "md" | "lg";
}

export function BotanicalOrnament({
  className,
  variant = "mixed",
  size = "md",
}: BotanicalOrnamentProps) {
  const sizes = {
    sm: "w-8 h-8",
    md: "w-16 h-16",
    lg: "w-24 h-24",
  };

  const strokeWidth = size === "sm" ? 2 : size === "md" ? 1.5 : 1.2;

  return (
    <svg
      viewBox="0 0 100 100"
      className={cn(sizes[size], className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Matcha leaf */}
      {(variant === "matcha" || variant === "mixed") && (
        <g className="origin-bottom-left">
          <path
            d="M20 80 C25 60, 35 40, 50 25 C55 45, 50 65, 35 75 C30 78, 25 80, 20 80 Z"
            stroke="var(--color-matcha-sage)"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M25 75 C35 60, 45 45, 48 28"
            stroke="var(--color-matcha-sage)"
            strokeWidth={strokeWidth * 0.7}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M30 65 C35 60, 40 55, 43 50"
            stroke="var(--color-matcha-sage)"
            strokeWidth={strokeWidth * 0.5}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Strawberry */}
      {(variant === "strawberry" || variant === "mixed") && (
        <g>
          <path
            d="M60 35 C55 30, 50 28, 45 30 C40 32, 45 40, 55 48 C65 56, 75 52, 78 42 C80 36, 75 32, 70 30"
            stroke="var(--color-berry)"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
          />
          {/* Strawberry leaves */}
          <path
            d="M55 30 C55 25, 50 22, 45 25 C50 28, 53 30, 55 30"
            stroke="var(--color-matcha-sage)"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M58 32 C58 27, 55 24, 52 25"
            stroke="var(--color-matcha-sage)"
            strokeWidth={strokeWidth * 0.8}
            fill="none"
            strokeLinecap="round"
          />
          {/* Seeds */}
          <circle cx="55" cy="38" r="1" fill="var(--color-berry)" opacity="0.6" />
          <circle cx="62" cy="42" r="1" fill="var(--color-berry)" opacity="0.6" />
          <circle cx="58" cy="46" r="1" fill="var(--color-berry)" opacity="0.6" />
          <circle cx="66" cy="38" r="1" fill="var(--color-berry)" opacity="0.6" />
        </g>
      )}

      {/* Small berries/flowers */}
      <circle cx="35" cy="35" r="2" fill="var(--color-soft-strawberry)" opacity="0.7" />
      <circle cx="75" cy="70" r="1.5" fill="var(--color-soft-strawberry)" opacity="0.5" />
      <circle cx="25" cy="55" r="1.5" fill="var(--color-matcha-sage-light)" opacity="0.5" />
    </svg>
  );
}

export function LeafDivider({
  className,
}: {
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        className="text-matcha-sage"
      >
        <path
          d="M6 18 C8 14, 10 10, 14 6 C15 10, 13 15, 9 17 C8 17.5, 7 18, 6 18 Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-r from-matcha-sage/50 to-transparent" />
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        className="text-berry"
      >
        <path
          d="M12 21 C12 21, 4 15, 4 9 C4 5, 7 3, 10 3 C11 3, 12 3.5, 12 3.5 C12 3.5, 13 3, 14 3 C17 3, 20 5, 20 9 C20 15, 12 21, 12 21 Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-matcha-sage/50 to-transparent" />
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        className="text-matcha-sage"
        style={{ transform: "scaleX(-1)" }}
      >
        <path
          d="M6 18 C8 14, 10 10, 14 6 C15 10, 13 15, 9 17 C8 17.5, 7 18, 6 18 Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}