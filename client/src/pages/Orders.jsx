import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { api } from "../lib/api";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useMenu } from "../hooks/useMenu";
import { STATUS_LABEL, formatDateTime, rupees } from "../lib/orderStatus";
import "./Orders.css";

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { items: menu } = useMenu();

  useEffect(() => {
    api("/orders")
      .then((data) => setOrders(data.orders))
      .catch(setError);
  }, []);

  // Adds the order's items back to the cart at today's prices,
  // skipping anything that's no longer on the menu.
  function reorder(order) {
    let added = 0;
    for (const line of order.items) {
      const current = menu.find((m) => m.id === line.menuItemId);
      if (current) {
        addItem(current, line.quantity);
        added++;
      }
    }
    if (added < order.items.length) showToast("Some items from this order are no longer available");
  }

  if (error) {
    return (
      <section className="section">
        <div className="container narrow-container empty-state">
          <h2>Couldn't load your orders</h2>
          <p>{error.message}</p>
        </div>
      </section>
    );
  }

  if (!orders) {
    return (
      <div className="page-loading" role="status">
        Loading your orders…
      </div>
    );
  }

  return (
    <section className="section">
      <div className="container narrow-container">
        <h1 className="page-title">My orders</h1>

        {orders.length === 0 ? (
          <div className="empty-state">
            <p>You haven't ordered anything yet.</p>
            <Link to="/menu" className="btn btn-primary">
              Order something tasty
            </Link>
          </div>
        ) : (
          <ul className="order-list">
            {orders.map((order) => (
              <li key={order.id} className="panel order-row">
                <Link to={`/orders/${order.id}`} className="order-row-main">
                  <div className="order-row-head">
                    <strong>Order #{order.id}</strong>
                    <span className={`status-pill status-${order.status}`}>{STATUS_LABEL[order.status]}</span>
                  </div>
                  <p>
                    {order.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}
                  </p>
                  <span className="order-row-meta">
                    {formatDateTime(order.createdAt)} · {rupees(order.total)}
                  </span>
                </Link>
                <button type="button" className="reorder-btn" onClick={() => reorder(order)}>
                  <RotateCcw size={15} /> Reorder
                </button>
              </li>
            ))}
          </ul>
        )}

      </div>
    </section>
  );
}
