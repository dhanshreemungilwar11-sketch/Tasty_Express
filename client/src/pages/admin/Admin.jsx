import { useSearchParams } from "react-router-dom";
import { BarChart3, ClipboardList, UtensilsCrossed } from "lucide-react";
import AdminOrders from "./AdminOrders";
import AdminMenu from "./AdminMenu";
import AdminStats from "./AdminStats";
import "./Admin.css";

const TABS = [
  { id: "orders", label: "Orders", icon: ClipboardList, Component: AdminOrders },
  { id: "menu", label: "Menu", icon: UtensilsCrossed, Component: AdminMenu },
  { id: "insights", label: "Insights", icon: BarChart3, Component: AdminStats },
];

export default function Admin() {
  const [searchParams, setSearchParams] = useSearchParams();
  const active = TABS.find((t) => t.id === searchParams.get("tab")) ?? TABS[0];
  const { Component } = active;

  return (
    <section className="section admin-section">
      <div className="container admin-container">
        <div className="admin-head">
          <div>
            <p className="eyebrow">Restaurant dashboard</p>
            <h1 className="page-title">Tasty Express Kitchen</h1>
          </div>
          <nav className="admin-tabs" role="tablist" aria-label="Dashboard sections">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active.id === id}
                className={active.id === id ? "is-active" : ""}
                onClick={() => setSearchParams({ tab: id }, { replace: true })}
              >
                <Icon size={17} /> {label}
              </button>
            ))}
          </nav>
        </div>
        <Component />
      </div>
    </section>
  );
}
