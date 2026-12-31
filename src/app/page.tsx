import type { Metadata } from "next";
import { content } from "@/config/content";
import { GiftQuest } from "@/features/GiftQuest";

const { title, description } = content.meta;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "uk_UA" },
};

export default function Home() {
  return <GiftQuest />;
}
