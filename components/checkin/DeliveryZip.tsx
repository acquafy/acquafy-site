"use client";

import { useRef, useState } from "react";
import { findZip, tidyZip, zipComplete, zipMayGrow, zipPlace, type ZipAddress } from "./zip";

/** "Enter Delivery ZIP", right above the prices (Tesla): one field; the address comes from the code and goes to the order form. */
export default function DeliveryZip({ lang, lb, onAddress }: {
  lang: string;
  lb: { cepTitle: string; cepNaoEncontrado: string; erroCep: string };
  onAddress: (address: ZipAddress | null) => void;
}) {
  const [code, setCode] = useState("");
  const [place, setPlace] = useState("");
  const [error, setError] = useState("");
  const last = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const change = (raw: string) => {
    const value = tidyZip(lang, raw);
    const id = ++last.current;
    clearTimeout(timer.current);
    setCode(value);
    setPlace("");
    setError("");
    onAddress(null);
    if (!zipComplete(lang, value)) return;
    timer.current = setTimeout(async () => {
      const { address, error } = await findZip(lang, value);
      if (id !== last.current) return; // the customer kept typing
      setPlace(zipPlace(address));
      setError(error === "missing" ? lb.cepNaoEncontrado : error ? lb.erroCep : "");
      if (error !== "missing") onAddress(address);
    }, zipMayGrow(lang, value) ? 900 : 0);
  };

  return (
    <div className="flex flex-col gap-[16px] pb-[20px] text-center">
      <label htmlFor="entrega-cep" className="font-heavy text-[24px] leading-tight text-[#0b1d4a]">{lb.cepTitle}</label>
      <input id="entrega-cep" type="text" autoComplete="postal-code" placeholder={lb.cepTitle} maxLength={10}
        value={code} onChange={(e) => change(e.target.value)} aria-invalid={!!error || undefined} aria-describedby="entrega-local"
        className="h-[48px] w-full rounded-[10px] bg-[#e9eef7] px-[16px] font-sans text-[15px] text-[#0b1d4a] outline-none transition-shadow placeholder:text-[#5b6685] focus:shadow-[inset_0_0_0_2px_#0233c3] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#d92d20]" />
      <p id="entrega-local" aria-live="polite" className={`-mt-[6px] text-start font-sans text-[14px] leading-[20px] empty:hidden ${error ? "text-[#b42318]" : "text-[#46506a]"}`}>{error || place}</p>
    </div>
  );
}
