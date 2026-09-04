package com.portfolio.personal_finance_api.dtos;

import com.portfolio.personal_finance_api.entities.TransactionType;

public record CategoryRequestDTO(
        String name,
        TransactionType type
) {
}
