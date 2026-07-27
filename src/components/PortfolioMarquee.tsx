"use client";

import { PORTFOLIO_ITEMS } from "@/lib/data/seed";
import { Photo } from "@/components/Photo";

function PortfolioCard({
  img,
  title,
  author,
  type,
}: {
  img: string;
  title: string;
  author: string;
  type: string;
}) {
  const height = "h-56 md:h-64";

  return (
    <div
      className={`relative ${height} rounded-2xl overflow-hidden group shrink-0 bg-zinc-900 flex items-center justify-center`}
    >
      <Photo
        src={img}
        alt={title}
        natural
        className={`h-full w-auto max-w-none transition-transform duration-700 group-hover:scale-105 ${
          type === "portrait" ? "min-w-[12rem]" : type === "square" ? "min-w-[14rem]" : "min-w-[18rem]"
        }`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      <div className="absolute bottom-0 left-0 p-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all pointer-events-none">
        <h4 className="text-white font-bold text-sm">{title}</h4>
        <p className="text-zinc-400 text-xs">{author}</p>
      </div>
    </div>
  );
}

export function PortfolioMarquee() {
  // Cap strip size for local/dev responsiveness; duplicate once for seamless loop
  const row1 = PORTFOLIO_ITEMS.filter((_, i) => i % 2 === 0).slice(0, 6);
  const row2 = PORTFOLIO_ITEMS.filter((_, i) => i % 2 === 1).slice(0, 6);
  const mobileRow = PORTFOLIO_ITEMS.slice(0, 10);
  const loop1 = [...row1, ...row1];
  const loop2 = [...row2, ...row2];
  const loopMobile = [...mobileRow, ...mobileRow];

  return (
    <div className="flex flex-col gap-6 w-full overflow-hidden pointer-events-none [content-visibility:auto]">
      {/* Mobile: single carousel row */}
      <div className="flex md:hidden gap-4 w-max animate-portfolio-scroll items-stretch will-change-transform">
        {loopMobile.map((item, i) => (
          <PortfolioCard
            key={`m-${item.id}-${i}`}
            img={item.image_url}
            title={item.title}
            author={item.author}
            type={item.type}
          />
        ))}
      </div>

      {/* Desktop: dual opposing marquees */}
      <div className="hidden md:flex gap-6 w-max animate-portfolio-scroll items-stretch will-change-transform">
        {loop1.map((item, i) => (
          <PortfolioCard
            key={`r1-${item.id}-${i}`}
            img={item.image_url}
            title={item.title}
            author={item.author}
            type={item.type}
          />
        ))}
      </div>
      <div className="hidden md:flex gap-6 w-max animate-portfolio-scroll-reverse items-stretch will-change-transform">
        {loop2.map((item, i) => (
          <PortfolioCard
            key={`r2-${item.id}-${i}`}
            img={item.image_url}
            title={item.title}
            author={item.author}
            type={item.type}
          />
        ))}
      </div>
    </div>
  );
}
