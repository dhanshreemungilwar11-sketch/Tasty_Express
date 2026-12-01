import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Check, RefreshCw, X } from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { PAYMENT_LABEL, STATUS_LABEL, STATUS_STEPS, formatDateTime, formatTime, rupees } from "../lib/orderStatus";
import "./Orders.css";

const REFRESH_EVERY_MS = 10000;

export default function OrderTracking() {
  const { id } = useParams();
  const { state } = useLocation();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(() => {
    api(`/orders/${id}`)
      .then(({ order }) => setOrder(order))
      .catch(setError);
  }, [id]);

  // Load the order, then check for updates every 10 seconds while it's still active.
  const active = order && order.status !== "delivered" && order.status !== "cancelled";
  useEffect(load, [load]);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(load, REFRESH_EVERY_MS);
    return () => clearInterval(timer);
  }, [active, load]);

  async function cancel() {
    if (!window.confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      const { order } = await api(`/orders/${id}/cancel`, { method: "PATCH" });
      setOrder(order);
      showToast("Your order has been cancelled");
    } catch (err) {
      showToast(err.message);
    } finally {
      setCancelling(false);
    }
  }

  if (error) {
    return (
      <section className="section">
        <div className="container narrow-container empty-state">
          <h2>{error.status === 404 ? "Order not found" : "Couldn't load this order"}</h2>
          <p>{error.message}</p>
          <Link to="/orders" className="btn btn-primary">
            See all your orders
          </Link>
        </div>
      </section>
    );
  }

  if (!order) {
    return (
      <div className="page-loading" role="status">
        Loading your order…
      </div>
    );
  }

  const cancelled = order.status === "cancelled";
  const currentIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <section className="section tracking-section">
      <div className="container narrow-container">
        <Link to="/orders" className="back-link">
          <ArrowLeft size={16} /> All orders
        </Link>

        {state?.justPlaced && !cancelled && (
          <div className="success-banner">
            <Check size={20} /> Order placed! This page updates by itself as the kitchen works on it.
          </div>
        )}

        <div className="tracking-head">
          <div>
            <h1 className="page-title">Order #{order.id}</h1>
            <p>Placed {formatDateTime(order.createdAt)}</p>
          </div>
          {active && (
            <button type="button" className="live-badge" onClick={load} title="Check for updates now">
              <RefreshCw size={14} /> Auto-updating
            </button>
          )}
        </div>

        <div className="panel">
          {cancelled ? (
            <div className="cancelled-note">
              <X size={20} /> This order was cancelled at {formatTime(order.updatedAt)}.
            </div>
          ) : (
            <ol className="timeline">
              {STATUS_STEPS.map((step, i) => {
                const done = i <= currentIndex;
                const current = i === currentIndex && step !== "delivered";
                return (
                  <li key={step} className={`${done ? "is-done" : ""} ${current ? "is-current" : ""}`}>
                    <span className="timeline-dot">{done && <Check size={14} strokeWidth={3} />}</span>
                    <div>
                      <strong>{STATUS_LABEL[step]}</strong>
                      {i === currentIndex && <span className="timeline-time">since {formatTime(order.updatedAt)}</span>}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="panel">
          <h3>Items</h3>
          <ul className="summary-lines">
            {order.items.map((i) => (
              <li key={i.menuItemId}>
                <span>
                  {i.quantity} × {i.name}
                </span>
                <span>{rupees(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{rupees(order.subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery</span>
            <span>{order.deliveryFee === 0 ? "Free" : rupees(order.deliveryFee)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total · {PAYMENT_LABEL[order.paymentMethod]}</span>
            <span>{rupees(order.total)}</span>
          </div>
          <p className="delivery-line">
            Delivering to {order.address} · {order.phone}
          </p>
          {order.notes && <p className="delivery-line">Note: {order.notes}</p>}

          {order.status === "placed" && (
            <button type="button" className="btn btn-outline cancel-btn" onClick={cancel} disabled={cancelling}>
              {cancelling ? "Cancelling…" : "Cancel order"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
