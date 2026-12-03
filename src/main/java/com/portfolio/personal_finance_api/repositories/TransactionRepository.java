package com.portfolio.personal_finance_api.repositories;

import com.portfolio.personal_finance_api.entities.Transaction;
import com.portfolio.personal_finance_api.entities.TransactionType;
import com.portfolio.personal_finance_api.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByType(TransactionType type);

    List<Transaction> findByCategoryId(Long categoryId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.type = :type")
    BigDecimal sumByType(@Param("type") TransactionType type);

    List<Transaction> findByUser(User user);

    List<Transaction> findByTypeAndUser(TransactionType type, User user);

    List<Transaction> findByCategoryIdAndUser(Long categoryId, User user);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.type = :type AND t.user = :user")
    BigDecimal sumByTypeAndUser(@Param("type") TransactionType type, @Param("user") User user);
}
