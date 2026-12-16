// components/sections/LoginBrandPanel.tsx
import { loginCopy } from "@/config/login-page";

/** Brand side of the login and sign-up: the website's Essentials photo with the logo and the headline on its clear wall. */
export function LoginBrandPanel() {
  return (
    <section className="relative isolate h-[300px] overflow-hidden bg-[#d9dde6] text-ink lg:sticky lg:top-0 lg:h-dvh lg:min-h-[600px]">
      {/* eslint-disable-next-line @next/next/no-img-element -- website asset outside the portal basePath */}
      <img
        src="/site/banners/home-essentials-3-sm.webp"
        alt="Purificador Acquafy Neo na bancada de uma cozinha"
        className="absolute inset-0 -z-10 size-full object-cover object-[70%_100%] lg:object-[72%_50%]"
      />
      <div className="p-5 lg:p-12">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- website home, outside the portal basePath */}
        <a href="/" aria-label="Acquafy · voltar ao site" className="inline-block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          {/* eslint-disable-next-line @next/next/no-img-element -- website asset outside the portal basePath */}
          <img src="/site/logo-acquafy.svg" alt="Acquafy" width={176} height={29} className="h-auto w-[158px] lg:w-[176px]" />
        </a>
        <h1 className="mt-5 max-lg:max-w-[190px] lg:mt-10 lg:!text-[clamp(32px,3vw,44px)]">
          {loginCopy.headlineLead} <span className="block text-brand">{loginCopy.headlineAccent}</span>
        </h1>
      </div>
    </section>
  );
}
