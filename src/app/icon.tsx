import { ImageResponse } from "next/og";
import { IconArt } from "@/lib/icon-art";

const SIZES = [32, 192, 512];

export function generateImageMetadata() {
  return SIZES.map((s) => ({ id: String(s), contentType: "image/png", size: { width: s, height: s } }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const size = Number(await id);
  return new ImageResponse(<IconArt size={size} rounded={size < 100} />, { width: size, height: size });
}
