import "./MenuSkeleton.css";

/** Grey placeholder cards shown while the menu loads. */
export default function MenuSkeleton({ count = 6 }) {
  return (
    <div className="menu-grid" aria-busy="true" aria-label="Loading menu">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="menu-card skeleton-card">
          <div className="skeleton-media" />
          <div className="skeleton-body">
            <div className="skeleton-line" style={{ width: "70%" }} />
            <div className="skeleton-line" style={{ width: "90%" }} />
            <div className="skeleton-line" style={{ width: "40%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
