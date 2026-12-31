import type { Metadata } from "next";
import { PointsCard } from "@/components/PointsCard";
import { Scene } from "@/components/Scene";
import { content } from "@/config/content";
import { GIFTS } from "@/config/gifts";

export const dynamicParams = false;

/** One page for every possible number of looks. */
export const generateStaticParams = () => GIFTS.map((_, index) => ({ peeks: String(index + 1) }));

/** The link in the guest's message leads here; Telegram shows its picture right in the chat. */
export async function generateMetadata({ params }: PageProps<"/points/[peeks]">): Promise<Metadata> {
  const { peeks } = await params;
  const title = `${content.points.amount} ${content.points.to}`;
  const description = content.points.total(Number(peeks));
  const image = `${process.env.SITE_URL ?? ""}${process.env.NEXT_PUBLIC_BASE_PATH}/points-card/${peeks}.png`;
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, type: "website", locale: "uk_UA", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function PointsPage({ params }: PageProps<"/points/[peeks]">) {
  const { peeks } = await params;
  return (
    <>
      <Scene />
      <main className="relative flex min-h-svh items-center justify-center px-6">
        <PointsCard total={Number(peeks)} />
      </main>
    </>
  );
}
