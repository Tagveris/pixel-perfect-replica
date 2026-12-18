import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { CATALOG } from "@/lib/catalog";

export type CartLine = { productId: string; quantity: number };

const STORAGE_KEY = "tagveris-cart-v1";
export const MAX_QUANTITY = 99;

/** Pure helpers — kept outside React so they can be unit-tested. */
export function addToLines(lines: CartLine[], productId: string, quantity = 1): CartLine[] {
  const increment = Math.floor(quantity);
  if (
    !CATALOG.some((product) => product.id === productId) ||
    !Number.isFinite(quantity) ||
    increment < 1
  ) {
    return lines;
  }

  const existing = lines.find((line) => line.productId === productId);
  if (existing) {
    return lines.map((line) =>
      line.productId === productId
        ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + increment) }
        : line,
    );
  }
  return [...lines, { productId, quantity: Math.min(MAX_QUANTITY, increment) }];
}

export function parseCartLines(raw: string | null): CartLine[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const quantities = new Map<string, number>();
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) continue;

      const candidate = entry as { productId?: unknown; quantity?: unknown };
      const { productId, quantity } = candidate;
      if (
        typeof productId !== "string" ||
        !CATALOG.some((product) => product.id === productId) ||
        typeof quantity !== "number" ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1
      ) {
        continue;
      }

      quantities.set(
        productId,
        Math.min(MAX_QUANTITY, (quantities.get(productId) ?? 0) + quantity),
      );
    }

    return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
  } catch {
    return [];
  }
}

export function setLineQuantity(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  if (!Number.isFinite(quantity)) return lines;

  const nextQuantity = Math.floor(quantity);
  if (nextQuantity <= 0) return lines.filter((line) => line.productId !== productId);
  return lines.map((line) =>
    line.productId === productId
      ? { ...line, quantity: Math.min(MAX_QUANTITY, nextQuantity) }
      : line,
  );
}

export function cartSubtotalCents(lines: CartLine[]): number {
  return lines.reduce((sum, line) => {
    const product = CATALOG.find((p) => p.id === line.productId);
    return product ? sum + product.priceCents * line.quantity : sum;
  }, 0);
}

type CartContextValue = {
  lines: CartLine[];
  itemCount: number;
  subtotalCents: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      setLines(parseCartLines(window.localStorage.getItem(STORAGE_KEY)));
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
      } catch {
        // Storage can be unavailable or full; the in-memory cart still works.
      }
    }
  }, [lines, hydrated]);

  const add = useCallback((productId: string, quantity = 1) => {
    setLines((prev) => addToLines(prev, productId, quantity));
    setOpen(true);
  }, []);
  const setQuantity = useCallback((productId: string, quantity: number) => {
    setLines((prev) => setLineQuantity(prev, productId, quantity));
  }, []);
  const remove = useCallback((productId: string) => {
    setLines((prev) => setLineQuantity(prev, productId, 0));
  }, []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      itemCount: lines.reduce((n, l) => n + l.quantity, 0),
      subtotalCents: cartSubtotalCents(lines),
      open,
      setOpen,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [lines, open, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
