import { createContext, useContext, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { deliveryFeeFor } from "../lib/orderStatus";
import { useToast } from "./ToastContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage("tastyexpress:cart:v2", []);
  const { showToast } = useToast();

  function addItem(product, qty = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      // Keep only what the cart needs; the server re-reads real prices at checkout.
      const { id, name, price, image } = product;
      return [...prev, { id, name, price, image, qty }];
    });
    showToast(`${product.name} added to cart`);
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function updateQty(id, qty) {
    if (qty < 1) {
      removeItem(id);
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
  }

  function clearCart() {
    setItems([]);
  }


  const { subtotal, itemCount } = useMemo(() => {
    return items.reduce(
      (acc, i) => ({
        subtotal: acc.subtotal + i.price * i.qty,
        itemCount: acc.itemCount + i.qty,
      }),
      { subtotal: 0, itemCount: 0 }
    );
  }, [items]);

  const deliveryFee = deliveryFeeFor(subtotal);

  const value = {
    items,
    deliveryFee,
    total: subtotal + deliveryFee,
    addItem,
    removeItem,
    updateQty,
    clearCart,
    subtotal,
    itemCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
