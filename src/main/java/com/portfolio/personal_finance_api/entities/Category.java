package com.portfolio.personal_finance_api.entities;

import com.portfolio.personal_finance_api.dtos.CategoryRequestDTO;
import com.portfolio.personal_finance_api.dtos.TransactionRequestDTO;
import jakarta.persistence.*;

import java.util.Objects;
@Entity
@Table(name = "categories")
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Enumerated(EnumType.STRING)
    private TransactionType type;

    public Category(){
    }

    public Category(CategoryRequestDTO inputData) {
        this.name = inputData.name();
        this.type = inputData.type();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public TransactionType getType() {
        return type;
    }

    public void setType(TransactionType type) {
        this.type = type;
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        Category category = (Category) o;
        return Objects.equals(id, category.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
