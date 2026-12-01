// Labels and order of steps shown in the tracking timeline and admin board.
export const STATUS_STEPS = ["placed", "confirmed", "preparing", "out_for_delivery", "delivered"];

export const STATUS_LABEL = {
  placed: "Order placed",
  confirmed: "Confirmed",
  preparing: "Being prepared",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

// The step that comes after each status (used by the admin buttons).
export const NEXT_STATUS = {
  placed: "confirmed",
  confirmed: "preparing",
  preparing: "out_for_delivery",
  out_for_delivery: "delivered",
};

// What the admin button says for moving an order to each status.
export const ACTION_LABEL = {
  confirmed: "Accept order",
  preparing: "Start preparing",
  out_for_delivery: "Send for delivery",
  delivered: "Mark delivered",
  cancelled: "Cancel",
};

export const PAYMENT_LABEL = {
  cod: "Cash on delivery",
  upi_on_delivery: "UPI on delivery",
};

export const DELIVERY_FEE = 25;
export const FREE_DELIVERY_ABOVE = 299;

/** Mirrors the server rule so the cart can show the same total before checkout. */
export function deliveryFeeFor(subtotal) {
  if (subtotal === 0) return 0;
  return subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
}

const timeFmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export const formatTime = (iso) => timeFmt.format(new Date(iso));
export const formatDateTime = (iso) => dateTimeFmt.format(new Date(iso));
export const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
