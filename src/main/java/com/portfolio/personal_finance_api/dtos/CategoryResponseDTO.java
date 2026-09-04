package com.portfolio.personal_finance_api.dtos;

import com.portfolio.personal_finance_api.entities.Category;
import com.portfolio.personal_finance_api.entities.TransactionType;

public record CategoryResponseDTO(
        Long id,
        String name,
        TransactionType type
) {
    public CategoryResponseDTO(Category category) {
        this(category.getId(), category.getName(), category.getType());
    }
}
