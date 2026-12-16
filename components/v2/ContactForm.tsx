"use client";

import { useState } from "react";
import type React from "react";
import Icon from "./Icon";
import { CONTACT } from "@/lib/contact";

type Text = { form: string; name: string; namePh: string; subject: string; subjectPh: string; message: string; messagePh: string; whatsapp: { title: string } };

// O site não tem servidor de e-mail: a mensagem preenchida abre pronta no WhatsApp ou no e-mail do visitante.
const field = "mt-[8px] block w-full rounded-[10px] bg-white px-[16px] py-[13px] text-[16px] leading-[22px] text-v-ink outline-none placeholder:text-v-muted focus:ring-2 focus:ring-azul";
const btn = "press inline-flex items-center gap-[8px] rounded-[10px] px-[22px] py-[12px] font-heavy text-[15px] transition-colors";

export default function ContactForm({ t }: { t: Text }) {
  const [f, setF] = useState({ name: "", subject: "", message: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const via = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    if (via === "email") location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(f.subject)}&body=${encodeURIComponent(`${f.message}\n\n${f.name}`)}`;
    else window.open(`${CONTACT.whatsapp}?text=${encodeURIComponent(`*${f.subject}*\n${f.message}\n\n${f.name}`)}`, "_blank", "noopener");
  };
  const title = (s: string) => <span className="font-heavy text-[15px] text-v-ink">{s}</span>;
  return (
    <form onSubmit={submit} className="rounded-[16px] bg-[#f4f7fb] p-[clamp(20px,3vw,40px)]">
      <h2 className="font-heavy text-[clamp(22px,2vw,30px)] leading-[1.2] text-v-ink">{t.form}</h2>
      <div className="mt-[24px] grid gap-[18px] md:grid-cols-2">
        <label>{title(t.name)}<input required autoComplete="name" value={f.name} onChange={set("name")} placeholder={t.namePh} className={field} /></label>
        <label>{title(t.subject)}<input required value={f.subject} onChange={set("subject")} placeholder={t.subjectPh} className={field} /></label>
        <label className="md:col-span-2">{title(t.message)}<textarea required rows={5} value={f.message} onChange={set("message")} placeholder={t.messagePh} className={`${field} resize-y`} /></label>
      </div>
      <div className="mt-[22px] btn-row flex flex-wrap gap-[12px]">
        <button type="submit" value="whatsapp" className={`${btn} bg-azul text-white hover:bg-azul-hover`}><Icon name="chat" size={20} />{t.whatsapp.title}</button>
        <button type="submit" value="email" className={`${btn} bg-[#e3eaf5] text-v-ink hover:bg-[#d7e1f0]`}><Icon name="send" size={20} />E-mail</button>
      </div>
    </form>
  );
}
