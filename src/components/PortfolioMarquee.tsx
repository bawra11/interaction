"use client";

import { PORTFOLIO_ITEMS } from "@/lib/data/seed";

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
  const width =
    type === "portrait" ? "w-56 md:w-64" : type === "square" ? "w-64 md:w-72" : "w-80 md:w-96";

  return (
    <div className={`relative ${width} h-56 md:h-64 rounded-2xl overflow-hidden group shrink-0`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute bottom-0 left-0 p-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
        <h4 className="text-white font-bold text-sm">{title}</h4>
        <p className="text-zinc-400 text-xs">{author}</p>
      </div>
    </div>
  );
}

export function PortfolioMarquee() {
  const row1 = PORTFOLIO_ITEMS.filter((_, i) => i % 2 === 0);
  const row2 = PORTFOLIO_ITEMS.filter((_, i) => i % 2 === 1);
  const loop1 = [...row1, ...row1];
  const loop2 = [...row2, ...row2];

  return (
    <div className="flex flex-col gap-6 w-full overflow-hidden">
      <div className="flex gap-6 w-max animate-portfolio-scroll">
        {loop1.map((item, i) => (
          <PortfolioCard key={`r1-${item.id}-${i}`} img={item.image_url} title={item.title} author={item.author} type={item.type} />
        ))}
      </div>
      <div className="flex gap-6 w-max animate-portfolio-scroll-reverse">
        {loop2.map((item, i) => (
          <PortfolioCard key={`r2-${item.id}-${i}`} img={item.image_url} title={item.title} author={item.author} type={item.type} />
        ))}
      </div>
    </div>
  );
}
