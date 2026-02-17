package com.example.backend.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.backend.model.Product;
import com.example.backend.repository.ProductRepository;

@Service
public class InventoryService {

    private final ProductRepository repo;

    // HashMap for fast product lookup (code → product)
    private final Map<String, Product> productMap = new ConcurrentHashMap<>();

    // Queue (FIFO) for pending orders
    private final Deque<PendingOrder> pendingQueue = new ArrayDeque<>();

    // Stack (LIFO) for undo operations
    private final Deque<Runnable> actionStack = new ArrayDeque<>();

    // Activity log (recent actions)
    private final LinkedList<ActivityEntry> activityLog = new LinkedList<>();
    private static final int MAX_ACTIVITY = 50;

    public InventoryService(ProductRepository repo) {
        this.repo = repo;
        // Load existing DB data into productMap
        repo.findAll().forEach(p -> productMap.put(p.getCode(), p));
    }

    // Helper: Generate Hash Code
    private String generateCode(String name) {
        int hash = Math.abs(name.hashCode());
        return "P" + (hash % 10000);
    }

    // Helper: Log activity
    private void logActivity(String action, String details) {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        activityLog.addFirst(new ActivityEntry(timestamp, action, details));
        if (activityLog.size() > MAX_ACTIVITY) {
            activityLog.removeLast();
        }
    }

    // CRUD
    public List<Product> getAll() {
        return new ArrayList<>(productMap.values());
    }

    public Product getByCode(String code) {
        return productMap.get(code);
    }

    // Search products by name or code
    public List<Product> searchProducts(String query, String category) {
        return productMap.values().stream()
                .filter(p -> {
                    boolean matchesQuery = true;
                    boolean matchesCategory = true;
                    if (query != null && !query.isBlank()) {
                        String q = query.toLowerCase();
                        matchesQuery = p.getName().toLowerCase().contains(q)
                                || p.getCode().toLowerCase().contains(q);
                    }
                    if (category != null && !category.isBlank() && !category.equalsIgnoreCase("all")) {
                        matchesCategory = p.getCategory() != null
                                && p.getCategory().equalsIgnoreCase(category);
                    }
                    return matchesQuery && matchesCategory;
                })
                .collect(Collectors.toList());
    }

    public Product addProduct(Product p) {
        // Auto-generate unique code using name-based hash
        String code = generateCode(p.getName());
        int i = 1;
        while (repo.existsByCode(code)) {
            code = generateCode(p.getName() + i);
            i++;
        }
        p.setCode(code);

        if (p.getCategory() == null || p.getCategory().isBlank()) {
            p.setCategory("General");
        }

        Product saved = repo.save(p);
        productMap.put(saved.getCode(), saved);

        // Push undo (remove this product)
        actionStack.push(() -> {
            repo.deleteById(saved.getId());
            productMap.remove(saved.getCode());
        });

        logActivity("ADD", "Added product: " + saved.getName() + " (" + saved.getCode() + ") — Qty: " + saved.getAvailable());

        return saved;
    }

    // Update product
    public Product updateProduct(String code, Map<String, Object> updates) {
        Product p = productMap.get(code);
        if (p == null) return null;

        String oldName = p.getName();
        int oldRequired = p.getRequired();
        String oldCategory = p.getCategory();

        if (updates.containsKey("name")) {
            p.setName((String) updates.get("name"));
        }
        if (updates.containsKey("required")) {
            p.setRequired(((Number) updates.get("required")).intValue());
        }
        if (updates.containsKey("available")) {
            p.setAvailable(((Number) updates.get("available")).intValue());
        }
        if (updates.containsKey("category")) {
            p.setCategory((String) updates.get("category"));
        }

        Product saved = repo.save(p);
        productMap.put(code, saved);

        // Push undo
        actionStack.push(() -> {
            p.setName(oldName);
            p.setRequired(oldRequired);
            p.setCategory(oldCategory);
            repo.save(p);
            productMap.put(code, p);
        });

        logActivity("EDIT", "Updated product: " + saved.getName() + " (" + code + ")");

        return saved;
    }

    public boolean deleteByCode(String code) {
        Product p = productMap.remove(code);
        if (p != null) {
            repo.deleteById(p.getId());
            // Push undo (re-add)
            actionStack.push(() -> {
                Product restored = repo.save(p);
                productMap.put(restored.getCode(), restored);
            });
            logActivity("DELETE", "Deleted product: " + p.getName() + " (" + code + ")");
            return true;
        }
        return false;
    }

