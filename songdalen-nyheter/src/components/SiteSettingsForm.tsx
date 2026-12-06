"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Settings = {
  site_title: string;
  tagline: string;
  top_line: string;
  contact_email: string;
  footer_text: string;
  footer_contact: string;
  primary_color: string;
  background_color: string;
};

const defaults: Settings = {
  site_title: "SONGDALEN NYHETER",
  tagline: "NYHETER NÆR DEG",
  top_line: "LOKALE NYHETER · NORGE · SPORT",
  contact_email: "redaksjon@songdalen-nyheter.no",
  footer_text: "Uavhengig lokaljournalistikk. Nyheter fra Songdalen og regionen.",
  footer_contact: "Tips redaksjonen",
  primary_color: "#172b45",
  background_color: "#ffffff",
};

export default function SiteSettingsForm({
  initialSettings,
}: {
  initialSettings?: Partial<Settings>;
}) {
  const [values, setValues] = useState<Settings>({
    ...defaults,
    ...initialSettings,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function update(field: keyof Settings, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function save() {
    setSaving(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.from("site_settings").upsert({
        id: "main",
        settings: values,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
      setMessage("Endringene er lagret!");
    } catch (error) {
      console.error(error);
      setMessage("Kunne ikke lagre. Kontroller innlogging og tilganger.");
    } finally {
      setSaving(false);
    }
  }

  const fields: { key: keyof Settings; label: string }[] = [
    { key: "site_title", label: "Nettsidens navn" },
    { key: "tagline", label: "Undertittel" },
    { key: "top_line", label: "Tekst øverst på siden" },
    { key: "contact_email", label: "E-postadresse" },
    { key: "footer_text", label: "Tekst nederst på siden" },
    { key: "footer_contact", label: "Kontakttekst i bunnen" },
    { key: "primary_color", label: "Hovedfarge (HEX)" },
    { key: "background_color", label: "Bakgrunnsfarge (HEX)" },
  ];

  return (
    <section className="panel">
      <h2>Rediger nettsiden</h2>
      <p>Her kan du endre tekstene og fargene på nettsiden.</p>

      {fields.map((field) => (
        <label className="field" key={field.key}>
          <span>{field.label}</span>
          <input
            value={values[field.key]}
            onChange={(event) => update(field.key, event.target.value)}
          />
        </label>
      ))}

      <button className="primary" onClick={save} disabled={saving}>
        {saving ? "Lagrer..." : "Lagre endringer"}
      </button>

      {message && <p role="status">{message}</p>}
    </section>
  );
}
