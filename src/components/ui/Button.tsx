import { ReactNode, ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
  icon?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  children,
  icon,
  className,
  ...props
}: ButtonProps) {
  const baseStyles = "inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-deep-matcha text-text-on-matcha hover:bg-matcha-sage-dark focus-visible:ring-deep-matcha shadow-soft hover:shadow-medium",
    secondary: "bg-creamy-oat-dark text-text-primary border border-border-medium hover:bg-creamy-oat-darker focus-visible:ring-matcha-sage shadow-soft",
    accent: "bg-berry text-text-on-berry hover:bg-berry-dark focus-visible:ring-berry shadow-soft hover:shadow-medium",
    ghost: "text-text-secondary hover:text-text-primary hover:bg-creamy-oat-darker focus-visible:ring-matcha-sage",
    outline: "border-2 border-matcha-sage text-deep-matcha hover:bg-matcha-sage hover:text-text-on-matcha focus-visible:ring-matcha-sage",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}