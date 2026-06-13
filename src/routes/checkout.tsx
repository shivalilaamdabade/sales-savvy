import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, ArrowLeft, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { getCart } from "@/lib/cart.functions";
import { createOrder } from "@/lib/orders.functions";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Sales Savvy" },
      { name: "description", content: "Complete your purchase at Sales Savvy." },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<"details" | "payment" | "success">("details");
  const [address, setAddress] = useState({ street: "", city: "", zip: "" });

  const fetchCart = useServerFn(getCart);
  const createOrderFn = useServerFn(createOrder);

  const { data: cartData, isLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: () => fetchCart(),
    enabled: !!user,
  });

  const orderMutation = useMutation({
    mutationFn: () =>
      createOrderFn({
        data: {
          items: (cartData?.items ?? []).map((item: any) => ({
            productId: item.product_id,
            quantity: item.quantity,
            price: Number(item.products?.price ?? 0),
          })),
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setStep("success");
      toast.success("Order placed successfully!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to place order");
    },
  });

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Sign in to checkout</h2>
        <p className="text-muted-foreground mb-6">You need to be signed in to complete your purchase.</p>
        <Link to="/auth" className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground">
          Sign In
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="animate-pulse h-96 rounded-2xl bg-muted" />
      </div>
    );
  }

  const items = cartData?.items ?? [];
  if (items.length === 0 && step !== "success") {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Add some items before checking out.</p>
        <Link to="/products" className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground">
          Browse Products
        </Link>
      </div>
    );
  }

  const total = items.reduce((sum: number, item: any) => {
    return sum + Number(item.products?.price ?? 0) * item.quantity;
  }, 0);

  if (step === "success") {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-100 text-green-600 mb-6">
          <Check className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Order Confirmed!</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Thank you for your purchase. You can track your order in your account dashboard.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/orders" className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground">
            View Orders
          </Link>
          <Link to="/products" className="inline-flex h-12 items-center justify-center rounded-full border border-border px-8 text-sm font-bold text-foreground hover:bg-muted">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to cart
      </Link>

      <h1 className="text-3xl font-bold tracking-tight mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {step === "details" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Shipping Address</h2>
              <input
                placeholder="Street address"
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  placeholder="City"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
                <input
                  placeholder="ZIP code"
                  value={address.zip}
                  onChange={(e) => setAddress({ ...address, zip: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <button
                onClick={() => setStep("payment")}
                className="h-12 rounded-xl bg-primary text-primary-foreground px-8 font-semibold text-sm hover:bg-primary/90"
              >
                Continue to Payment
              </button>
            </div>
          )}

          {step === "payment" && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Payment Method</h2>
              <div className="p-6 rounded-xl border border-border bg-muted/20 space-y-4">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <span className="font-medium">Mock Payment (Razorpay integration ready)</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  This is a demo checkout. In production, integrate Razorpay or Stripe here.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep("details")}
                  className="h-12 rounded-xl border border-border px-6 font-semibold text-sm hover:bg-muted"
                >
                  Back
                </button>
                <button
                  onClick={() => orderMutation.mutate()}
                  disabled={orderMutation.isPending}
                  className="h-12 rounded-xl bg-primary text-primary-foreground px-8 font-semibold text-sm hover:bg-primary/90 disabled:opacity-50"
                >
                  {orderMutation.isPending ? "Processing..." : `Pay $${total.toFixed(2)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="rounded-2xl border border-border p-6 space-y-4">
            <h3 className="font-bold">Order Summary</h3>
            {items.map((item: any) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {item.products?.name} x {item.quantity}
                </span>
                <span className="font-medium">
                  ${(Number(item.products?.price ?? 0) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
            <div className="border-t border-border pt-4 flex justify-between">
              <span className="font-bold">Total</span>
              <span className="font-bold text-primary text-lg">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
