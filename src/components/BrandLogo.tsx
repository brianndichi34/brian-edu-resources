import Image from "next/image";

export function BrandLogo({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  return <Image src={compact ? "/brand/brian-tech-education-app-icon.svg" : "/brand/brian-tech-education-logo.svg"} alt="BRIAN TECH EDUCATION · BRIAN EDU RESOURCES" width={compact ? 42 : 220} height={compact ? 42 : 70} priority unoptimized className={compact ? "h-10 w-10 object-contain" : `h-12 w-auto object-contain ${dark ? "brightness-0 invert" : ""}`} />;
}
