import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  rating?: number;
  reviewCount?: number;
}

const imageMap: Record<string, string> = {
  "keyboard": "/images/product-keyboard.jpg",
  "lamp": "/images/product-lamp.jpg",
  "folio": "/images/product-folio.jpg",
  "headphones": "/images/product-headphones.jpg",
  "mouse": "/images/product-mouse.jpg",
  "deskpad": "/images/product-deskpad.jpg",
  "bottle": "/images/product-bottle.jpg",
  "hero": "/images/hero.jpg",
};

function resolveImage(url?: string): string {
  if (!url) return "/images/hero.jpg";
  for (const key of Object.keys(imageMap)) {
    if (url.toLowerCase().includes(key)) return imageMap[key];
  }
  return url.startsWith("http") ? url : "/images/hero.jpg";
}

export function ProductCard({ id, name, price, imageUrl, rating, reviewCount }: ProductCardProps) {
  const img = resolveImage(imageUrl);

  return (
    <Link to="/products/$id" params={{ id }} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted mb-3">
        <img
          src={img}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {name}
          </h3>
          {rating !== undefined && (
            <div className="mt-1 flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-primary text-primary" />
              <span className="text-xs font-medium text-foreground">{rating.toFixed(1)}</span>
              {reviewCount !== undefined && (
                <span className="text-xs text-muted-foreground">({reviewCount})</span>
              )}
            </div>
          )}
        </div>
        <span className="text-sm font-bold text-primary">${price.toFixed(2)}</span>
      </div>
    </Link>
  );
}
