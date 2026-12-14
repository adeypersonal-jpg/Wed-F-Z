import { getAllData } from "@/lib/data";
import InvitationClient from "@/components/wedding/InvitationClient";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ to?: string | string[] }>;
}) {
  const { weddingData, galleryImages, giftAccounts, shippingAddresses } = await getAllData();
  const params = await searchParams;
  const rawTo = Array.isArray(params.to) ? params.to[0] : params.to;
  const guestName = rawTo ? decodeURIComponent(rawTo).replace(/\+/g, " ") : "";

  return (
    <InvitationClient
      data={weddingData}
      galleryImages={galleryImages}
      giftAccounts={giftAccounts}
      shippingAddresses={shippingAddresses}
      guestName={guestName}
    />
  );
}
