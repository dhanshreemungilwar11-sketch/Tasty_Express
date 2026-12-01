import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, MapPin, Phone, RefreshCw } from "lucide-react";
import { api } from "../../lib/api";
import { useToast } from "../../context/ToastContext";
import { ACTION_LABEL, NEXT_STATUS, PAYMENT_LABEL, formatTime, rupees } from "../../lib/orderStatus";

const COLUMNS = [
  { status: "placed", title: "New" },
  { status: "confirmed", title: "Accepted" },
  { status: "preparing", title: "Preparing" },
  { status: "out_for_delivery", title: "Out for delivery" },
];

const REFRESH_EVERY_MS = 15000;

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null); // id of the order being updated
  const { showToast } = useToast();
  const knownIds = useRef(null);

  const load = useCallback(() => {
    api("/admin/orders")
      .then(({ orders }) => {
        // Tell the kitchen when an order arrives that wasn't there last time.
        if (knownIds.current) {
          const fresh = orders.filter((o) => !knownIds.current.has(o.id));
          fresh.forEach((o) => showToast(`New order #${o.id} from ${o.customerName}`));
        }
        knownIds.current = new Set(orders.map((o) => o.id));
        setOrders(orders);
      })
      .catch((err) => showToast(err.message))
      .finally(() => setLoading(false));
  }, [showToast]);

  // Load now, then check for new orders every 15 seconds.
  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_EVERY_MS);
    return () => clearInterval(timer);
  }, [load]);

  async function changeStatus(order, status) {
    if (status === "cancelled" && !window.confirm(`Cancel order #${order.id}?`)) return;
    setBusy(order.id);
    try {
      await api(`/admin/orders/${order.id}/status`, { method: "PATCH", body: { status } });
      load();
    } catch (err) {
      showToast(err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="admin-toolbar">
        <p>
          <strong>{orders.length}</strong> active order{orders.length === 1 ? "" : "s"} · checks for new orders every 15
          seconds
        </p>
        <button type="button" className="btn btn-light btn-small" onClick={load}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="page-loading">Loading orders…</div>
      ) : (
        <div className="board">
          {COLUMNS.map((col) => {
            // Oldest first, so the kitchen cooks in order.
            const colOrders = orders.filter((o) => o.status === col.status).reverse();
            return (
              <div key={col.status} className="board-col">
                <h3>
                  {col.title} <span>{colOrders.length}</span>
                </h3>
                {colOrders.length === 0 && <p className="board-empty">Nothing here</p>}
                {colOrders.map((order) => {
                  const next = NEXT_STATUS[order.status];
                  return (
                    <article key={order.id} className="ticket">
                      <header>
                        <strong>#{order.id}</strong>
                        <span className="ticket-time">
                          <Clock size={13} /> {formatTime(order.createdAt)}
                        </span>
                      </header>
                      <p className="ticket-customer">{order.customerName}</p>
                      <ul>
                        {order.items.map((i) => (
                          <li key={i.menuItemId}>
                            <b>{i.quantity}×</b> {i.name}
                          </li>
                        ))}
                      </ul>
                      {order.notes && <p className="ticket-note">“{order.notes}”</p>}
                      <p className="ticket-meta">
                        <MapPin size={13} /> {order.address}
                      </p>
                      <p className="ticket-meta">
                        <Phone size={13} /> {order.phone}
                      </p>
                      <p className="ticket-total">
                        {rupees(order.total)} · {PAYMENT_LABEL[order.paymentMethod]}
                      </p>
                      <div className="ticket-actions">
                        <button
                          type="button"
                          className="ticket-next"
                          disabled={busy === order.id}
                          onClick={() => changeStatus(order, next)}
                        >
                          {ACTION_LABEL[next]}
                        </button>
                        {order.status !== "out_for_delivery" && (
                          <button
                            type="button"
                            className="ticket-cancel"
                            disabled={busy === order.id}
                            onClick={() => changeStatus(order, "cancelled")}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
