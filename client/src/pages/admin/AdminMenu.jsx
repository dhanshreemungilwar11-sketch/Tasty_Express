import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../../lib/api";
import { invalidateMenuCache } from "../../hooks/useMenu";
import { useToast } from "../../context/ToastContext";

const EMPTY = { name: "", category: "", price: "", description: "", image: "", veg: true };

export default function AdminMenu() {
  const [items, setItems] = useState(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    api("/admin/menu")
      .then((data) => setItems(data.items))
      .catch((err) => showToast(err.message));
  }, [showToast]);

  async function update(item, changes, message) {
    try {
      const { item: updated } = await api(`/admin/menu/${item.id}`, { method: "PATCH", body: changes });
      setItems((list) => list.map((i) => (i.id === updated.id ? updated : i)));
      invalidateMenuCache(); // so the customer menu shows the change
      if (message) showToast(message);
    } catch (err) {
      showToast(err.message);
    }
  }

  function savePrice(item, value) {
    const price = Number(value);
    if (price === item.price) return;
    update(item, { price }, `${item.name} is now ₹${price}`);
  }

  async function create(e) {
    e.preventDefault();
    setFormError("");
    try {
      const { item } = await api("/admin/menu", {
        method: "POST",
        body: { ...draft, price: Number(draft.price) },
      });
      setItems((list) => [...list, item]);
      invalidateMenuCache();
      setDraft(EMPTY);
      setAdding(false);
      showToast(`${item.name} added to the menu`);
    } catch (err) {
      setFormError(err.message);
    }
  }

  if (!items) return <div className="page-loading">Loading menu…</div>;

  const categories = [...new Set(items.map((i) => i.category))];
  const set = (field) => (e) =>
    setDraft((d) => ({ ...d, [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  return (
    <div>
      <div className="admin-toolbar">
        <p>
          <strong>{items.length}</strong> dishes · switch a dish off when it sells out and it disappears from the
          customer menu
        </p>
        <button type="button" className="btn btn-primary btn-small" onClick={() => setAdding((a) => !a)}>
          <Plus size={16} /> {adding ? "Close" : "Add dish"}
        </button>
      </div>

      {adding && (
        <form className="panel add-dish account-form" onSubmit={create}>
          <label>
            Name
            <input value={draft.name} onChange={set("name")} required />
          </label>
          <label>
            Category
            <select value={draft.category} onChange={set("category")} required>
              <option value="">Choose…</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            Price (₹)
            <input type="number" min="1" step="1" value={draft.price} onChange={set("price")} required />
          </label>
          <label className="span-2">
            Description
            <input value={draft.description} onChange={set("description")} maxLength={255} />
          </label>
          <label className="span-2">
            <span>
              Image URL <span className="optional">(optional)</span>
            </span>
            <input type="url" value={draft.image} onChange={set("image")} placeholder="https://…" />
          </label>
          <label className="check-label">
            <input type="checkbox" checked={draft.veg} onChange={set("veg")} /> Vegetarian
          </label>
          {formError && <p className="form-error span-2">{formError}</p>}
          <button type="submit" className="btn btn-primary">
            Save dish
          </button>
        </form>
      )}

      <div className="panel table-panel">
        <table className="menu-table">
          <thead>
            <tr>
              <th>Dish</th>
              <th>Category</th>
              <th>Price (₹)</th>
              <th>Popular</th>
              <th>Available</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className={item.available ? "" : "is-off"}>
                <td>
                  <div className="dish-cell">
                    {item.image ? <img src={item.image} alt="" /> : <span className="dish-placeholder" />}
                    <div>
                      <strong>{item.name}</strong>
                      <span className={`veg-mark ${item.veg ? "is-veg" : "is-nonveg"}`}>
                        {item.veg ? "Veg" : "Non-veg"}
                      </span>
                    </div>
                  </div>
                </td>
                <td>{item.category}</td>
                <td>
                  <input
                    key={item.price}
                    className="price-input"
                    type="number"
                    min="1"
                    step="1"
                    defaultValue={item.price}
                    aria-label={`Price of ${item.name}`}
                    onBlur={(e) => savePrice(item, e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                  />
                </td>
                <td>
                  <Toggle
                    checked={item.popular}
                    label={`Show ${item.name} as popular`}
                    onChange={(v) => update(item, { popular: v })}
                  />
                </td>
                <td>
                  <Toggle
                    checked={item.available}
                    label={`${item.name} available`}
                    onChange={(v) => update(item, { available: v }, `${item.name} is now ${v ? "available" : "switched off"}`)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle ${checked ? "is-on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}
