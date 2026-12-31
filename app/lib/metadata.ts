import type { Metadata } from "next";

export const siteUrl = "https://dystekt.band";

const bandImage = {
  url: "/media/dystekt-social-preview.jpg",
  width: 1200,
  height: 630,
  alt: "Dystekt — melodic death metal from Cologne",
};

export function pageMetadata({
  path, title, description, socialTitle = title, image = bandImage,
}: {
  path: string;
  title: string;
  description: string;
  socialTitle?: string;
  image?: typeof bandImage;
}): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: "Dystekt",
      title: socialTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}
