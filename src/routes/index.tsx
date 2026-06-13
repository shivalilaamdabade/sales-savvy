import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Package, Truck, Shield, Headphones } from "lucide-react";
import { listProducts } from "@/lib/products.functions";
import { listCategories } from "@/lib/categories.functions";
import { ProductCard } from "@/components/ProductCard";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sales Savvy — Premium E-Commerce" },
      { name: "description", content: "Discover curated premium products at Sales Savvy." },
      { property: "og:title", content: "Sales Savvy — Premium E-Commerce" },
      { property: "og:description", content: "Discover curated premium products." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const fetchProducts = useServerFn(listProducts);
  const fetchCategories = useServerFn(listCategories);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const { data: productsData } = useQuery({
    queryKey: ["home-products"],
    queryFn: () => fetchProducts(),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => fetchCategories(),
  });

  const products = productsData?.products ?? [];
  const categories = categoriesData?.categories ?? [];

  const featuredProducts = products.slice(0, 8);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div className="animate-fade-up">
            <span className="text-xs font-semibold tracking-widest text-primary uppercase">
              New Collection 2024
            </span>
            <h1 className="mt-4 text-balance text-5xl font-extrabold leading-[1.1] tracking-tight lg:text-6xl">
              Precision in <br />Every Detail.
            </h1>
            <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-muted-foreground">
              Curation meets craft. Explore our latest drop featuring high-performance essentials for the modern workspace.
            </p>
            <div className="mt-10 flex items-center gap-4">
              <Link
                to="/products"
                className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02] active:scale-95"
              >
                Shop the Collection
              </Link>
              <Link
                to="/products"
                className="inline-flex h-12 items-center justify-center rounded-full border border-border px-8 text-sm font-bold text-foreground transition-colors hover:bg-muted"
              >
                Browse All
              </Link>
            </div>
          </div>
          <div className="animate-fade-up">
            <img
              src="/images/hero.jpg"
              alt="Sales Savvy Hero"
              width={1200}
              height={800}
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              { icon: Package, label: "Premium Quality" },
              { icon: Truck, label: "Free Shipping" },
              { icon: Shield, label: "Secure Payments" },
              { icon: Headphones, label: "24/7 Support" },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-3">
                <f.icon className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold text-foreground">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-12">
          <h2 className="text-2xl font-bold tracking-tight mb-6">Shop by Category</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveCategory(null)}
              className={`rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                !activeCategory
                  ? "bg-foreground text-white"
                  : "border border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id === activeCategory ? null : cat.id)}
                className={`rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                  activeCategory === cat.id
                    ? "bg-foreground text-white"
                    : "border border-border text-muted-foreground hover:border-primary hover:text-primary"
                }`}
              >
                {cat.category_name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-10 flex items-end justify-between border-b border-border pb-6">
          <h2 className="text-3xl font-bold tracking-tight">Featured Goods</h2>
          <Link
            to="/products"
            className="text-sm font-semibold text-primary hover:underline underline-offset-4"
          >
            View all &rarr;
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={Number(product.price)}
                imageUrl={product.image_url ?? undefined}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-muted-foreground">No products available yet.</p>
          </div>
        )}
      </section>

      {/* Editorial Band */}
      <section className="bg-primary py-24 text-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-16 md:grid-cols-2 items-center">
            <div>
              <img
                src="/images/product-headphones.jpg"
                alt="Featured"
                width={800}
                height={1000}
                className="aspect-[4/5] w-full max-w-md rounded-2xl object-cover mx-auto"
              />
            </div>
            <div>
              <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
                Uncompromising Quality.<br />Responsibly Curated.
              </h2>
              <p className="mt-6 text-lg text-white/80 leading-relaxed">
                Every Sales Savvy product is selected for durability and design. We partner with top manufacturers to ensure quality without compromise.
              </p>
              <Link
                to="/products"
                className="mt-8 inline-flex items-center gap-2 text-sm font-bold border-b-2 border-white pb-1 hover:text-white/70 transition-colors"
              >
                Explore the collection <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
