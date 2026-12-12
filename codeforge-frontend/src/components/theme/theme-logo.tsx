import Image from "next/image";

export default function ThemeLogo({ size, className }: { size: number; className?: string }) {
  return (
    <>
      <Image data-cf-logo="dark" className={className} src="/logo-dark.svg" alt="" width={size} height={size} />
      <Image data-cf-logo="light" className={className} src="/logo-light.svg" alt="" width={size} height={size} />
    </>
  );
}