    // ---------- Dispatch Logic ----------
    public Map<String, Object> dispatch(String code) {
        Map<String, Object> res = new HashMap<>();
        Product p = productMap.get(code);
        if (p == null) {
            res.put("success", false);
            res.put("message", "Product not found");
            return res;
        }
        if (p.getAvailable() >= p.getRequired()) {
            int prev = p.getAvailable();
            p.setAvailable(prev - p.getRequired());
            repo.save(p);
            // Push undo
            actionStack.push(() -> {
                p.setAvailable(prev);
                repo.save(p);
                productMap.put(code, p);
            });
            res.put("success", true);
            res.put("message", "Dispatched successfully");
            res.put("updatedItem", p);
            logActivity("DISPATCH", "Dispatched " + p.getRequired() + " units of " + p.getName() + " (" + code + ")");
        } else {
            int need = p.getRequired() - p.getAvailable();
            pendingQueue.addLast(new PendingOrder(code, need));
            res.put("success", false);
            res.put("message", "Insufficient stock — order queued");
            logActivity("QUEUE", "Queued order for " + need + " units of " + p.getName() + " (" + code + ")");
        }
        return res;
    }

    // ---------- Order Logic ----------
    public Map<String, Object> order(String code, int qty) {
        Map<String, Object> res = new HashMap<>();
        Product p = productMap.get(code);
        if (p == null) {
            res.put("success", false);
            res.put("message", "Product not found");
            return res;
        }

        int prev = p.getAvailable();
        p.setAvailable(prev + qty);
        repo.save(p);

        // Push undo
        actionStack.push(() -> {
            p.setAvailable(prev);
            repo.save(p);
            productMap.put(code, p);
        });

        // Try resolving queued orders
        resolveQueueForCode(code);

        logActivity("ORDER", "Ordered " + qty + " more units of " + p.getName() + " (" + code + ")");

        res.put("success", true);
        res.put("updatedItem", p);
        return res;
    }

    private void resolveQueueForCode(String code) {
        Iterator<PendingOrder> it = pendingQueue.iterator();
        while (it.hasNext()) {
            PendingOrder po = it.next();
            if (po.getCode().equals(code)) {
                Product p = productMap.get(code);
                if (p.getAvailable() >= po.getQty()) {
                    int prev = p.getAvailable();
                    p.setAvailable(prev - po.getQty());
                    repo.save(p);
                    // Push undo
                    actionStack.push(() -> {
                        p.setAvailable(prev);
                        repo.save(p);
                        productMap.put(code, p);
                    });
                    it.remove();
                }
            }
        }
    }

    // ---------- Pending Orders ----------
    public List<PendingOrder> getPending() {
        return new ArrayList<>(pendingQueue);
    }

    // ---------- Stats ----------
    public Map<String, Object> stats() {
        Map<String, Object> s = new HashMap<>();
        s.put("totalProducts", productMap.size());
        s.put("totalQty", productMap.values().stream().mapToInt(Product::getAvailable).sum());
        s.put("pending", pendingQueue.size());
        s.put("lowStock", productMap.values().stream().filter(p -> p.getAvailable() < p.getRequired()).count());
        s.put("inStock", productMap.values().stream().filter(p -> p.getAvailable() >= p.getRequired()).count());

        // Category counts
        Map<String, Long> categories = productMap.values().stream()
                .collect(Collectors.groupingBy(
                        p -> p.getCategory() != null ? p.getCategory() : "General",
                        Collectors.counting()));
        s.put("categories", categories);

        return s;
    }

    // ---------- Activity Log ----------
    public List<ActivityEntry> getActivity() {
        return new ArrayList<>(activityLog);
    }

    // ---------- Undo ----------
    public boolean undoLast() {
        if (actionStack.isEmpty()) return false;
        Runnable r = actionStack.pop();
        r.run();
        logActivity("UNDO", "Last action was undone");
        return true;
    }

    // ---------- Inner Classes ----------
    public static class PendingOrder {
        private final String code;
        private final int qty;
        public PendingOrder(String code, int qty) { this.code = code; this.qty = qty; }
        public String getCode() { return code; }
        public int getQty() { return qty; }
    }

    public static class ActivityEntry {
        private final String timestamp;
        private final String action;
        private final String details;
        public ActivityEntry(String timestamp, String action, String details) {
            this.timestamp = timestamp;
            this.action = action;
            this.details = details;
        }
        public String getTimestamp() { return timestamp; }
        public String getAction() { return action; }
        public String getDetails() { return details; }
    }
}
