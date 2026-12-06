
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Article = {
  id: string;
  title: string;
};

type Props = {
  articles: Article[];
  initialHeroId: string | null;
  initialExcludedIds: string[];
  initialPriorityIds: string[];
};

export default function FrontpageSettingsForm({
  articles,
  initialHeroId,
  initialExcludedIds,
  initialPriorityIds,
}: Props) {
  const [heroId, setHeroId] = useState(initialHeroId ?? "");
  const [excludedIds, setExcludedIds] = useState(initialExcludedIds);
  const [priorityIds, setPriorityIds] = useState(initialPriorityIds);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function toggleExcluded(id: string) {
    setExcludedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function move(id: string, direction: -1 | 1) {
    const current = priorityIds.filter((item) =>
      articles.some((article) => article.id === item)
    );

    const rest = articles
      .map((article) => article.id)
      .filter((item) => !current.includes(item));

    const order = [...current, ...rest];
    const index = order.indexOf(id);
    const next = index + direction;

    if (next < 0 || next >= order.length) return;

    [order[index], order[next]] = [order[next], order[index]];
    setPriorityIds(order);
  }

  async function save() {
    setSaving(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;
      if (!userData.user) {
        throw new Error("Du må være logget inn.");
      }

      const { error } = await supabase
        .from("frontpage_settings")
        .upsert(
          {
            id: "main",
            hero_article_id: heroId || null,
            excluded_latest_ids: excludedIds,
            priority_latest_ids: priorityIds,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );

      if (error) throw error;

      setMessage("Forsideinnstillingene er lagret!");
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? "Kunne ikke lagre: " + error.message
          : "Noe gikk galt under lagring."
      );
    } finally {
      setSaving(false);
    }
  }

  const orderedArticles = [
    ...priorityIds
      .map((id) => articles.find((article) => article.id === id))
      .filter((article): article is Article => Boolean(article)),
    ...articles.filter((article) => !priorityIds.includes(article.id)),
  ];

  return (
    <section className="panel">
      <h2>Velg hovedsak</h2>

      <select
        value={heroId}
        onChange={(event) => setHeroId(event.target.value)}
      >
        <option value="">Automatisk hovedsak</option>
        {articles.map((article) => (
          <option key={article.id} value={article.id}>
            {article.title}
          </option>
        ))}
      </select>

      <h2 style={{ marginTop: 30 }}>Siste nytt</h2>
      <p>Velg hvilke artikler som skal vises i listen.</p>

      {orderedArticles.map((article) => {
        const excluded = excludedIds.includes(article.id);

        return (
          <div
            key={article.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 0",
              borderBottom: "1px solid #ddd",
            }}
          >
            <input
              type="checkbox"
              checked={!excluded}
              onChange={() => toggleExcluded(article.id)}
            />

            <span style={{ flex: 1 }}>{article.title}</span>

            <button
              type="button"
              className="secondary"
              onClick={() => move(article.id, -1)}
            >
              ↑
            </button>

            <button
              type="button"
              className="secondary"
              onClick={() => move(article.id, 1)}
            >
              ↓
            </button>
          </div>
        );
      })}

      <button
        type="button"
        className="primary"
        onClick={save}
        disabled={saving}
        style={{ marginTop: 24 }}
      >
        {saving ? "Lagrer..." : "Lagre endringer"}
      </button>

      {message && <p role="status">{message}</p>}
    </section>
  );
}
