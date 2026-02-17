import { useState } from "react";

export default function ItemModal({
  item,
  onClose,
  onDispatch,
  onOrder,
  onEdit,
}) {
  const deficit =
    item.required - item.available > 0 ? item.required - item.available : 0;
  const [orderQty, setOrderQty] = useState(deficit || 1);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editRequired, setEditRequired] = useState(item.required);
  const [editCategory, setEditCategory] = useState(item.category || "General");

  const stockPercent =
    item.required > 0
      ? Math.min(100, Math.round((item.available / item.required) * 100))
      : 100;

  const stockColor =
    stockPercent >= 80 ? "green" : stockPercent >= 40 ? "amber" : "red";

  const stockColorHex =
    stockPercent >= 80 ? "#10b981" : stockPercent >= 40 ? "#f59e0b" : "#ef4444";

  const handleDispatch = () => onDispatch();
  const handleOrder = () => {
    if (!orderQty || orderQty <= 0) return;
    onOrder(orderQty);
  };

  const handleSaveEdit = () => {
    if (!editName || editName.trim() === "") return;
    onEdit({
      name: editName.trim(),
      required: parseInt(editRequired) || 0,
      category: editCategory,
    });
    setEditing(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {item.name}{" "}
            <span style={{ color: "#94a3b8", fontSize: 14 }}>
              {item.code}
            </span>
          </h3>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Stock Level Indicator */}
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 13, color: "#94a3b8" }}>
              Stock Level
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: stockColorHex }}>
              {stockPercent}%
            </span>
          </div>
          <div className="stock-progress">
            <div
              className={`stock-progress-fill ${stockColor}`}
              style={{ width: `${stockPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Info Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              background: "#ecfdf5",
              padding: "12px 16px",
              borderRadius: 10,
            }}
          >
            <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>
              Available
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#10b981" }}>
              {item.available}
            </div>
          </div>
          <div
            style={{
              background: "#f5f3ff",
              padding: "12px 16px",
              borderRadius: 10,
            }}
          >
            <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>
              Required
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#7c3aed" }}>
              {item.required}
            </div>
          </div>
        </div>

        {/* Category & Status */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <span className="badge badge-success" style={{ fontSize: 12 }}>
            🏷️ {item.category || "General"}
          </span>
          {item.available < item.required && (
            <span className="badge badge-danger">⚠️ Low Stock</span>
          )}
        </div>

        {/* Edit Mode */}
        {editing ? (
          <div style={{ marginBottom: 20 }}>
            <div className="form-group">
              <label>Product Name</label>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Required Quantity</label>
              <input
                type="number"
                min="0"
                value={editRequired}
                onChange={(e) => setEditRequired(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
              >
                <option>General</option>
                <option>Electronics</option>
                <option>Food & Beverage</option>
                <option>Office Supplies</option>
                <option>Raw Materials</option>
                <option>Packaging</option>
                <option>Other</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-primary btn-sm" onClick={handleSaveEdit}>
                💾 Save
              </button>
              <button
                className="btn-ghost btn-sm"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Order Section */}
            {item.available < item.required && (
              <div style={{ marginBottom: 16 }}>
                <label
                  style={{
                    fontSize: 12,
                    color: "#94a3b8",
                    display: "block",
                    marginBottom: 8,
                    textTransform: "uppercase",
                    fontWeight: 600,
                    letterSpacing: 0.5,
                  }}
                >
                  Order Quantity
                </label>
                <div className="qty-control">
                  <button
                    onClick={() => setOrderQty(Math.max(1, orderQty - 1))}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={orderQty}
                    onChange={(e) =>
                      setOrderQty(Math.max(1, parseInt(e.target.value) || 1))
                    }
                  />
                  <button onClick={() => setOrderQty(orderQty + 1)}>+</button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                marginTop: 8,
              }}
            >
              <button className="btn-success btn-sm" onClick={handleDispatch}>
                🚀 Dispatch
              </button>
              {item.available < item.required && (
                <button className="btn-cyan btn-sm" onClick={handleOrder}>
                  📥 Order +{orderQty}
                </button>
              )}
              <button
                className="btn-ghost btn-sm"
                onClick={() => setEditing(true)}
              >
                ✏️ Edit
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
