// components/sections/LoginBrandPanel.tsx
import { PORTUGUESE, type T as Translate } from "@/lib/i18n";
import { loginCopy } from "@/config/login-page";

// The website's current home banners (lib/pages-v2.ts at the repository root), one per family, framed on the product.
const PHOTOS = [
  { src: "home-up", alt: "Neo UP na bancada de uma cozinha", crop: "object-[62%_50%] lg:object-[84%_50%]" },
  { src: "home-essentials", alt: "Neo FIT na bancada, com uma família à mesa ao fundo", crop: "object-[70%_60%] lg:object-[82%_50%]" },
  { src: "home-professional-ultra", alt: "Neo ULTRA na copa de um escritório", crop: "object-[70%_60%] lg:object-[66%_50%]" },
  { src: "home-platinum-infinity", alt: "Neo INFINITY em uma cozinha", crop: "object-[70%_60%] lg:object-[84%_50%]" },
];

/** Brand side of the login and sign-up: the website's photos, one after the other, with the logo and the headline. */
export function LoginBrandPanel({ T = PORTUGUESE.T }: { T?: Translate }) {
  return (
    <section className="relative isolate h-[300px] overflow-hidden bg-[#d9dde6] text-ink lg:sticky lg:top-0 lg:h-dvh lg:min-h-[600px]">
      {PHOTOS.map(({ src, alt, crop }, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- website asset outside the portal basePath
        <img key={src} src={`/site/banners/${src}-sm.webp`} alt={T(alt)} loading={i ? "lazy" : undefined} style={{ animationDelay: `${i * 6}s` }} className={`login-photo absolute inset-0 -z-10 size-full object-cover ${crop}`} />
      ))}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[50%] bg-gradient-to-b from-white/90 to-transparent" />
      <div className="p-5 lg:p-12">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- website home, outside the portal basePath */}
        <a href="/" aria-label={T("Acquafy · voltar ao site")} className="inline-block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          {/* eslint-disable-next-line @next/next/no-img-element -- website asset outside the portal basePath */}
          <img src="/site/logo-acquafy.svg" alt="Acquafy" width={176} height={29} className="h-auto w-[158px] lg:w-[176px]" />
        </a>
        <h1 className="mt-5 max-lg:max-w-[190px] lg:mt-10 lg:!text-[clamp(32px,3vw,44px)]">
          {T(loginCopy.headlineLead)} <span className="block text-brand">{loginCopy.headlineAccent}</span>
        </h1>
      </div>
    </section>
  );
}
