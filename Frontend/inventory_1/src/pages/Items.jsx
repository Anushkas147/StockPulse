import React, { useEffect, useState, useCallback } from "react";
import { getItems, addItem, deleteItem, updateItem } from "../api";
import API from "../api";
import { toast } from "react-toastify";
import ItemModal from "../components/ItemModal";
import "./Items.css";

const CATEGORIES = [
  "All",
  "General",
  "Electronics",
  "Food & Beverage",
  "Office Supplies",
  "Raw Materials",
  "Packaging",
  "Other",
];

export default function Items() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedItem, setSelectedItem] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    available: "",
    required: "",
    category: "General",
  });

  // Fetch all items from backend
  const fetchItems = useCallback(async () => {
    try {
      const res = await getItems();
      setItems(res.data);
    } catch (err) {
      console.error("Error fetching items:", err);
      toast.error("Error loading items — is the backend running?");
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Client-side filtering (instant, no API calls per keystroke)
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.code.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" ||
      (item.category || "General").toLowerCase() ===
      categoryFilter.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  // Add item
  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.name || newItem.name.trim() === "") {
      toast.error("Enter product name");
      return;
    }
    const available = Number(newItem.available);
    const required = Number(newItem.required);
    if (isNaN(available) || available < 0) {
      toast.error("Enter a valid Available quantity");
      return;
    }
    if (isNaN(required) || required < 0) {
      toast.error("Enter a valid Required quantity");
      return;
    }

    try {
      const payload = {
        name: newItem.name.trim(),
        available: Math.floor(available),
        required: Math.floor(required),
        category: newItem.category || "General",
      };
      await addItem(payload);
      toast.success("Product added successfully!");
      setNewItem({ name: "", available: "", required: "", category: "General" });
      setShowAddForm(false);
      fetchItems();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to add item";
      toast.error(msg);
    }
  };

  // Undo
  const handleUndo = async () => {
    try {
      const res = await API.post("/undo");
      if (res?.data?.success) {
        toast.success("Last action undone");
        fetchItems();
      } else {
        toast.info("Nothing to undo");
      }
    } catch (err) {
      toast.error("Undo failed");
    }
  };

  // Delete
  const handleDelete = async (code) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await deleteItem(code);
      toast.info("Product deleted");
      fetchItems(); // refresh from server for consistency
    } catch (err) {
      toast.error("Error deleting item");
    }
  };

  // Dispatch
  const handleDispatch = async (item) => {
    if (item.available < item.required) {
      toast.error("Cannot dispatch: stock is below required level!");
      return;
    }
    try {
      await API.post("/dispatch", { code: item.code });
      toast.success("Dispatched successfully!");
      setSelectedItem(null);
      fetchItems();
    } catch (err) {
      toast.error("Error dispatching item");
    }
  };

  // Order
  const handleOrderMore = async (item, qty) => {
    if (!qty || qty <= 0) {
      toast.error("Enter a valid quantity");
      return;
    }
    try {
      await API.post("/order", { code: item.code, qty: parseInt(qty) });
      toast.success(`Ordered ${qty} more of ${item.name}!`);
      setSelectedItem(null);
      fetchItems();
    } catch (err) {
      toast.error("Error ordering more");
    }
  };

  // Edit
  const handleEdit = async (item, updates) => {
    if (!updates.name || updates.name.trim() === "") {
      toast.error("Product name cannot be empty");
      return;
    }
    if (isNaN(updates.required) || updates.required < 0) {
      toast.error("Invalid required quantity");
      return;
    }
    try {
      await updateItem(item.code, updates);
      toast.success("Product updated!");
      setSelectedItem(null);
      fetchItems();
    } catch (err) {
      toast.error("Error updating product");
    }
  };

  // Get status badge
  const getStatusBadge = (item) => {
    const ratio = item.required > 0 ? item.available / item.required : 1;
    if (ratio >= 1) return <span className="badge badge-success">● In Stock</span>;
    if (ratio >= 0.4) return <span className="badge badge-warning">● Low Stock</span>;
    return <span className="badge badge-danger">● Critical</span>;
  };

  return (
    <div className="items-page fade-in">
      {/* Header */}
      <div className="page-header">
        <h2>📦 Inventory Management</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-ghost btn-sm" onClick={handleUndo}>
            ↩️ Undo
          </button>
          <button
            className="btn-primary btn-sm"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? "✕ Cancel" : "➕ Add Product"}
          </button>
        </div>
      </div>

      {/* Add Form (collapsible) */}
      {showAddForm && (
        <div className="add-form-section slide-up">
          <h3>➕ New Product</h3>
          <form onSubmit={handleAddItem}>
            <div className="form-inline">
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. Laptop Charger"
                  value={newItem.name}
                  onChange={(e) =>
                    setNewItem({ ...newItem, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Available</label>
                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  value={newItem.available}
                  onChange={(e) =>
                    setNewItem({ ...newItem, available: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Required</label>
                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  value={newItem.required}
                  onChange={(e) =>
                    setNewItem({ ...newItem, required: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={newItem.category}
                  onChange={(e) =>
                    setNewItem({ ...newItem, category: e.target.value })
                  }
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ flex: "none" }}>
                <label>&nbsp;</label>
                <button type="submit" className="btn-primary">
                  💾 Save
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search products by name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Items Table */}
      <div className="items-table-container">
        <div className="table-header-bar">
          <span className="item-count">
            Showing <strong>{filteredItems.length}</strong> of{" "}
            <strong>{items.length}</strong> product
            {items.length !== 1 ? "s" : ""}
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📦</span>
            <h3>No products found</h3>
            <p>
              {search || categoryFilter !== "All"
                ? "Try adjusting your search or filter"
                : "Click '+ Add Product' to get started"}
            </p>
          </div>
        ) : (
          <div className="items-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Available</th>
                  <th>Required</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const isLow = item.available < item.required;
                  return (
                    <tr
                      key={item.id || item.code}
                      className={isLow ? "low-stock" : ""}
                    >
                      <td>{item.code}</td>
                      <td style={{ fontWeight: 500, color: "#1e293b" }}>
                        {item.name}
                      </td>
                      <td>
                        <span
                          className="badge"
                          style={{
                            background: "#f5f3ff",
                            color: "#7c3aed",
                          }}
                        >
                          {item.category || "General"}
                        </span>
                      </td>
                      <td
                        style={{
                          fontWeight: 700,
                          color: isLow ? "#ef4444" : "#10b981",
                        }}
                      >
                        {item.available}
                      </td>
                      <td>{item.required}</td>
                      <td>{getStatusBadge(item)}</td>
                      <td>
                        <div className="actions-cell">
                          <button
                            className="btn-outline btn-sm"
                            onClick={() => setSelectedItem(item)}
                          >
                            👁️ Details
                          </button>
                          <button
                            className="btn-danger btn-sm"
                            onClick={() => handleDelete(item.code)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <ItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onDispatch={() => handleDispatch(selectedItem)}
          onOrder={(qty) => handleOrderMore(selectedItem, qty)}
          onEdit={(updates) => handleEdit(selectedItem, updates)}
        />
      )}
    </div>
  );
}
