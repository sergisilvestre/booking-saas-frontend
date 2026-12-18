import type { Metadata } from "next";
import DeleteAccountDoc from "./DeleteAccountDoc";

export const metadata: Metadata = { title: "Delete your Booking account" };

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const p = await params;
  const raw = p.lang;
  const lang = raw === "es" || raw === "ca" ? raw : "en";
  return <DeleteAccountDoc initial={lang} home={`/${raw}`} />;
}
