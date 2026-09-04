package com.portfolio.personal_finance_api.dtos;

import com.portfolio.personal_finance_api.entities.Transaction;
import com.portfolio.personal_finance_api.entities.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionResponseDTO(
        Long id,
        String description,
        BigDecimal amount,
        TransactionType type,
        LocalDate date,
        String categoryName
) {
    public TransactionResponseDTO(Transaction transaction) {
        this(transaction.getId(), transaction.getDescription(), transaction.getAmount(),transaction.getType(), transaction.getDate(),transaction.getCategory().getName());
    }
}
