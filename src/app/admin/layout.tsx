import type { Metadata } from "next";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Admin — Panel Kontrol Undangan",
  description: "Kelola isi undangan pernikahan Matcha Strawberry.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-creamy-oat text-text-primary">
      {children}
      <Toaster position="top-center" richColors closeButton />
    </div>
  );
}
