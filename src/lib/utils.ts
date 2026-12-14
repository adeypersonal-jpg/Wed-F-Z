import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, locale = "id-ID") {
  return new Date(date).toLocaleDateString(locale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatTime(date: Date | string, locale = "id-ID") {
  return new Date(date).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function generateWhatsAppMessage(guestName: string, invitationUrl: string) {
  const encodedName = encodeURIComponent(guestName);
  const encodedUrl = encodeURIComponent(invitationUrl);
  return `https://wa.me/?text=Kepada%20Yth.%20${encodedName}%0A%0ADengan%20hormat%2C%20kami%20mengundang%20Bapak%2FIbu%20untuk%20hadir%20pada%20pernikahan%20kami.%0A%0AUndangan%20digital%3A%20${encodedUrl}%0A%0ADiharapkan%20kehadirannya.`;
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}