package com.example.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "product")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String code;
    private String name;
    private int available;
    private int required;
    private String category;

    public Product() {
        this.category = "General";
    }

    public Product(String code, String name, int available, int required) {
        this.code = code;
        this.name = name;
        this.available = available;
        this.required = required;
        this.category = "General";
    }

    public Product(String code, String name, int available, int required, String category) {
        this.code = code;
        this.name = name;
        this.available = available;
        this.required = required;
        this.category = category != null ? category : "General";
    }

    // Getters and Setters
    public Long getId() { return id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getAvailable() { return available; }
    public void setAvailable(int available) { this.available = available; }

    public int getRequired() { return required; }
    public void setRequired(int required) { this.required = required; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}
