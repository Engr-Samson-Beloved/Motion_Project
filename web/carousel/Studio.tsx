import { useEffect, useRef, useState } from "react";
import {
  NEUTRAL,
  BUILT_IN_BRANDS,
  loadCustomBrands,
  type BrandProfile,
} from "../lib/brand";
import {
  carouselIcons,
  carouselSystem,
  carouselPrompt,
  parseCarousel,
  exampleCarousel,
  resizeCarousel,
  type CarouselPlan,
  type CarouselMode,
  type CarouselStyle,
} from "../lib/carousel";
import {
  listCarouselDrafts,
  saveCarouselDraft,
  loadGenerationCheckpoint,
  saveGenerationCheckpoint,
  downloadBlob,
  slugify,
} from "../lib/storage";
import { CarouselCard, cardLayout } from "./Card";
import { cardPng, zipFiles } from "./export";
import "./carousel.css";
const emberBrand: BrandProfile = {
  ...NEUTRAL,
  id: "carousel-ember",
  name: "Ember",
  ground: "#f4ecdc",
  ink: "#382e26",
  accent: "#b68449",
};
export function CarouselStudio({
  onBack,
  onProjects,
}: {
  onBack: () => void;
  onProjects: () => void;
}) {
  const params = new URLSearchParams(window.location.search);
  const [count, setCount] = useState<3 | 5>(
      params.get("cards") === "5" ? 5 : 3,
    ),
    [mode, setMode] = useState<CarouselMode>(
      params.get("mode") === "text" ? "text" : "story",
    ),
    [style, setStyle] = useState<CarouselStyle>("editorial"),
    [format, setFormat] = useState<CarouselPlan["format"]>("portrait");
  const [brief, setBrief] = useState(() => {
    try {
      return (
        params.get("idea") ||
        sessionStorage.getItem("motion-carousel-idea") ||
        ""
      );
    } catch {
      return "";
    }
  });
  const [brand, setBrand] = useState<BrandProfile>({ ...emberBrand, name: "" }),
    [plan, setPlan] = useState<CarouselPlan | null>(null),
    [selected, setSelected] = useState(0),
    [busy, setBusy] = useState(false),
    [exporting, setExporting] = useState(false),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [ready, setReady] = useState(false),
    [edit, setEdit] = useState("");
  const [brands] = useState(() => [
    NEUTRAL,
    ...BUILT_IN_BRANDS.filter((b) => b.id !== "neutral"),
    ...loadCustomBrands(),
  ]);
  const [id] = useState(
    () =>
      (params.get("draft")?.startsWith("carousel:")
        ? params.get("draft")
        : null) || `carousel:${Date.now().toString(36)}`,
  );
  const abort = useRef<AbortController | null>(null),
    cards = useRef<HTMLDivElement | null>(null),
    history = useRef<CarouselPlan[]>([]);
  useEffect(() => {
    let active = true;
    void listCarouselDrafts().then((drafts) => {
      if (!active) return;
      const found = drafts.find((d) => d.id === id);
      if (found) {
        setPlan(found.plan);
        setBrand(found.brand);
        setBrief(found.brief);
        setCount(found.plan.cards.length as 3 | 5);
        setMode(found.plan.mode);
        setStyle(found.plan.style);
        setFormat(found.plan.format);
        setNotice("Saved carousel restored on this device.");
      }
      setReady(true);
    });
    return () => {
      active = false;
      abort.current?.abort();
    };
  }, [id]);
  useEffect(() => {
    if (!ready || !plan) return;
    const route = new URL(window.location.href);
    route.searchParams.set("draft", id);
    route.searchParams.delete("idea");
    window.history.replaceState(null, "", route);
    const timer = window.setTimeout(() => {
      void saveCarouselDraft({
        id,
        plan: plan || exampleCarousel(count, mode, style, format),
        brand,
        brief,
        updatedAt: Date.now(),
      }).then((ok) =>
        setNotice(
          ok
            ? "Saved on this device."
            : "Saving unavailable. Export your work before leaving.",
        ),
      );
    }, 500);
    return () => clearTimeout(timer);
  }, [ready, id, plan, brand, brief, count, mode, style, format]);
  const change = (next: CarouselPlan) => {
    if (plan) history.current.push(plan);
    setPlan(next);
    setError("");
  };
  const display = plan || exampleCarousel(count, mode, style, format),
    card = display.cards[selected] || display.cards[0];
  const warnings = display.cards.flatMap((_, i) =>
    cardLayout(display, i).overflow
      ? [`Card ${i + 1}: add a headline or shorten copy to fit safely.`]
      : [],
  );
  const request = async (revision = false) => {
    if (
      !brief.trim() ||
      busy ||
      (revision && !plan) ||
      (revision && !edit.trim())
    )
      return;
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setError("");
    try {
      const { generateComposition } = await import("../lib/providers");
      const prompt = revision
        ? `${carouselPrompt(brief, count, mode, style, brand)}\nRevise only card ${selected + 1} as requested: ${edit}. Return the full JSON, preserving every other card verbatim. Current storyboard: ${JSON.stringify(plan)}`
        : carouselPrompt(brief, count, mode, style, brand);
      const identity = JSON.stringify({
        version: 1,
        system: carouselSystem,
        prompt,
      });
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(identity),
      );
      const key =
        "carousel-" +
        Array.from(new Uint8Array(digest), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join("");
      const cached = await loadGenerationCheckpoint(key);
      const generate = (p: string) =>
        generateComposition({
          credentials: {
            provider: "hosted",
            apiKey: "",
            model: "",
            baseUrl: "",
            effort: "good",
          },
          system: carouselSystem,
          prompt: p,
          task: "planning",
          maxTokens: 2800,
          signal: controller.signal,
        });
      const response = cached ?? (await generate(prompt));
      if (controller.signal.aborted) return;
      if (!cached) await saveGenerationCheckpoint(key, response);
      let next: CarouselPlan;
      try {
        next = parseCarousel(response, count, mode, style, format);
      } catch {
        const repaired =
          (await loadGenerationCheckpoint(key + "-repair")) ??
          (await generate(
            `Repair this JSON to exactly ${count} cards in the required schema. Preserve supplied facts; do not invent claims. Brief: ${brief}\nCandidate: ${response}`,
          ));
        await saveGenerationCheckpoint(key + "-repair", repaired);
        next = parseCarousel(repaired, count, mode, style, format);
      }
      if (controller.signal.aborted) return;
      if (revision && plan) {
        next = {
          ...plan,
          cards: plan.cards.map((c, i) =>
            i === selected ? { ...next.cards[i], id: c.id } : c,
          ),
        };
        setEdit("");
      }
      change(next);
      setSelected(revision ? selected : 0);
      setNotice(
        cached
          ? "Resumed a completed AI stage without another request."
          : "Storyboard created. Review copy before publishing.",
      );
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof Error ? e.message : "Could not create the carousel.",
        );
    } finally {
      setBusy(false);
      abort.current = null;
    }
  };
  const exportCards = async (all: boolean) => {
    setExporting(true);
    setError("");
    try {
      if (warnings.length)
        throw new Error("Shorten overflowing text before exporting.");
      const nodes = Array.from(
        cards.current?.querySelectorAll<SVGSVGElement>("svg") || [],
      );
      if (nodes.length !== display.cards.length)
        throw new Error("Cards are not ready.");
      const prefix = slugify(display.title) || "carousel";
      if (!all) {
        downloadBlob(
          await cardPng(nodes[selected]),
          `${prefix}-${selected + 1}.png`,
        );
        return;
      }
      const files = [];
      for (let i = 0; i < nodes.length; i++) {
        const png = await cardPng(nodes[i]);
        files.push({
          name: `${prefix}-${String(i + 1).padStart(2, "0")}.png`,
          bytes: new Uint8Array(await png.arrayBuffer()),
        });
      }
      files.push({
        name: "storyboard.json",
        bytes: new TextEncoder().encode(
          JSON.stringify({ plan: display, brand }, null, 2),
        ),
      });
      downloadBlob(zipFiles(files), `${prefix}.zip`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  };
  const updateCard = (field: string, value: string) =>
    change({
      ...display,
      cards: display.cards.map((c, i) =>
        i === selected ? { ...c, [field]: value } : c,
      ),
    });
  const reorder = (delta: number) => {
    const to = selected + delta;
    if (to < 0 || to >= display.cards.length) return;
    const next = [...display.cards];
    [next[selected], next[to]] = [next[to], next[selected]];
    change({ ...display, cards: next });
    setSelected(to);
  };
  return (
    <div className="carousel-studio">
      <header>
        <button onClick={onBack}>← Home</button>
        <strong>Motion Project / Text Carousel</strong>
        <button onClick={onProjects}>My projects</button>
      </header>
      <main>
        <section className="carousel-controls">
          <span className="sample-eyebrow">A story worth swiping</span>
          <h1>Make every card count.</h1>
          <p>
            Start with your business. We’ll connect the words, icons and story.
          </p>
          <label>
            Your brief
            <textarea
              value={brief}
              disabled={busy}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Describe your business, audience and message. You can also supply exact copy for each card."
              rows={5}
            />
          </label>
          <div className="carousel-settings">
            <label>
              Cards
              <select
                value={count}
                disabled={busy}
                onChange={(e) => {
                  const n = Number(e.target.value) as 3 | 5;
                  if (plan) change(resizeCarousel(plan, n));
                  setCount(n);
                  setSelected(0);
                }}
              >
                <option value={3}>3 cards</option>
                <option value={5}>5 cards</option>
              </select>
            </label>
            <label>
              Mode
              <select
                value={mode}
                disabled={busy}
                onChange={(e) => {
                  const m = e.target.value as CarouselMode;
                  setMode(m);
                  if (plan) change({ ...plan, mode: m });
                }}
              >
                <option value="story">
                  Storytelling · icons and descriptions
                </option>
                <option value="text">Text-led · expressive typography</option>
              </select>
            </label>
            <label>
              Style
              <select
                value={style}
                disabled={busy}
                onChange={(e) => {
                  const s = e.target.value as CarouselStyle;
                  setStyle(s);
                  if (plan) change({ ...plan, style: s });
                }}
              >
                <option value="editorial">Editorial</option>
                <option value="bold">Bold type</option>
                <option value="minimal">Quiet minimal</option>
              </select>
            </label>
            <label>
              Format
              <select
                value={format}
                disabled={busy}
                onChange={(e) => {
                  const f = e.target.value as CarouselPlan["format"];
                  setFormat(f);
                  if (plan) change({ ...plan, format: f });
                }}
              >
                <option value="portrait">Portrait · 1080 × 1350</option>
                <option value="square">Square · 1080 × 1080</option>
              </select>
            </label>
            <label>
              Saved brand
              <select
                value={brand.id}
                disabled={busy}
                onChange={(e) =>
                  setBrand(
                    brands.find((b) => b.id === e.target.value) || emberBrand,
                  )
                }
              >
                <option value="carousel-ember">Warm editorial palette</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Brand name
              <input
                value={plan?.brandName ?? brand.name}
                onChange={(e) => {
                  setBrand({ ...brand, name: e.target.value });
                  if (plan) change({ ...plan, brandName: e.target.value });
                }}
                placeholder="Your business name"
                disabled={busy}
              />
            </label>
            <label>
              Background
              <input
                disabled={busy}
                type="color"
                value={brand.ground}
                onChange={(e) => setBrand({ ...brand, ground: e.target.value })}
              />
            </label>
            <label>
              Accent
              <input
                disabled={busy}
                type="color"
                value={brand.accent}
                onChange={(e) => setBrand({ ...brand, accent: e.target.value })}
              />
            </label>
          </div>
          <div className="carousel-actions">
            <button
              className="primary"
              disabled={busy || !brief.trim()}
              onClick={() => void request()}
            >
              {busy
                ? "Writing your story…"
                : plan
                  ? "Generate from brief"
                  : "Create my carousel"}
            </button>
            {busy && (
              <button onClick={() => abort.current?.abort()}>Stop</button>
            )}
            <button
              disabled={busy}
              onClick={() => {
                setBrief(
                  "Ember is a fictional coffee brand for people who enjoy slower mornings. Use a calm editorial tone. Tell a story about making room for a moment; no prices, claims or website.",
                );
                change(exampleCarousel(count, mode, style, format));
                setBrand(emberBrand);
                setSelected(0);
              }}
            >
              Load example · no AI call
            </button>
          </div>
          {!plan && (
            <p className="carousel-note">
              Preview below is an Ember example. Generate your own or load it to
              edit.
            </p>
          )}
          <p role="status">
            {busy
              ? "Your request is running. Completed stages are saved for retry."
              : notice}
          </p>
          {error && (
            <p role="alert" className="carousel-error">
              {error}
            </p>
          )}
        </section>
        <section
          aria-label="Carousel storyboard"
          className="carousel-workspace"
        >
          <div className="carousel-workspace-head">
            <div>
              <h2>{display.title}</h2>
              <p>
                {display.cards.length} cards ·{" "}
                {display.mode === "story" ? "Storytelling" : "Text-led"}
                {plan ? "" : " · Example preview"}
              </p>
            </div>
            <div className="carousel-actions">
              <button
                disabled={busy || exporting || warnings.length > 0}
                onClick={() => void exportCards(false)}
              >
                Export selected PNG
              </button>
              <button
                disabled={busy || exporting || warnings.length > 0}
                onClick={() => void exportCards(true)}
              >
                {exporting ? "Exporting…" : "Download all · ZIP"}
              </button>
            </div>
          </div>
          <div className="carousel-strip" ref={cards}>
            {display.cards.map((c, i) => (
              <button
                type="button"
                key={c.id}
                className={`carousel-tile ${selected === i ? "selected" : ""}`}
                aria-label={`Edit card ${i + 1}: ${c.headline}`}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                <CarouselCard plan={display} brand={brand} index={i} />
                <span>
                  Card {i + 1} · {c.role}
                </span>
              </button>
            ))}
          </div>
          {warnings.length > 0 && (
            <div role="alert" className="carousel-error">
              {warnings.join(" ")}
            </div>
          )}
          <section className="carousel-editor" aria-label="Edit selected card">
            <fieldset disabled={busy}>
              <h3>Card {selected + 1}</h3>
              <label>
                Headline
                <textarea
                  value={card.headline}
                  onChange={(e) => updateCard("headline", e.target.value)}
                  rows={2}
                />
              </label>
              {display.mode === "story" && (
                <label>
                  Description
                  <textarea
                    value={card.description}
                    onChange={(e) => updateCard("description", e.target.value)}
                    rows={2}
                  />
                </label>
              )}
              <label>
                Small label
                <input
                  value={card.eyebrow}
                  onChange={(e) => updateCard("eyebrow", e.target.value)}
                />
              </label>
              {display.mode === "story" && (
                <label>
                  Icon
                  <select
                    value={card.icon}
                    onChange={(e) => updateCard("icon", e.target.value)}
                  >
                    {carouselIcons.map((icon) => (
                      <option key={icon}>{icon}</option>
                    ))}
                  </select>
                </label>
              )}
              <div className="carousel-actions">
                <button
                  disabled={selected === 0 || busy}
                  onClick={() => reorder(-1)}
                >
                  Move earlier
                </button>
                <button
                  disabled={selected === display.cards.length - 1 || busy}
                  onClick={() => reorder(1)}
                >
                  Move later
                </button>
                <button
                  disabled={!history.current.length || busy}
                  onClick={() => {
                    const previous = history.current.pop();
                    if (previous) {
                      setPlan(previous);
                      setMode(previous.mode);
                      setStyle(previous.style);
                      setFormat(previous.format);
                      setCount(previous.cards.length as 3 | 5);
                      setSelected(
                        Math.min(selected, previous.cards.length - 1),
                      );
                    }
                  }}
                >
                  Undo
                </button>
              </div>
              <label>
                Refine this card with AI
                <input
                  value={edit}
                  onChange={(e) => setEdit(e.target.value)}
                  placeholder="Make this headline shorter and more curious"
                />
              </label>
              <button
                disabled={!plan || busy || !edit.trim() || !brief.trim()}
                onClick={() => void request(true)}
              >
                Update only card {selected + 1}
              </button>
              <p className="carousel-note">
                Other cards stay unchanged. Manual edits and style changes use
                no AI tokens.
              </p>
            </fieldset>
          </section>
        </section>
      </main>
    </div>
  );
}
