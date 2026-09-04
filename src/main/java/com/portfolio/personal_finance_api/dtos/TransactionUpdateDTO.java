package com.portfolio.personal_finance_api.dtos;

import com.portfolio.personal_finance_api.entities.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionUpdateDTO(
        Long id,
        String description,
        BigDecimal amount,
        TransactionType type,
        LocalDate date,
        Long categoryId
) {
}
