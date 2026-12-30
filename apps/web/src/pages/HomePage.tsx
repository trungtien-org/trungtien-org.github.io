import { useState } from "react";
import { ArrowRight, ArrowUpRight, Minus, Plus, TrainFront } from "lucide-react";
import type { CatalogData, Locale } from "../types/catalog";
import { buildExploreHref } from "../lib/router";
import { CountNote, Stage } from "../components/Specimen";
import "../styles/gallery.css";

const trips = ["Huế", "Đà Nẵng", "Nha Trang"];

function Ticket({ vi }: { vi: boolean }) {
  const [destination, setDestination] = useState(0);
  const [count, setCount] = useState(1);
  return (
    <div className="ticket paper">
      <svg aria-hidden="true" viewBox="0 0 360 104" width="360" height="104" className="w-full h-auto">
        <rect width="360" height="104" fill="var(--paint)" opacity=".15" />
        <circle cx={265 - destination * 85} cy="39" r="25" fill="var(--paint)" />
        <path
          fill="currentColor"
          opacity=".27"
          d="M0 56 50 22 88 54 131 31 192 68 217 54 256 71 320 27 360 55V104H0Z"
        />
        <path fill="currentColor" d="M0 28 26 52 55 58 93 88H239L291 60 331 53 360 31V104H0Z" />
        <path
          stroke="currentColor"
          strokeWidth="5"
          d="M0 81H360M96 82V104M137 82V104M178 82V104M219 82V104M260 82V104"
        />
        <g transform={`translate(${destination * 30} 0)`}>
          <path
            d="M56 77V59H213Q229 60 240 77Z"
            fill="var(--sheet)"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M57 73H234" stroke="var(--paint)" strokeWidth="4" />
          <path d="M61 65H223" stroke="currentColor" strokeDasharray="9 4" strokeWidth="5" />
        </g>
      </svg>
      <div className="flex items-center justify-between gap-2 p-4">
        <TrainFront size={20} aria-hidden="true" />
        <span>Hà Nội</span>
        <ArrowRight size={16} aria-hidden="true" />
        <select
          aria-label={vi ? "Điểm đến" : "Destination"}
          value={destination}
          onChange={(e) => setDestination(Number(e.target.value))}
        >
          {trips.map((trip, i) => (
            <option key={trip} value={i}>
              {trip}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center justify-between gap-2 px-4 pb-4">
        <span>{vi ? "Hành khách" : "Passengers"}</span>
        <div className="flex items-center gap-4">
          <button
            className="action"
            aria-label={vi ? "Bớt khách" : "Remove passenger"}
            disabled={count === 1}
            onClick={() => setCount(count - 1)}
          >
            <Minus size={15} />
          </button>
          <output>{count}</output>
          <button
            className="action"
            aria-label={vi ? "Thêm khách" : "Add passenger"}
            disabled={count === 6}
            onClick={() => setCount(count + 1)}
          >
            <Plus size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function HomePage({ catalog, locale }: { catalog: CatalogData; locale: Locale }) {
  const vi = locale === "vi";
  const [index, setIndex] = useState(0);
  const active = catalog.libraries[index];
  return (
    <div className="gallery mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12">
      <section className="grid items-center gap-6 lg:grid-cols-[4fr_5fr] lg:gap-14">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight sm:text-4xl">
            {vi
              ? `${catalog.libraries.length} thư viện UI cho React`
              : `${catalog.libraries.length} React UI libraries`}
          </h1>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground">
            {vi
              ? "So sánh các phong cách trên cùng một vé tàu minh họa. Chọn điểm đến, số khách rồi đổi thư viện để thấy sự khác biệt."
              : "Compare styles on the same illustrated train ticket. Pick a destination and passenger count, then switch libraries."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a className="control strong" href="/explore">
              {vi ? "Khám phá" : "Explore"} <ArrowRight size={15} />
            </a>
            <a className="control" href="/compare">
              {vi ? "So sánh giao diện" : "Compare styles"}
            </a>
          </div>
        </div>
        <div>
          <Stage theme={active.themes[0]}>
            <Ticket vi={vi} />
          </Stage>
          <div
            className="mt-3 flex flex-wrap justify-center gap-1"
            role="group"
            aria-label={vi ? "Phong cách vé" : "Ticket style"}
          >
            {catalog.libraries.map((lib, i) => (
              <button
                className="choice"
                key={lib.slug}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                {lib.name.replace(" UI", "")}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="mt-10 sm:mt-16">
        <h2 className="text-xl font-semibold tracking-tight">
          {vi ? "Bộ sưu tập thư viện" : "Library gallery"}
        </h2>
        <details className="mt-2 text-muted-foreground">
          <summary className="w-fit">
            {vi
              ? `Cách đếm ${catalog.items.length} mục registry`
              : `How we count ${catalog.items.length} registry items`}
          </summary>
          <CountNote catalog={catalog} vi={vi} />
        </details>
        <div className="mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.libraries.map((lib) => (
            <article key={lib.slug}>
              <a href={lib.liveUrl} className="block hover:underline">
                <img
                  loading="lazy"
                  src={lib.heroImage}
                  alt=""
                  width={480}
                  height={300}
                  className="aspect-[16/10] w-full rounded-xl border border-border object-cover object-top"
                />
                <h3 className="mt-3 flex items-center gap-1 text-base font-semibold">
                  {lib.name} <ArrowUpRight size={15} />
                </h3>
              </a>
              <div className="mt-1 flex flex-wrap gap-4 text-[13px] text-muted-foreground">
                <a className="hover:underline" href={buildExploreHref({ lib: lib.slug })}>
                  {lib.itemCount} {vi ? "mục registry" : "registry items"} →
                </a>
                <a className="hover:underline" href={`/themes?lib=${lib.slug}`}>
                  {lib.themes.length} {vi ? "chủ đề" : "themes"} →
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
