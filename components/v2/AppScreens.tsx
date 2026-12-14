import type { ReactNode } from "react";
import Icon from "./Icon";

// Telas do app Acquafy (390 × 844, tamanho de um iPhone) para a Tela 07 da home: uma por funcionalidade da lista.
// Mesma linguagem do app que aparece no celular (e das telas mobile do Sistema Acquafy): cabeçalho com logo, cartões
// brancos com cantos suaves, destaque em degradê azul claro e barra de abas embaixo. Dados de demonstração.

export const SCREEN_W = 390;
export const SCREEN_H = 844;

type Tab = "home" | "devices" | "orders" | "alerts" | "profile";
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "devices", label: "Devices", icon: "devices" },
  { id: "orders", label: "Orders", icon: "bag" },
  { id: "alerts", label: "Alerts", icon: "bell" },
  { id: "profile", label: "Profile", icon: "user" },
];

const card = "rounded-[18px] border border-[#e6ecf5] bg-white";
const hero = "rounded-[20px] bg-[linear-gradient(120deg,#dbe8ff_0%,#e9e4ff_55%,#f6dcff_100%)]";

function Shell({ tab, title, sub, children }: { tab: Tab; title: string; sub?: string; children: ReactNode }) {
  return (
    <div className="relative flex size-full flex-col overflow-hidden bg-[#f6f8fc] text-v-ink" style={{ width: SCREEN_W, height: SCREEN_H }}>
      {/* barra de status + ilha */}
      <div className="relative flex h-[50px] shrink-0 items-end justify-between px-[30px] pb-[6px] text-[15px] font-heavy">
        <span>9:41</span>
        <span className="absolute left-1/2 top-[11px] h-[34px] w-[122px] -translate-x-1/2 rounded-full bg-black" />
        <Icon name="wifi" size={18} />
      </div>
      {/* cabeçalho */}
      <div className="flex h-[52px] shrink-0 items-center justify-between px-[20px]">
        <Icon name="menu" size={24} />
        <img alt="" src="/site/logo-acquafy.svg" className="h-[20px] w-[121px]" />
        <span className="relative grid size-[36px] place-items-center rounded-full bg-white text-v-ink shadow-[0_1px_4px_rgba(11,29,74,.08)]">
          <Icon name="bell" size={19} />
          <span className="absolute right-[4px] top-[4px] size-[8px] rounded-full bg-[#e5343d]" />
        </span>
      </div>
      <div className="shrink-0 px-[20px] pb-[12px] pt-[4px]">
        <p className="text-[24px] font-heavy leading-[30px]">{title}</p>
        {sub && <p className="text-[13px] leading-[18px] text-v-text">{sub}</p>}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-[12px] overflow-hidden px-[16px]">{children}</div>
      {/* abas */}
      <div className="shrink-0 px-[14px] pb-[26px] pt-[8px]">
        <div className="flex items-center justify-between rounded-[26px] border border-[#e6ecf5] bg-white/95 px-[8px] py-[7px] shadow-[0_6px_18px_rgba(11,29,74,.08)]">
          {TABS.map((t) => (
            <span key={t.id} className={`flex w-[64px] flex-col items-center gap-[2px] rounded-[18px] py-[5px] text-[11px] ${t.id === tab ? "bg-[#eaf0ff] font-heavy text-azul" : "text-v-text"}`}>
              <Icon name={t.icon} size={21} />
              {t.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Bar({ value, color = "#0233c3" }: { value: number; color?: string }) {
  return (
    <span className="block h-[6px] w-full overflow-hidden rounded-full bg-[#e8eef8]">
      <span className="block h-full rounded-full" style={{ width: `${value}%`, background: color }} />
    </span>
  );
}

/* 1 · My Orders / My Acquafy */
function Orders() {
  const steps = ["Ordered", "Shipped", "On the way", "Installed"];
  return (
    <Shell tab="orders" title="My Orders" sub="Track deliveries and manage your devices">
      <div className={`${hero} p-[16px]`}>
        <div className="flex items-center justify-between text-[12px]">
          <span className="rounded-full bg-white/80 px-[10px] py-[3px] font-heavy text-azul">Order #AQ-20418</span>
          <span className="font-heavy text-[#0f9f6e]">On the way</span>
        </div>
        <div className="mt-[12px] flex items-center gap-[12px]">
          <img alt="" src="/img/p/neo-up.webp" className="h-[86px] w-[70px] object-contain" />
          <div>
            <p className="text-[17px] font-heavy leading-[22px]">Acquafy Neo UP</p>
            <p className="text-[13px] text-v-text">Qty 1 · WaaS plan</p>
            <p className="mt-[6px] flex items-center gap-[5px] text-[13px] font-heavy"><Icon name="truck" size={16} className="text-azul" />Arriving today, 2–5 PM</p>
          </div>
        </div>
        <div className="mt-[14px] grid grid-cols-4 gap-[6px]">
          {steps.map((s, k) => (
            <div key={s}>
              <span className={`block h-[5px] rounded-full ${k < 3 ? "bg-azul" : "bg-white/80"}`} />
              <span className={`mt-[5px] block text-[10.5px] ${k < 3 ? "font-heavy text-v-ink" : "text-v-text"}`}>{s}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between px-[2px] pt-[4px]">
        <p className="text-[16px] font-heavy">My Acquafy</p>
        <span className="text-[13px] font-heavy text-azul">See all</span>
      </div>
      {[
        { n: "Neo Kitchen", p: "Home · Kitchen", img: "/img/p/neo-smart-h2.webp", f: 82 },
        { n: "Office Purifier", p: "Office · 2nd floor", img: "/img/p/neo-touch.webp", f: 65 },
      ].map((d) => (
        <div key={d.n} className={`${card} flex items-center gap-[12px] p-[12px]`}>
          <img alt="" src={d.img} className="h-[64px] w-[56px] rounded-[12px] bg-[#f2f5fa] object-contain p-[4px]" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-heavy">{d.n}</p>
            <p className="text-[12px] text-v-text">{d.p}</p>
            <p className="mt-[6px] flex items-center gap-[6px] text-[12px]"><span className="size-[7px] rounded-full bg-[#0f9f6e]" />Online · Filters {d.f}%</p>
          </div>
          <Icon name="right" size={20} className="text-v-text" />
        </div>
      ))}
      <div className={`${card} flex items-center gap-[12px] p-[12px]`}>
        <span className="grid size-[40px] place-items-center rounded-[12px] bg-[#eaf0ff] text-azul"><Icon name="invoice" size={21} /></span>
        <div className="flex-1">
          <p className="text-[14px] font-heavy">Order history</p>
          <p className="text-[12px] text-v-text">4 orders · last on Nov 28</p>
        </div>
        <Icon name="right" size={20} className="text-v-text" />
      </div>
    </Shell>
  );
}

/* 2 · Acquafy AI / Voice */
function Voice() {
  const wave = [10, 18, 28, 16, 34, 22, 40, 26, 14, 30, 20, 36, 24, 12, 26, 18, 10];
  return (
    <Shell tab="home" title="Acquafy AI" sub="Ask anything or just talk to your purifier">
      <div className="flex justify-end">
        <p className="max-w-[78%] rounded-[18px] rounded-br-[6px] bg-azul px-[14px] py-[10px] text-[14px] leading-[20px] text-white">How much water did I drink today?</p>
      </div>
      <div className="flex gap-[8px]">
        <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#0233c3,#8a5cff)] text-white"><Icon name="spark" size={16} /></span>
        <div className={`${card} rounded-tl-[6px] px-[14px] py-[10px] text-[14px] leading-[20px]`}>
          You&apos;ve had <b className="font-heavy">1.6 L</b> today, 64% of your 2.5 L goal. Want me to pour 250 ml of chilled water?
          <div className="mt-[10px] flex gap-[6px]">
            <span className="rounded-full bg-[#eaf0ff] px-[12px] py-[6px] text-[12px] font-heavy text-azul">Yes, chilled</span>
            <span className="rounded-full border border-[#e6ecf5] px-[12px] py-[6px] text-[12px] font-heavy text-v-text">Change goal</span>
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        <p className="max-w-[78%] rounded-[18px] rounded-br-[6px] bg-azul px-[14px] py-[10px] text-[14px] leading-[20px] text-white">When should I change the filters?</p>
      </div>
      <div className="flex gap-[8px]">
        <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#0233c3,#8a5cff)] text-white"><Icon name="spark" size={16} /></span>
        <div className={`${card} rounded-tl-[6px] px-[14px] py-[10px] text-[14px] leading-[20px]`}>
          The carbon filter is at <b className="font-heavy">18%</b>. I can order a replacement for you.
        </div>
      </div>
      <div className={`${hero} mt-auto flex flex-col items-center px-[16px] pb-[16px] pt-[18px]`}>
        <div className="flex h-[44px] items-center gap-[4px]">
          {wave.map((h, k) => <span key={k} className="w-[4px] rounded-full bg-azul/80" style={{ height: h }} />)}
        </div>
        <p className="mt-[8px] text-[13px] font-heavy text-v-ink">Listening…</p>
        <span className="mt-[10px] grid size-[60px] place-items-center rounded-full bg-azul text-white shadow-[0_8px_20px_rgba(2,51,195,.35)]"><Icon name="mic" size={28} /></span>
      </div>
    </Shell>
  );
}

/* 3 · Water Consumption */
function Consumption() {
  const days = [["M", 1.4], ["T", 1.9], ["W", 1.7], ["T", 2.2], ["F", 1.6], ["S", 2.4], ["S", 1.2]] as const;
  return (
    <Shell tab="devices" title="Water Consumption" sub="Neo Kitchen · this week">
      <div className="flex rounded-[14px] bg-[#e8eef8] p-[4px] text-[13px] font-heavy">
        {["Day", "Week", "Month"].map((x) => <span key={x} className={`flex-1 rounded-[10px] py-[7px] text-center ${x === "Week" ? "bg-white text-azul shadow-[0_1px_4px_rgba(11,29,74,.08)]" : "text-v-text"}`}>{x}</span>)}
      </div>
      <div className={`${card} p-[16px]`}>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[12px] text-v-text">Total this week</p>
            <p className="text-[30px] font-heavy leading-[36px]">12.4 L</p>
          </div>
          <span className="rounded-full bg-[#e3f6ee] px-[10px] py-[4px] text-[12px] font-heavy text-[#0f9f6e]">+8% vs last week</span>
        </div>
        <div className="mt-[14px] flex h-[120px] items-end justify-between gap-[10px]">
          {days.map(([d, v], k) => (
            <div key={k} className="flex flex-1 flex-col items-center gap-[6px]">
              <span className={`w-full rounded-[8px] ${k === 5 ? "bg-azul" : "bg-[#c9d8fb]"}`} style={{ height: `${(v / 2.4) * 96}px` }} />
              <span className="text-[11px] text-v-text">{d}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-[12px]">
        {[{ l: "Daily average", v: "1.8 L", i: "drop" }, { l: "Bottles saved", v: "25", i: "leaf" }].map((x) => (
          <div key={x.l} className={`${card} p-[14px]`}>
            <span className="grid size-[34px] place-items-center rounded-[10px] bg-[#eaf0ff] text-azul"><Icon name={x.i} size={19} /></span>
            <p className="mt-[10px] text-[20px] font-heavy leading-[24px]">{x.v}</p>
            <p className="text-[12px] text-v-text">{x.l}</p>
          </div>
        ))}
      </div>
      <div className={`${card} flex flex-col gap-[10px] p-[14px]`}>
        <p className="text-[14px] font-heavy">By water mode</p>
        {[{ l: "Chilled", v: 45, c: "#0b8fd0" }, { l: "Ambient", v: 35, c: "#0233c3" }, { l: "Hot", v: 20, c: "#ee7d1f" }].map((m) => (
          <div key={m.l} className="flex items-center gap-[10px] text-[12px]">
            <span className="w-[56px]">{m.l}</span>
            <Bar value={m.v} color={m.c} />
            <span className="w-[32px] text-right font-heavy">{m.v}%</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* 4 · Filter Management */
function Filters() {
  const list = [
    { c: "PPF", n: "Polypropylene", v: 82, d: "Replaced Aug 12" },
    { c: "ACF", n: "Activated Carbon", v: 18, d: "Replace in ~12 days" },
    { c: "UFF", n: "Ultrafiltration", v: 64, d: "Replaced Jun 3" },
    { c: "AAF", n: "Alkaline Antioxidant", v: 47, d: "Replaced May 20" },
  ];
  return (
    <Shell tab="devices" title="Filter Management" sub="Neo Kitchen · 4 filters">
      <div className="flex items-center gap-[12px] rounded-[18px] bg-[#fff4e8] p-[14px]">
        <span className="grid size-[40px] shrink-0 place-items-center rounded-[12px] bg-[#ee7d1f] text-white"><Icon name="alert" size={21} /></span>
        <div className="flex-1">
          <p className="text-[14px] font-heavy">Carbon filter at 18%</p>
          <p className="text-[12px] text-v-text">Replace it in about 12 days</p>
        </div>
      </div>
      {list.map((f) => {
        const low = f.v < 25;
        return (
          <div key={f.c} className={`${card} flex items-center gap-[12px] p-[12px]`}>
            <span className={`grid size-[44px] shrink-0 place-items-center rounded-[12px] text-[12px] font-heavy ${low ? "bg-[#fff4e8] text-[#c25e0c]" : "bg-[#eaf0ff] text-azul"}`}>{f.c}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-heavy">{f.n}</p>
                <p className={`text-[14px] font-heavy ${low ? "text-[#c25e0c]" : ""}`}>{f.v}%</p>
              </div>
              <div className="mt-[6px]"><Bar value={f.v} color={low ? "#ee7d1f" : "#0233c3"} /></div>
              <p className="mt-[5px] text-[11.5px] text-v-text">{f.d}</p>
            </div>
          </div>
        );
      })}
      <span className="mt-[2px] flex h-[48px] items-center justify-center gap-[8px] rounded-[14px] bg-azul text-[15px] font-heavy text-white"><Icon name="cart" size={19} />Order replacement</span>
    </Shell>
  );
}

/* 5 · My Subscription / Support */
function Subscription() {
  return (
    <Shell tab="profile" title="My Subscription" sub="Plan, payments and support">
      <div className="rounded-[20px] bg-[linear-gradient(135deg,#0233c3_0%,#3a5ee0_60%,#8a5cff_120%)] p-[16px] text-white">
        <div className="flex items-center justify-between text-[12px]">
          <span className="rounded-full bg-white/20 px-[10px] py-[3px] font-heavy">WaaS</span>
          <span className="flex items-center gap-[5px]"><span className="size-[7px] rounded-full bg-[#5be3a8]" />Active</span>
        </div>
        <p className="mt-[12px] text-[16px] font-heavy">Acquafy Neo UP</p>
        <p className="text-[28px] font-heavy leading-[34px]">US$ 40<span className="text-[15px] font-normal">/month</span></p>
        <div className="mt-[12px] flex justify-between text-[12px] text-white/85"><span>Month 8 of 36</span><span>Next payment Dec 15</span></div>
        <span className="mt-[6px] block h-[6px] overflow-hidden rounded-full bg-white/25"><span className="block h-full w-[22%] rounded-full bg-white" /></span>
      </div>
      {[
        { i: "card", t: "Payment method", s: "Visa •••• 4821" },
        { i: "invoice", t: "Invoices", s: "Nov 15 · Paid" },
      ].map((r) => (
        <div key={r.t} className={`${card} flex items-center gap-[12px] p-[12px]`}>
          <span className="grid size-[40px] place-items-center rounded-[12px] bg-[#eaf0ff] text-azul"><Icon name={r.i} size={21} /></span>
          <div className="flex-1">
            <p className="text-[14px] font-heavy">{r.t}</p>
            <p className="text-[12px] text-v-text">{r.s}</p>
          </div>
          <Icon name="right" size={20} className="text-v-text" />
        </div>
      ))}
      <p className="px-[2px] pt-[4px] text-[16px] font-heavy">Support</p>
      <div className="grid grid-cols-2 gap-[12px]">
        {[{ i: "chat", t: "Chat with us", s: "Online now" }, { i: "calendar", t: "Book a visit", s: "Technician at home" }].map((x) => (
          <div key={x.t} className={`${card} p-[14px]`}>
            <span className="grid size-[36px] place-items-center rounded-[10px] bg-[#eaf0ff] text-azul"><Icon name={x.i} size={20} /></span>
            <p className="mt-[10px] text-[14px] font-heavy">{x.t}</p>
            <p className="text-[12px] text-v-text">{x.s}</p>
          </div>
        ))}
      </div>
      <div className={`${card} flex items-center gap-[12px] p-[12px]`}>
        <span className="grid size-[40px] place-items-center rounded-[12px] bg-[#e3f6ee] text-[#0f9f6e]"><Icon name="support" size={21} /></span>
        <div className="flex-1">
          <p className="text-[14px] font-heavy">Ticket #4512</p>
          <p className="text-[12px] text-v-text">Filter replacement · In progress</p>
        </div>
        <Icon name="right" size={20} className="text-v-text" />
      </div>
    </Shell>
  );
}

/** Uma tela por item da lista da Tela 07, na mesma ordem. */
export const APP_SCREENS = [Orders, Voice, Consumption, Filters, Subscription];
