import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStats, getActivity } from "../api";
import { toast } from "react-toastify";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalQty: 0,
    pending: 0,
    lowStock: 0,
    inStock: 0,
  });
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    getStats()
      .then((res) => setStats(res.data))
      .catch(() => {
        toast.info("Backend not available — start the server first");
      });

    getActivity()
      .then((res) => setActivity(res.data.slice(0, 8)))
      .catch(() => { });
  }, []);

  const getActionDot = (action) => {
    const map = {
      ADD: "add",
      DELETE: "delete",
      DISPATCH: "dispatch",
      ORDER: "order",
      UNDO: "undo",
      EDIT: "edit",
      QUEUE: "queue",
    };
    return map[action] || "add";
  };

  const getActionEmoji = (action) => {
    const map = {
      ADD: "➕",
      DELETE: "🗑️",
      DISPATCH: "🚀",
      ORDER: "📥",
      UNDO: "↩️",
      EDIT: "✏️",
      QUEUE: "⏳",
    };
    return map[action] || "📌";
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <p className="subtitle">📅 {today}</p>
      </div>

      {/* Stat Cards */}
      <div className="cards">
        <div className="card slide-up">
          <span className="card-icon">📦</span>
          <h3>Total Products</h3>
          <p>{stats.totalProducts}</p>
        </div>

        <div className="card slide-up">
          <span className="card-icon">🔢</span>
          <h3>Total Quantity</h3>
          <p>{stats.totalQty}</p>
        </div>

        <div className="card success slide-up">
          <span className="card-icon">✅</span>
          <h3>In Stock</h3>
          <p>{stats.inStock}</p>
        </div>

        <div
          className={`card slide-up ${stats.lowStock > 0 ? "warning" : ""}`}
        >
          <span className="card-icon">⚠️</span>
          <h3>Low Stock</h3>
          <p>{stats.lowStock}</p>
        </div>

        <div
          className={`card slide-up ${stats.pending > 0 ? "warning" : ""}`}
        >
          <span className="card-icon">⏳</span>
          <h3>Pending Orders</h3>
          <p>{stats.pending}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section slide-up">
        <h3 className="section-title">🚀 Quick Actions</h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link to="/items">
            <button className="btn-primary">📦 Manage Inventory</button>
          </Link>
          <Link to="/analytics">
            <button className="btn-outline">📈 View Analytics</button>
          </Link>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="section slide-up">
        <h3 className="section-title">📋 Recent Activity</h3>
        {activity.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📭</span>
            <h3>No activity yet</h3>
            <p>Start by adding products to your inventory</p>
          </div>
        ) : (
          <ul className="activity-list">
            {activity.map((a, i) => (
              <li key={i} className="activity-item">
                <span
                  className={`activity-dot ${getActionDot(a.action)}`}
                ></span>
                <div className="activity-content">
                  <p className="activity-details">
                    {getActionEmoji(a.action)} {a.details}
                  </p>
                  <p className="activity-time">{a.timestamp}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
