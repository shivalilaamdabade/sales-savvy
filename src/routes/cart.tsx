import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { getCart, updateCartItem, removeCartItem } from "@/lib/cart.functions";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Shopping Cart — Sales Savvy" },
      { name: "description", content: "Your shopping cart at Sales Savvy." },
    ],
  }),
  component: CartPage,
});

const imageMap: Record<string, string> = {
  keyboard: "/images/product-keyboard.jpg",
  lamp: "/images/product-lamp.jpg",
  folio: "/images/product-folio.jpg",
  headphones: "/images/product-headphones.jpg",
  mouse: "/images/product-mouse.jpg",
  deskpad: "/images/product-deskpad.jpg",
  bottle: "/images/product-bottle.jpg",
};

function resolveImage(url?: string): string {
  if (!url) return "/images/hero.jpg";
  for (const key of Object.keys(imageMap)) {
    if (url.toLowerCase().includes(key)) return imageMap[key];
  }
  return url.startsWith("http") ? url : "/images/hero.jpg";
}

function CartPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fetchCart = useServerFn(getCart);
  const updateItem = useServerFn(updateCartItem);
  const removeItem = useServerFn(removeCartItem);

  const { data: cartData, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: () => fetchCart(),
    enabled: !!user,
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      updateItem({ data: { itemId, quantity } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const removeMutation = useMutation({
    mutationFn: (itemId: string) => removeItem({ data: { itemId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Item removed");
    },
  });

  const items = cartData?.items ?? [];
  const total = items.reduce((sum: number, item: any) => {
    const price = Number(item.products?.price ?? 0);
    return sum + price * item.quantity;
  }, 0);

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Your cart is waiting</h2>
        <p className="text-muted-foreground mb-6">Sign in to view your cart and start shopping.</p>
        <Link
          to="/auth"
          className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="animate-pulse space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Looks like you haven't added anything yet.</p>
        <Link
          to="/products"
          className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item: any) => (
            <div key={item.id} className="flex gap-4 p-4 rounded-xl border border-border">
              <img
                src={resolveImage(item.products?.image_url)}
                alt={item.products?.name}
                className="h-24 w-24 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h3 className="font-semibold text-sm">{item.products?.name}</h3>
                <p className="text-sm text-primary font-bold mt-1">
                  ${Number(item.products?.price ?? 0).toFixed(2)}
                </p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center border border-border rounded-lg">
                    <button
                      onClick={() => updateMutation.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
                      className="px-2 py-1 text-muted-foreground hover:text-foreground"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-2 text-xs font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateMutation.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                      className="px-2 py-1 text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeMutation.mutate(item.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm">
                  ${(Number(item.products?.price ?? 0) * item.quantity).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="rounded-2xl border border-border p-6 space-y-4">
            <h3 className="font-bold text-lg">Order Summary</h3>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-semibold">Free</span>
            </div>
            <div className="border-t border-border pt-4 flex justify-between">
              <span className="font-bold">Total</span>
              <span className="font-bold text-primary text-lg">${total.toFixed(2)}</span>
            </div>
            <Link
              to="/checkout"
              className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
