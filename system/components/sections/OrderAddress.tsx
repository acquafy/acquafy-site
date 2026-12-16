"use client";
import { useState, useTransition } from "react";
import { Select, TextField } from "@/components/ui/Field";
import { lookupPostal } from "@/lib/orders/account";
import { useT } from "@/components/providers/LangProvider";
import { ADDRESS_COUNTRIES, BR_STATES, PHONE_COUNTRIES, US_STATES, asCountry, storedCountry, type CountryCode, type PhoneCountry } from "@/lib/orders/address-formats";

type Initial = Partial<Record<"country_code" | "postal_code" | "street" | "number" | "complement" | "district" | "city" | "state" | "country" | "phone", string>>;

/**
 * Full delivery address, completed on the order page, in the format of the customer's country: Brazil (CEP that fills street,
 * district, city and UF through ViaCEP), the United States (ZIP code that fills city and state) or any other
 * country. The server checks the same rules (lib/orders/delivery.ts).
 */
export function OrderAddress({ defaultCountry, initial }: { defaultCountry: CountryCode; initial?: Initial }) {
  const T = useT();
  // A saved address keeps its own country (orders placed before country_code existed: from the country name).
  const start = storedCountry(initial) ?? defaultCountry;
  const [country, setCountry] = useState<CountryCode>(start);
  // Older addresses kept the street number apart; outside Brazil it belongs in line 1 ("123 Main St").
  const legacyStreet = !initial?.country_code && start !== "BR" && initial?.number ? `${initial.number} ${initial.street ?? ""}`.trim() : initial?.street;
  const [address, setAddress] = useState({ street: legacyStreet ?? "", district: initial?.district ?? "", city: initial?.city ?? "", state: initial?.state ?? "" });
  const [postal, setPostal] = useState(initial?.postal_code ?? "");
  const [countryName, setCountryName] = useState(initial?.country ?? "");
  const [notice, setNotice] = useState<string | null>(null);
  const [looking, startLookup] = useTransition();
  const set = (key: keyof typeof address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setAddress((a) => ({ ...a, [key]: e.target.value }));

  function changeCountry(next: CountryCode) {
    setCountry(next);
    setNotice(null);
    setPostal("");
    // A Brazilian UF is not a US state (PA, MA, SC… exist in both): pick the state again.
    setAddress((a) => ({ ...a, state: "", district: next === "BR" ? a.district : "" }));
  }

  function fill(code: string) {
    if (country === "OTHER" || code.replace(/\D/g, "").length < (country === "BR" ? 8 : 5)) return;
    startLookup(async () => {
      const found = await lookupPostal(country, code);
      if (!found) return setNotice(T("{0} não encontrado. Preencha o endereço abaixo.", country === "BR" ? "CEP" : "ZIP code"));
      setNotice(null);
      setAddress((a) => ({
        street: found.street || a.street,
        district: found.district || a.district,
        city: found.city || a.city,
        state: found.state || a.state,
      }));
    });
  }

  const brazil = country === "BR";
  const us = country === "US";
  return (
    <fieldset className="grid gap-3.5">
      <legend className="mb-1 text-[15.5px] font-extrabold tracking-tight text-ink">{T("Endereço de entrega")}</legend>
      <input type="hidden" name="country_code" value={country} />
      <Select
        label={T("País")}
        value={country}
        onChange={(e) => changeCountry(asCountry(e.target.value))}
        options={ADDRESS_COUNTRIES.map((c) => ({ value: c.code, label: T(c.label) }))}
      />
      {country === "OTHER" && <TextField name="country" label={T("Nome do país")} required maxLength={80} autoComplete="country-name" value={countryName} onChange={(e) => setCountryName(e.target.value)} />}

      {/* The postal code comes first: it fills most of the address. */}
      <TextField
        name="postal_code"
        label={brazil ? "CEP" : us ? "ZIP code" : T("Código postal (se houver)")}
        required={brazil || us}
        maxLength={brazil ? 9 : us ? 10 : 12}
        autoComplete="postal-code"
        inputMode={brazil || us ? "numeric" : undefined}
        placeholder={brazil ? "00000-000" : us ? "78701" : undefined}
        value={postal}
        onChange={(e) => setPostal(e.target.value)}
        hint={looking ? T("Buscando endereço…") : (notice ?? undefined)}
        onBlur={(e) => fill(e.target.value)}
      />

      <TextField
        name="street"
        label={brazil ? T("Rua / avenida") : us ? T("Address line 1 (número e rua)") : T("Endereço (número e rua)")}
        required
        maxLength={160}
        autoComplete="address-line1"
        placeholder={us ? "123 Main St" : undefined}
        value={address.street}
        onChange={set("street")}
      />
      {brazil ? (
        <div className="grid gap-3.5 @sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <TextField name="number" label={T("Número")} required maxLength={20} defaultValue={initial?.number} />
          <TextField name="complement" label={T("Complemento")} maxLength={80} autoComplete="address-line2" defaultValue={initial?.complement} />
        </div>
      ) : (
        <TextField
          name="complement"
          label={us ? T("Address line 2 (apto, suite) · opcional") : T("Complemento · opcional")}
          maxLength={80}
          autoComplete="address-line2"
          placeholder={us ? T("Apt 4B") : undefined}
          defaultValue={initial?.complement}
        />
      )}
      {brazil && <TextField name="district" label={T("Bairro")} required maxLength={80} value={address.district} onChange={set("district")} />}

      <div className="grid gap-3.5 @sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <TextField name="city" label={us ? T("City (cidade)") : T("Cidade")} required maxLength={80} autoComplete="address-level2" value={address.city} onChange={set("city")} />
        {brazil || us ? (
          <Select
            name="state"
            label={brazil ? "UF" : T("State (estado)")}
            required
            autoComplete="address-level1"
            value={address.state}
            onChange={set("state")}
            options={[
              { value: "", label: T("Escolha") },
              ...(brazil ? BR_STATES.map((uf) => ({ value: uf, label: uf })) : US_STATES.map(([code, name]) => ({ value: code, label: `${code} · ${name}` }))),
            ]}
          />
        ) : (
          <TextField name="state" label={T("Estado / província")} maxLength={40} autoComplete="address-level1" value={address.state} onChange={set("state")} />
        )}
      </div>
    </fieldset>
  );
}

/** Phone with its country: Brazil (DDD + number), US (10 digits) or another country (international format). */
export function OrderPhone({ defaultCountry, initial, label }: { defaultCountry: CountryCode; initial?: string; label?: string }) {
  const T = useT();
  // Stored numbers are international (+55…, +1…); older orders may hold a national number ("(11) 99999-9999"),
  // which belongs to the address's country.
  const saved = initial?.trim() ?? "";
  const start: PhoneCountry = saved.startsWith("+55") ? "BR" : saved.startsWith("+1") ? "US" : saved.startsWith("+") ? "OTHER" : defaultCountry;
  const [country, setCountry] = useState<PhoneCountry>(start);
  const [number, setNumber] = useState(saved.startsWith("+55") ? saved.slice(3).trim() : saved.startsWith("+1") ? saved.slice(2).trim() : saved);
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-2">
      <Select
        name="phone_country"
        label={T("País")}
        value={country}
        onChange={(e) => setCountry(e.target.value as PhoneCountry)}
        options={PHONE_COUNTRIES.map((c) => ({ value: c.code, label: T(c.label) }))}
      />
      <TextField
        name="phone"
        type="tel"
        label={label ?? T("Telefone")}
        required
        maxLength={24}
        autoComplete={country === "OTHER" ? "tel" : "tel-national"}
        placeholder={country === "BR" ? "11 99999-9999" : country === "US" ? "512 555-1234" : "+44 20 7946 0958"}
        // Changing the country keeps what was typed.
        value={number}
        onChange={(e) => setNumber(e.target.value)}
      />
    </div>
  );
}
