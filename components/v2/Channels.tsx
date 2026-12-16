import Icon from "./Icon";
import { CONTACT } from "@/lib/contact";

type Text = { hours: string; whatsapp: { title: string; desc: string }; call: { title: string }; emailDesc: string };

/** Canais de atendimento: WhatsApp, e-mail e telefone; o cartão inteiro é o link. */
export default function Channels({ t, email }: { t: Text; email: string }) {
  const list = [
    { icon: "chat", title: t.whatsapp.title, desc: t.whatsapp.desc, value: CONTACT.phone, href: CONTACT.whatsapp, out: true },
    { icon: "send", title: "E-mail", desc: t.emailDesc, value: email, href: `mailto:${email}`, out: false },
    { icon: "phone", title: t.call.title, desc: t.hours, value: CONTACT.phone, href: CONTACT.tel, out: false },
  ];
  return (
    <ul className="grid gap-[12px] md:grid-cols-3">
      {list.map((c) => (
        <li key={c.icon}>
          <a href={c.href} {...(c.out ? { target: "_blank", rel: "noreferrer" } : {})} className="press flex h-full gap-[16px] rounded-[16px] bg-[#f4f7fb] p-[clamp(18px,2vw,28px)] transition-colors hover:bg-v-sky">
            <span className="grid size-[48px] shrink-0 place-items-center rounded-[12px] bg-white text-azul"><Icon name={c.icon} size={28} /></span>
            <span className="min-w-0">
              <span className="block font-heavy text-[17px] leading-[1.3] text-v-ink">{c.title}</span>
              <span className="mt-[6px] block text-[15px] leading-[1.5] text-v-text">{c.desc}</span>
              <bdi dir="ltr" className="mt-[10px] block font-heavy text-[16px] leading-[1.3] text-azul">{c.value}</bdi>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
