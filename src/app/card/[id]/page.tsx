import type { Metadata } from "next";
import Image from "next/image";
import { Scene } from "@/components/Scene";
import { allCardIds, parseCardId } from "@/config/cards";
import { content } from "@/config/content";
import { GIFTS } from "@/config/gifts";

export const dynamicParams = false;
export const generateStaticParams = () => allCardIds().map((id) => ({ id }));

const picture = (id: string) => `${process.env.NEXT_PUBLIC_BASE_PATH}/gift-card/${id}.jpg`;

/** Where the guest's phone or browser can't send a picture, it sends this page, and Telegram shows the card. */
export async function generateMetadata({ params }: PageProps<"/card/[id]">): Promise<Metadata> {
  const image = `${process.env.SITE_URL ?? ""}${picture((await params).id)}`;
  // Doesn't repeat the picture: Telegram shows both.
  const title = content.points.link;
  return {
    title,
    robots: { index: false },
    openGraph: { title, type: "website", locale: "uk_UA", images: [{ url: image, width: 1080, height: 1350, type: "image/jpeg" }] },
    twitter: { card: "summary_large_image", title, images: [image] },
  };
}

export default async function CardPage({ params }: PageProps<"/card/[id]">) {
  const { id } = await params;
  return (
    <>
      <Scene />
      <main className="flex min-h-svh items-center justify-center p-4">
        <Image
          src={picture(id)}
          alt={GIFTS[parseCardId(id).gift].title}
          width={1080}
          height={1350}
          loading="eager"
          className="h-auto max-h-[94svh] w-auto max-w-full rounded-sheet shadow-sheet"
        />
      </main>
    </>
  );
}
