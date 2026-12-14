import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  variant?: "default" | "elevated" | "bordered";
}

export function Card({
  children,
  className,
  hover = true,
  variant = "default",
}: CardProps) {
  const baseStyles = "bg-white rounded-xl overflow-hidden transition-all duration-300";

  const variants = {
    default: "border border-border-light shadow-soft",
    elevated: "shadow-medium border border-border-light",
    bordered: "border-2 border-matcha-sage/20 shadow-soft",
  };

  const hoverStyles = hover ? "hover:shadow-medium hover:-translate-y-0.5" : "";

  return (
    <div className={cn(baseStyles, variants[variant], hoverStyles, className)}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("px-6 py-4 border-b border-border-light", className)}>
      {children}
    </div>
  );
}

export function CardContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("px-6 py-4", className)}>{children}</div>;
}

export function CardFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("px-6 py-4 bg-creamy-oat-dark/50 border-t border-border-light", className)}>
      {children}
    </div>
  );
}