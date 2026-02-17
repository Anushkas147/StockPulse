package com.example.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.backend.model.Product;
import com.example.backend.service.InventoryService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api")
public class InventoryController {

    private final InventoryService svc;

    public InventoryController(InventoryService svc) {
        this.svc = svc;
    }

    @GetMapping("/items")
    public List<Product> getItems(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category) {
        if ((search != null && !search.isBlank()) || (category != null && !category.isBlank())) {
            return svc.searchProducts(search, category);
        }
        return svc.getAll();
    }

    @PostMapping("/items")
    public Product addItem(@RequestBody Product p) {
        return svc.addProduct(p);
    }

    @PutMapping("/items/{code}")
    public Map<String, Object> updateItem(@PathVariable String code, @RequestBody Map<String, Object> updates) {
        Product updated = svc.updateProduct(code, updates);
        if (updated != null) {
            return Map.of("success", true, "updatedItem", updated);
        }
        return Map.of("success", false, "message", "Product not found");
    }

    @DeleteMapping("/items/{code}")
    public Map<String, Object> deleteItem(@PathVariable String code) {
        boolean ok = svc.deleteByCode(code);
        return Map.of("success", ok);
    }

    @PostMapping("/dispatch")
    public Map<String, Object> dispatch(@RequestBody Map<String, String> body) {
        String code = body.get("code");
        return svc.dispatch(code);
    }

    @PostMapping("/order")
    public Map<String, Object> order(@RequestBody Map<String, Object> body) {
        String code = (String) body.get("code");
        int qty = ((Number) body.get("qty")).intValue();
        return svc.order(code, qty);
    }

    @GetMapping("/pending")
    public List<?> getPending() {
        return svc.getPending();
    }

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        return svc.stats();
    }

    @GetMapping("/activity")
    public List<?> getActivity() {
        return svc.getActivity();
    }

    @PostMapping("/undo")
    public Map<String, Object> undo() {
        boolean ok = svc.undoLast();
        return Map.of("success", ok);
    }
}
