import { useEffect, useState } from "react";
import { getStats, getItems } from "../api";
import { toast } from "react-toastify";

export default function Analytics() {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalQty: 0,
        pending: 0,
        lowStock: 0,
        inStock: 0,
        categories: {},
    });
    const [items, setItems] = useState([]);

    useEffect(() => {
        getStats()
            .then((res) => setStats(res.data))
            .catch(() => toast.info("Backend not available"));

        getItems()
            .then((res) => setItems(res.data))
            .catch(() => { });
    }, []);

    // Items needing attention (low stock, sorted by deficit)
    const lowStockItems = items
        .filter((i) => i.available < i.required)
        .sort((a, b) => a.available / a.required - b.available / b.required);

    // Stock health percentage
    const healthPercent =
        stats.totalProducts > 0
            ? Math.round((stats.inStock / stats.totalProducts) * 100)
            : 0;

    // Category data
    const categories = stats.categories || {};
    const totalCategoryItems = Object.values(categories).reduce(
        (s, v) => s + v,
        0
    );

    // Colors for categories
    const catColors = [
        "#1f7a8c",
        "#7c3aed",
        "#10b981",
        "#f59e0b",
        "#ef4444",
        "#ec4899",
        "#3b82f6",
        "#14b8a6",
    ];

    return (
        <div className="fade-in">
            <div className="dashboard-header">
                <h2>📈 Analytics</h2>
                <p className="subtitle">Stock health overview and insights</p>
            </div>

            {/* Summary Cards */}
            <div className="cards" style={{ marginBottom: 28 }}>
                <div className="card slide-up">
                    <span className="card-icon">💚</span>
                    <h3>Stock Health</h3>
                    <p>{healthPercent}%</p>
                    <div className="stock-progress" style={{ marginTop: 10 }}>
                        <div
                            className={`stock-progress-fill ${healthPercent >= 70
                                    ? "green"
                                    : healthPercent >= 40
                                        ? "amber"
                                        : "red"
                                }`}
                            style={{ width: `${healthPercent}%` }}
                        ></div>
                    </div>
                </div>

                <div className="card slide-up">
                    <span className="card-icon">📊</span>
                    <h3>Categories</h3>
                    <p>{Object.keys(categories).length}</p>
                </div>

                <div className="card warning slide-up">
                    <span className="card-icon">🔻</span>
                    <h3>Need Attention</h3>
                    <p>{lowStockItems.length}</p>
                </div>
            </div>

            <div className="analytics-grid">
                {/* Category Breakdown */}
                <div className="section slide-up">
                    <h3 className="section-title">🏷️ Category Breakdown</h3>
                    {Object.keys(categories).length === 0 ? (
                        <div className="empty-state" style={{ padding: 24 }}>
                            <p>No categories yet — add some products first</p>
                        </div>
                    ) : (
                        <>
                            {Object.entries(categories).map(([cat, count], idx) => (
                                <div key={cat} className="health-bar-container">
                                    <div className="health-label">
                                        <span>{cat}</span>
                                        <span>
                                            {count} item{count !== 1 ? "s" : ""} (
                                            {totalCategoryItems > 0
                                                ? Math.round((count / totalCategoryItems) * 100)
                                                : 0}
                                            %)
                                        </span>
                                    </div>
                                    <div className="health-bar">
                                        <div
                                            className="health-bar-fill"
                                            style={{
                                                width: `${totalCategoryItems > 0
                                                        ? (count / totalCategoryItems) * 100
                                                        : 0
                                                    }%`,
                                                background: catColors[idx % catColors.length],
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                </div>

                {/* Items Needing Attention */}
                <div className="section slide-up">
                    <h3 className="section-title">⚠️ Items Needing Attention</h3>
                    {lowStockItems.length === 0 ? (
                        <div className="empty-state" style={{ padding: 24 }}>
                            <span className="empty-state-icon" style={{ fontSize: 32 }}>
                                ✅
                            </span>
                            <h3 style={{ fontSize: 16 }}>All items are well-stocked!</h3>
                        </div>
                    ) : (
                        <ul className="category-list">
                            {lowStockItems.map((item) => {
                                const deficit = item.required - item.available;
                                const ratio = Math.round(
                                    (item.available / item.required) * 100
                                );
                                return (
                                    <li key={item.code} className="category-item">
                                        <div>
                                            <div
                                                className="category-name"
                                                style={{ fontWeight: 600, color: "#1e293b" }}
                                            >
                                                {item.name}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 12,
                                                    color: "#94a3b8",
                                                    marginTop: 2,
                                                }}
                                            >
                                                {item.code} · {item.available}/{item.required} ({ratio}
                                                %)
                                            </div>
                                        </div>
                                        <span
                                            className={`badge ${ratio < 30 ? "badge-danger" : "badge-warning"
                                                }`}
                                        >
                                            Need {deficit}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </div>

            {/* Inventory Summary Table */}
            <div className="section slide-up" style={{ marginTop: 20 }}>
                <h3 className="section-title">📋 Full Inventory Summary</h3>
                <div
                    style={{
                        fontSize: 14,
                        color: "#94a3b8",
                        marginBottom: 16,
                    }}
                >
                    Total of{" "}
                    <strong style={{ color: "#1e293b" }}>{stats.totalProducts}</strong>{" "}
                    products with{" "}
                    <strong style={{ color: "#1e293b" }}>{stats.totalQty}</strong> total
                    units in stock.
                    {stats.lowStock > 0 && (
                        <span style={{ color: "#f59e0b" }}>
                            {" "}
                            {stats.lowStock} item{stats.lowStock > 1 ? "s" : ""} below
                            required levels.
                        </span>
                    )}
                </div>

                {items.length === 0 ? (
                    <div className="empty-state" style={{ padding: 24 }}>
                        <p>No products in inventory</p>
                    </div>
                ) : (
                    <div className="items-table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Stock Level</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item) => {
                                    const pct =
                                        item.required > 0
                                            ? Math.min(
                                                100,
                                                Math.round((item.available / item.required) * 100)
                                            )
                                            : 100;
                                    const color =
                                        pct >= 80 ? "green" : pct >= 40 ? "amber" : "red";
                                    return (
                                        <tr key={item.code}>
                                            <td>{item.code}</td>
                                            <td style={{ color: "#1e293b", fontWeight: 500 }}>
                                                {item.name}
                                            </td>
                                            <td>{item.category || "General"}</td>
                                            <td style={{ minWidth: 160 }}>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        fontSize: 12,
                                                        marginBottom: 4,
                                                    }}
                                                >
                                                    <span>
                                                        {item.available}/{item.required}
                                                    </span>
                                                    <span>{pct}%</span>
                                                </div>
                                                <div className="stock-progress">
                                                    <div
                                                        className={`stock-progress-fill ${color}`}
                                                        style={{ width: `${pct}%` }}
                                                    ></div>
                                                </div>
                                            </td>
                                            <td>
                                                {pct >= 80 ? (
                                                    <span className="badge badge-success">● Good</span>
                                                ) : pct >= 40 ? (
                                                    <span className="badge badge-warning">● Low</span>
                                                ) : (
                                                    <span className="badge badge-danger">● Critical</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
