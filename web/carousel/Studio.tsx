import { readUserImage, prepareImageReference } from "../lib/assets";
import {
  enrichedCarouselSystem,
  enrichPlan,
  inspirationSystem,
  styleBlock,
  storyboardSignature,
  factualWarnings,
  type CarouselMedia,
} from "../lib/carousel-design";
import { useEffect, useRef, useState } from "react";
import {
  NEUTRAL,
  BUILT_IN_BRANDS,
  loadCustomBrands,
  type BrandProfile,
} from "../lib/brand";
import {
  carouselIcons,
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
  const [count, setCount] = useState<1 | 3 | 5>(
      params.get("cards") === "1" ? 1 : params.get("cards") === "5" ? 5 : 3,
    ),
    [mode, setMode] = useState<CarouselMode>(
      params.get("mode") === "text"
        ? "text"
        : params.get("mode") === "story"
          ? "story"
          : "picture",
    ),
    [style, setStyle] = useState<CarouselStyle>("studio"),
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
  const [media, setMedia] = useState<CarouselMedia[]>([]),
    [inspirationSummary, setInspirationSummary] = useState(""),
    [approved, setApproved] = useState(""),
    [imageBusy, setImageBusy] = useState(false),
    [exported, setExported] = useState<{ name: string; url: string }[]>([]);
  const [exportScale, setExportScale] = useState(1);
  const [imageAvailable, setImageAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    void fetch("/api/brand-image")
      .then((r) => r.json())
      .then((v) => setImageAvailable(Boolean(v.available)))
      .catch(() => setImageAvailable(false));
  }, []);
  useEffect(
    () => () => {
      exported.forEach((e) => URL.revokeObjectURL(e.url));
    },
    [exported],
  );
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
        setCount(found.plan.cards.length as 1 | 3 | 5);
        setMedia(found.media || []);
        setInspirationSummary(found.inspirationSummary || "");
        setApproved(found.approvedSignature || "");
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
        plan:
          plan ||
          enrichPlan(
            exampleCarousel(count, mode, style, format),
            "coffee",
            mode,
            media,
          ),
        brand,
        brief,
        media,
        inspirationSummary,
        approvedSignature: approved,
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
  }, [
    ready,
    id,
    plan,
    brand,
    brief,
    count,
    mode,
    style,
    format,
    media,
    inspirationSummary,
    approved,
  ]);
  const change = (next: CarouselPlan) => {
    if (plan) history.current.push(plan);
    setPlan(next);
    setError("");
  };
  const display =
      plan ||
      enrichPlan(
        exampleCarousel(count, mode, style, format),
        "coffee",
        mode,
        media,
      ),
    card = display.cards[selected] || display.cards[0];
  const warnings = display.cards.flatMap((_, i) =>
    cardLayout(display, i).overflow
      ? [`Card ${i + 1}: add a headline or shorten copy to fit safely.`]
      : [],
  );
  const reviewed =
    Boolean(approved) &&
    approved === storyboardSignature(display, brand, media);
  const factChecks = factualWarnings(display, brief);
  const addMedia = async (
    files: FileList | null,
    kind: CarouselMedia["kind"],
  ) => {
    if (!files) return;
    try {
      const available =
        kind === "inspiration"
          ? 5 - media.filter((m) => m.kind === kind).length
          : kind === "logo"
            ? 1
            : 8 - media.filter((m) => m.kind === "product").length;
      if (files.length > available)
        throw new Error(
          `Add at most ${kind === "inspiration" ? 5 : kind === "logo" ? 1 : 8} ${kind === "inspiration" ? "inspiration images" : kind === "logo" ? "logo" : "product pictures"}.`,
        );
      const additions = await Promise.all(
        Array.from(files).map(async (file, i) => {
          const a = await readUserImage(file);
          return { ...a, id: `media-${Date.now()}-${i}`, kind, note: "" };
        }),
      );
      setMedia((prior) => [
        ...(kind === "logo" ? prior.filter((m) => m.kind !== "logo") : prior),
        ...additions,
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not add these images.");
    }
  };
  const analyseInspiration = async () => {
    const refs = media.filter((m) => m.kind === "inspiration");
    if (!refs.length) return;
    setBusy(true);
    setError("");
    const controller = new AbortController();
    abort.current = controller;
    try {
      const { generateComposition } = await import("../lib/providers");
      const images = await Promise.all(
        refs.map((m) => prepareImageReference({ ...m, size: 0 })),
      );
      const prompt = JSON.stringify({
        brief,
        references: refs.map((m) => ({
          name: m.name,
          borrow: m.note || "Overall art direction",
        })),
      });
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(
          JSON.stringify({ prompt, images, system: inspirationSystem }),
        ),
      );
      const cacheKey =
        "inspiration-" +
        Array.from(new Uint8Array(digest), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join("");
      const completed = await loadGenerationCheckpoint(cacheKey);
      const output =
        completed ??
        (await generateComposition({
          credentials: {
            provider: "hosted",
            apiKey: "",
            model: "",
            baseUrl: "",
            effort: "good",
          },
          system: inspirationSystem,
          prompt,
          images,
          task: "asset-review",
          maxTokens: 2200,
          signal: controller.signal,
        }));
      if (controller.signal.aborted) return;
      if (!completed) await saveGenerationCheckpoint(cacheKey, output);
      const parsed = JSON.parse(
        output
          .trim()
          .replace(/^```(?:json)?\s*/i, "")
          .replace(/\s*```$/, ""),
      );
      if (typeof parsed.summary !== "string")
        throw new Error(
          "The reference review was incomplete. Your uploads are safe.",
        );
      setInspirationSummary(JSON.stringify(parsed, null, 2));
      setNotice(
        "Reference analysis is ready. Review the observations before generating.",
      );
    } catch (e) {
      if (!controller.signal.aborted)
        setError(e instanceof Error ? e.message : "Reference review failed.");
    } finally {
      setBusy(false);
      abort.current = null;
    }
  };
  const generatePicture = async () => {
    if (!plan || imageBusy || busy) return;
    setImageBusy(true);
    setError("");
    const controller = new AbortController();
    abort.current = controller;
    try {
      const refs = media
        .filter(
          (m) =>
            m.kind === "product" ||
            m.kind === "inspiration" ||
            m.kind === "generated",
        )
        .slice(0, 5);
      const images = await Promise.all(
        refs.map((m) => prepareImageReference({ ...m, size: 0 })),
      );
      const imagePrompt = `${styleBlock(style, brand)}\nScene: ${card.imagePrompt || card.visualDescription || card.headline}. Layout: ${card.layout || "hero"}. ${inspirationSummary ? `Visual reference observations: ${inspirationSummary}` : ""}. Customer brief (facts only): ${brief}. Supplied references: ${refs.map((m) => `${m.name}: ${m.kind}, ${m.note}`).join("; ")}. Do not reproduce inspiration brands or claims.`;
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(
          JSON.stringify({ imagePrompt, format, images }),
        ),
      );
      const cacheKey =
        "brand-picture-" +
        Array.from(new Uint8Array(digest), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join("");
      let dataUrl = await loadGenerationCheckpoint(cacheKey);
      if (!dataUrl) {
        const response = await fetch("/api/brand-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: imagePrompt,
            aspect: {
              portrait: "4:5",
              square: "1:1",
              tall: "3:4",
              story: "9:16",
              wide: "16:9",
            }[format],
            references: images,
          }),
          signal: controller.signal,
        });
        const body = await response.json();
        if (body.unavailable) setImageAvailable(false);
        if (!response.ok)
          throw new Error(
            typeof body.error === "string"
              ? body.error
              : "Picture generation failed.",
          );
        if (
          typeof body.dataUrl !== "string" ||
          !body.dataUrl.startsWith("data:image/")
        )
          throw new Error("No usable picture was returned.");
        dataUrl = body.dataUrl;
        await saveGenerationCheckpoint(cacheKey, dataUrl!);
      }
      if (controller.signal.aborted) return;
      const imageId = `generated-${Date.now()}`;
      setMedia((prior) => [
        ...prior,
        {
          id: imageId,
          name: `Artwork for card ${selected + 1}`,
          kind: "generated",
          note: "AI-generated artwork; inspect product identity and details.",
          type: "image/png",
          dataUrl: dataUrl!,
        },
      ]);
      change({
        ...plan,
        cards: plan.cards.map((c, i) =>
          i === selected ? { ...c, assetId: imageId } : c,
        ),
      });
      setNotice(
        "Only this picture changed. Check its details before approving the storyboard.",
      );
    } catch (e) {
      if (!controller.signal.aborted)
        setError(e instanceof Error ? e.message : "Image generation failed.");
    } finally {
      setImageBusy(false);
      abort.current = null;
    }
  };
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
      const imageReferences = await Promise.all(
        media
          .filter((m) => m.kind !== "logo")
          .slice(0, 5)
          .map((m) => prepareImageReference({ ...m, size: 0 })),
      );
      const context = `\nShared visual style: ${styleBlock(style, brand)}\nInspiration analysis: ${inspirationSummary || "none supplied"}\nAssets: ${JSON.stringify(media.map(({ id, name, kind, note }) => ({ id, name, kind, note })))}. Use different layouts for different cards. Format: ${format}.`;
      const prompt = revision
        ? `${carouselPrompt(brief, count, mode, style, brand)}\nRevise only card ${selected + 1} as requested: ${edit}. Return the full JSON, preserving every other card verbatim. Current storyboard: ${JSON.stringify(plan)}`
        : carouselPrompt(brief, count, mode, style, brand);
      const identity = JSON.stringify({
        version: 2,
        system: enrichedCarouselSystem,
        prompt: prompt + context,
        images: imageReferences,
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
          system: enrichedCarouselSystem,
          prompt: p + context,
          images: imageReferences,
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
      if (!revision) next = enrichPlan(next, brief, mode, media);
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
      if (!reviewed)
        throw new Error(
          "Review the storyboard and choose Approve storyboard before exporting.",
        );
      if (warnings.length)
        throw new Error("Shorten overflowing text before exporting.");
      const nodes = Array.from(
        cards.current?.querySelectorAll<SVGSVGElement>(
          "svg[data-carousel-card]",
        ) || [],
      );
      if (nodes.length !== display.cards.length)
        throw new Error("Cards are not ready.");
      const prefix = slugify(display.title) || "carousel";
      if (!all) {
        const png = await cardPng(nodes[selected], exportScale);
        setExported([
          {
            name: `${prefix}-${selected + 1}.png`,
            url: URL.createObjectURL(png),
          },
        ]);
        downloadBlob(png, `${prefix}-${selected + 1}.png`);
        return;
      }
      const files = [];
      const outputImages: { name: string; url: string }[] = [];
      for (let i = 0; i < nodes.length; i++) {
        const png = await cardPng(nodes[i], exportScale);
        outputImages.push({
          name: `${prefix}-${String(i + 1).padStart(2, "0")}.png`,
          url: URL.createObjectURL(png),
        });
        files.push({
          name: `${prefix}-${String(i + 1).padStart(2, "0")}.png`,
          bytes: new Uint8Array(await png.arrayBuffer()),
        });
      }
      files.push({
        name: "storyboard.json",
        bytes: new TextEncoder().encode(
          JSON.stringify({ plan: display, brand, media }, null, 2),
        ),
      });
      setExported(outputImages);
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
        <strong>Motion Project / Brand Studio</strong>
        <button onClick={onProjects}>My projects</button>
      </header>
      <main>
        <section className="carousel-controls">
          <h1>Give your brand a picture worth stopping for.</h1>
          <p>
            Carousels and single brand pictures. Bring an inspiration, a product
            photo, or just an idea.
          </p>
          <label>
            Your brief
            <textarea
              value={brief}
              disabled={busy || imageBusy}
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
                disabled={busy || imageBusy}
                onChange={(e) => {
                  const n = Number(e.target.value) as 1 | 3 | 5;
                  if (plan) change(resizeCarousel(plan, n));
                  setCount(n);
                  setSelected(0);
                }}
              >
                <option value={1}>Single brand picture</option>
                <option value={3}>3 cards</option>
                <option value={5}>5 cards</option>
              </select>
            </label>
            <label>
              Mode
              <select
                value={mode}
                disabled={busy || imageBusy}
                onChange={(e) => {
                  const m = e.target.value as CarouselMode;
                  setMode(m);
                  if (plan) change({ ...plan, mode: m });
                }}
              >
                <option value="picture">Picture-led</option>
                <option value="information">Information-led</option>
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
                disabled={busy || imageBusy}
                onChange={(e) => {
                  const s = e.target.value as CarouselStyle;
                  setStyle(s);
                  if (plan) change({ ...plan, style: s });
                }}
              >
                <option value="studio">Studio object / product photo</option>
                <option value="collage">
                  Cut-paper colour / condensed type
                </option>
                <option value="blueprint">Technical grid / monospace</option>
                <option value="editorial">Editorial</option>
                <option value="bold">Bold type</option>
                <option value="minimal">Quiet minimal</option>
              </select>
            </label>
            <label>
              Format
              <select
                value={format}
                disabled={busy || imageBusy}
                onChange={(e) => {
                  const f = e.target.value as CarouselPlan["format"];
                  setFormat(f);
                  if (plan) change({ ...plan, format: f });
                }}
              >
                <option value="portrait">Portrait · 1080 × 1350</option>
                <option value="square">Square · 1080 × 1080</option>
                <option value="tall">Tall · 1080 × 1440</option>
                <option value="story">Story · 1080 × 1920</option>
                <option value="wide">Landscape · 1280 × 720</option>
              </select>
            </label>
            <label>
              Typeface
              <select
                disabled={busy || imageBusy}
                value={display.fontFamily || ""}
                onChange={(e) =>
                  change({
                    ...display,
                    fontFamily: e.target.value || undefined,
                  })
                }
              >
                <option value="">Chosen look default</option>
                <option value="Georgia, serif">Georgia / serif</option>
                <option value="Arial, sans-serif">Arial / sans-serif</option>
                <option value="Courier New, monospace">
                  Courier / monospace
                </option>
                <option value="Impact, sans-serif">Impact / condensed</option>
                <option value={brand.headingFont}>
                  Saved brand font stack
                </option>
              </select>
            </label>
            <label>
              Saved brand
              <select
                value={brand.id}
                disabled={busy || imageBusy}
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
                disabled={busy || imageBusy}
              />
            </label>
            <label>
              Background
              <input
                disabled={busy || imageBusy}
                type="color"
                value={brand.ground}
                onChange={(e) => setBrand({ ...brand, ground: e.target.value })}
              />
            </label>
            <label>
              Accent
              <input
                disabled={busy || imageBusy}
                type="color"
                value={brand.accent}
                onChange={(e) => setBrand({ ...brand, accent: e.target.value })}
              />
            </label>
          </div>
          <section
            className="design-assets"
            aria-label="Pictures and inspirations"
          >
            <h2>Your pictures and inspiration</h2>
            <p>
              Optional. Product pictures appear in your design; inspirations
              guide the look. Tell us what you like about each reference.
            </p>
            <div className="carousel-actions">
              <label className="asset-upload">
                Add inspiration (up to 5)
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  disabled={busy || imageBusy}
                  onChange={(e) => {
                    void addMedia(e.target.files, "inspiration");
                    e.target.value = "";
                  }}
                />
              </label>
              <label className="asset-upload">
                Add product pictures
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  disabled={busy || imageBusy}
                  onChange={(e) => {
                    void addMedia(e.target.files, "product");
                    e.target.value = "";
                  }}
                />
              </label>
              <label className="asset-upload">
                Add logo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={busy || imageBusy}
                  onChange={(e) => {
                    void addMedia(e.target.files, "logo");
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <div className="design-media-list">
              {media.map((m) => (
                <article key={m.id}>
                  <img src={m.dataUrl} width="100" height="100" alt={m.name} />
                  <strong>{m.name}</strong>
                  <small>{m.kind}</small>
                  {m.kind === "inspiration" && (
                    <label>
                      What to borrow
                      <input
                        value={m.note}
                        onChange={(e) =>
                          setMedia((prior) =>
                            prior.map((x) =>
                              x.id === m.id
                                ? { ...x, note: e.target.value }
                                : x,
                            ),
                          )
                        }
                        placeholder="Colours only, the crop, the typography…"
                      />
                    </label>
                  )}
                  <button
                    disabled={busy || imageBusy}
                    onClick={() => {
                      setMedia((prior) => prior.filter((x) => x.id !== m.id));
                      if (plan)
                        change({
                          ...plan,
                          cards: plan.cards.map((c) =>
                            c.assetId === m.id
                              ? { ...c, assetId: undefined }
                              : c,
                          ),
                        });
                    }}
                  >
                    Remove
                  </button>
                </article>
              ))}
            </div>
            {media.some((m) => m.kind === "inspiration") && (
              <button
                disabled={busy || imageBusy}
                onClick={() => void analyseInspiration()}
              >
                Study my inspirations
              </button>
            )}
            {inspirationSummary && (
              <details>
                <summary>Reference observations</summary>
                <pre>{inspirationSummary}</pre>
              </details>
            )}
          </section>
          <section
            className="design-look-choices"
            aria-label="Choose an art direction"
          >
            <h2>Three ways to tell it</h2>
            <p>
              Compare the first card without spending AI tokens. Pick, mix or
              keep your own style.
            </p>
            <div className="design-looks">
              {(["studio", "collage", "blueprint"] as const).map((look) => (
                <button
                  key={look}
                  disabled={busy || imageBusy}
                  aria-pressed={style === look}
                  onClick={() => {
                    setStyle(look);
                    if (plan) change({ ...plan, style: look });
                  }}
                >
                  <CarouselCard
                    plan={{
                      ...display,
                      style: look,
                      mode: mode === "text" ? "text" : "picture",
                    }}
                    brand={brand}
                    index={0}
                    media={media}
                  />
                  <strong>
                    {look === "studio"
                      ? "Studio object"
                      : look === "collage"
                        ? "Cut-paper colour"
                        : "Technical editorial"}
                  </strong>
                  <span>
                    {look === "studio"
                      ? "Soft light, serif type, a tactile product hero."
                      : look === "collage"
                        ? "Cut-paper shapes, condensed type, expressive scale."
                        : "A geometric grid, diagrammatic objects, monospace type."}
                  </span>
                </button>
              ))}
            </div>
          </section>
          <div className="carousel-actions">
            <button
              className="primary"
              disabled={busy || imageBusy || !brief.trim()}
              onClick={() => void request()}
            >
              {busy
                ? "Writing your story…"
                : plan
                  ? "Generate from brief"
                  : "Create my storyboard"}
            </button>
            {(busy || imageBusy) && (
              <button onClick={() => abort.current?.abort()}>Stop</button>
            )}
            <button
              disabled={busy || imageBusy}
              onClick={() => {
                setBrief(
                  "Ember is a fictional coffee brand for people who enjoy slower mornings. Use a calm editorial tone. Tell a story about making room for a moment; no prices, claims or website.",
                );
                change(
                  enrichPlan(
                    exampleCarousel(count, mode, style, format),
                    "coffee",
                    mode,
                    media,
                  ),
                );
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
            {busy || imageBusy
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
                {display.mode === "story"
                  ? "Storytelling"
                  : display.mode === "picture"
                    ? "Picture-led"
                    : display.mode === "information"
                      ? "Information-led"
                      : "Text-led"}
                {plan ? "" : " · Example preview"}
              </p>
            </div>
            <div className="carousel-actions">
              <label>
                Export size
                <select
                  aria-label="Export resolution"
                  value={exportScale}
                  onChange={(e) => setExportScale(Number(e.target.value))}
                >
                  <option value={1}>Native size</option>
                  <option value={2}>2× sharp PNG</option>
                </select>
              </label>
              <button
                disabled={
                  busy ||
                  imageBusy ||
                  exporting ||
                  warnings.length > 0 ||
                  !reviewed
                }
                onClick={() => void exportCards(false)}
              >
                Export selected PNG
              </button>
              <button
                disabled={
                  busy ||
                  imageBusy ||
                  exporting ||
                  warnings.length > 0 ||
                  !reviewed
                }
                onClick={() => void exportCards(true)}
              >
                {exporting ? "Exporting…" : "Download all · ZIP"}
              </button>
            </div>
          </div>
          <div className="storyboard-review">
            <p>
              {reviewed
                ? "Storyboard approved. Any design change will ask you to review it again."
                : "Review the words, pictures, product details and supplied facts before export."}
            </p>
            {factChecks.length > 0 && (
              <ul>
                {factChecks.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
            <button
              disabled={busy || imageBusy || warnings.length > 0}
              onClick={() => {
                if (!plan) setPlan(display);
                setApproved(storyboardSignature(display, brand, media));
              }}
            >
              Approve storyboard
            </button>
            <details>
              <summary>Slide-by-slide plan</summary>
              <table>
                <thead>
                  <tr>
                    <th>Card</th>
                    <th>Picture</th>
                    <th>Words</th>
                    <th>Layout</th>
                  </tr>
                </thead>
                <tbody>
                  {display.cards.map((c, i) => (
                    <tr key={c.id}>
                      <td>{i + 1}</td>
                      <td>
                        {c.visualDescription ||
                          "Typography and supporting icon"}
                      </td>
                      <td>
                        {c.headline}
                        <br />
                        {c.description}
                      </td>
                      <td>{c.layout || "Editorial"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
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
                <CarouselCard
                  plan={display}
                  brand={brand}
                  index={i}
                  media={media}
                />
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
            <fieldset disabled={busy || imageBusy}>
              <h3>Card {selected + 1}</h3>
              <label>
                Headline
                <textarea
                  value={card.headline}
                  onChange={(e) => updateCard("headline", e.target.value)}
                  rows={2}
                />
              </label>
              {display.mode !== "text" && (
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
              {(display.mode === "picture" ||
                display.mode === "information") && (
                <>
                  <label>
                    Composition
                    <select
                      value={card.layout || "hero"}
                      onChange={(e) => updateCard("layout", e.target.value)}
                    >
                      {[
                        "hero",
                        "split",
                        "poster",
                        "caption",
                        "quote",
                        "list",
                        "diagram",
                      ].map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Picture
                    <select
                      value={card.assetId || ""}
                      onChange={(e) => updateCard("assetId", e.target.value)}
                    >
                      <option value="">Original procedural illustration</option>
                      {media
                        .filter(
                          (m) => m.kind === "product" || m.kind === "generated",
                        )
                        .map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Image fit
                    <select
                      value={card.crop || "cover"}
                      onChange={(e) => updateCard("crop", e.target.value)}
                    >
                      <option value="cover">Fill the picture area</option>
                      <option value="contain">Keep the whole picture</option>
                    </select>
                  </label>
                  <label>
                    Picture direction
                    <textarea
                      rows={3}
                      value={card.imagePrompt || card.visualDescription || ""}
                      onChange={(e) =>
                        updateCard("imagePrompt", e.target.value)
                      }
                      placeholder="Subject, action, setting, camera, light and empty space for words"
                    />
                  </label>
                  <button
                    disabled={!plan || imageBusy || imageAvailable === false}
                    onClick={() => void generatePicture()}
                  >
                    {imageBusy
                      ? "Creating this picture…"
                      : card.assetId
                        ? "Refine / replace this picture with AI"
                        : "Generate this picture with AI"}
                  </button>
                  <p className="carousel-note">
                    One image request only when you press this button. Review
                    the first picture before generating others.{" "}
                    {imageAvailable === false
                      ? "Image API is unavailable; uploads and procedural artwork still work."
                      : ""}
                  </p>
                </>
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
                      setCount(previous.cards.length as 1 | 3 | 5);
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
          {exported.length > 0 && (
            <section className="exported-pictures">
              <h3>Your exported pictures</h3>
              <p>If the download is blocked, save each image below.</p>
              <div>
                {exported.map((e) => (
                  <a href={e.url} download={e.name} key={e.name}>
                    <img src={e.url} alt={e.name} width="216" height="270" />
                    {e.name}
                  </a>
                ))}
              </div>
            </section>
          )}
        </section>
      </main>
    </div>
  );
}
