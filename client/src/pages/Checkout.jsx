import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Banknote, Smartphone } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { rupees } from "../lib/orderStatus";
import "./Orders.css";

const PAYMENT_OPTIONS = [
  { value: "cod", label: "Cash on delivery", icon: Banknote },
  { value: "upi_on_delivery", label: "UPI on delivery", icon: Smartphone },
];

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    deliveryAddress: "",
    phone: "",
    paymentMethod: "cod",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function placeOrder(e) {
    e.preventDefault();
    setSubmitting(true); // also disables the button, so a double-click can't order twice
    setError("");

    try {
      const { order } = await api("/orders", {
        method: "POST",
        body: {
          items: items.map((i) => ({ menuItemId: i.id, quantity: i.qty })),
          address: form.deliveryAddress,
          phone: form.phone,
          paymentMethod: form.paymentMethod,
          notes: form.notes,
        },
      });
      clearCart();
      showToast(`Thanks ${user.name.split(" ")[0]}! Your order is placed.`);
      navigate(`/orders/${order.id}`, { replace: true, state: { justPlaced: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="container narrow-container empty-state">
          <h2>Your cart is empty</h2>
          <p>Add a few dishes from the menu, then come back here to check out.</p>
          <Link to="/menu" className="btn btn-primary">
            Browse the menu
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section checkout-section">
      <div className="container">
        <Link to="/menu" className="back-link">
          <ArrowLeft size={16} /> Keep browsing
        </Link>
        <h1 className="page-title">Checkout</h1>

        <form className="checkout-grid" onSubmit={placeOrder} noValidate>
          <div className="panel">
            <h3>Delivery details</h3>
            <div className="account-form">
              <label>
                Delivery address
                <textarea
                  rows={3}
                  required
                  autoComplete="street-address"
                  value={form.deliveryAddress}
                  onChange={update("deliveryAddress")}
                  placeholder="House / flat no., street, area, landmark, Nagpur"
                />
              </label>
              <label>
                Mobile number
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={update("phone")}
                  placeholder="10-digit mobile number"
                />
              </label>
              <label>
                <span>
                  Cooking or delivery notes <span className="optional">(optional)</span>
                </span>
                <input
                  type="text"
                  maxLength={300}
                  value={form.notes}
                  onChange={update("notes")}
                  placeholder="Less spicy, ring the bell twice…"
                />
              </label>
            </div>

            <h3 className="panel-subhead">Payment</h3>
            <div className="payment-options" role="radiogroup" aria-label="Payment method">
              {PAYMENT_OPTIONS.map(({ value, label, icon: Icon }) => (
                <label key={value} className={`payment-option ${form.paymentMethod === value ? "is-selected" : ""}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={value}
                    checked={form.paymentMethod === value}
                    onChange={update("paymentMethod")}
                  />
                  <Icon size={20} />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <aside className="panel order-summary">
            <h3>Your order</h3>
            <ul className="summary-lines">
              {items.map((i) => (
                <li key={i.id}>
                  <span>
                    {i.qty} × {i.name}
                  </span>
                  <span>{rupees(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{rupees(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? "Free" : rupees(deliveryFee)}</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>{rupees(total)}</span>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary place-order-btn" disabled={submitting}>
              {submitting ? "Placing order…" : `Place order · ${rupees(total)}`}
            </button>
            <p className="summary-note">Final prices are checked by the restaurant when you place the order.</p>
          </aside>
        </form>
      </div>
    </section>
  );
}
