import Image from "next/image";

type LogoSurface = "light" | "dark" | "theme";

type CyntaxLogoProps = {
  surface?: LogoSurface;
  className?: string;
  priority?: boolean;
};

/** Corporate wordmark. The theme variant follows next-themes' root class. */
export default function CyntaxLogo({
  surface = "dark",
  className = "",
  priority = false,
}: CyntaxLogoProps) {
  return (
    <span className={`cyntax-logo cyntax-logo--${surface} ${className}`}>
      {surface !== "dark" && (
        <Image
          src="/logo/cyntax-wordmark-on-light.svg"
          alt="Cyntax Inc."
          width={832}
          height={165}
          className="cyntax-logo-on-light"
          unoptimized
          loading="eager"
        />
      )}
      {surface !== "light" && (
        <Image
          src="/logo/cyntax-wordmark-on-dark.svg"
          alt="Cyntax Inc."
          width={832}
          height={165}
          className="cyntax-logo-on-dark"
          unoptimized
          loading={priority || surface === "theme" ? "eager" : undefined}
        />
      )}
    </span>
  );
}
