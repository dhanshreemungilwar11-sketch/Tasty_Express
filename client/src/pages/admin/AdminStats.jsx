import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "../../lib/api";
import { rupees } from "../../lib/orderStatus";

const dayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "UTC" });

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setError(null);
    api("/admin/stats").then(setStats).catch(setError);
  }, []);

  useEffect(load, [load]);

  if (error) return <p className="form-error">{error.message}</p>;
  if (!stats) return <div className="page-loading">Crunching numbers…</div>;

  const maxRevenue = Math.max(1, ...stats.last7Days.map((d) => d.revenue));
  const maxQty = Math.max(1, ...stats.topItems.map((t) => t.quantity));
  const weekRevenue = stats.last7Days.reduce((s, d) => s + d.revenue, 0);

  return (
    <div>
      <div className="admin-toolbar">
        <p>Figures exclude cancelled orders.</p>
        <button type="button" className="btn btn-light btn-small" onClick={load}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="stat-cards">
        <StatCard label="Orders today" value={stats.today.orders} />
        <StatCard label="Revenue today" value={rupees(stats.today.revenue)} />
        <StatCard label="Average order" value={rupees(stats.today.averageOrderValue)} />
        <StatCard label="In the kitchen now" value={stats.activeOrders} />
      </div>

      <div className="stats-grid">
        <div className="panel">
          <h3>Revenue, last 7 days</h3>
          <p className="chart-sub">{rupees(weekRevenue)} total</p>
          <div className="bar-chart" role="img" aria-label="Revenue per day for the last 7 days">
            {stats.last7Days.map((d) => (
              <div key={d.day} className="bar-col" title={`${d.day}: ${rupees(d.revenue)} from ${d.orders} orders`}>
                <span className="bar-value">{d.revenue ? rupees(d.revenue) : ""}</span>
                <div className="bar" style={{ height: `${(d.revenue / maxRevenue) * 100}%` }} />
                <span className="bar-label">{dayFmt.format(new Date(`${d.day}T00:00:00Z`))}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h3>Best sellers</h3>
          {stats.topItems.length === 0 ? (
            <p>No orders yet.</p>
          ) : (
            <ol className="top-items">
              {stats.topItems.map((t) => (
                <li key={t.name}>
                  <div className="top-item-row">
                    <span>{t.name}</span>
                    <span>
                      {t.quantity} sold · {rupees(t.revenue)}
                    </span>
                  </div>
                  <div className="top-item-bar" style={{ width: `${(t.quantity / maxQty) * 100}%` }} />
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
