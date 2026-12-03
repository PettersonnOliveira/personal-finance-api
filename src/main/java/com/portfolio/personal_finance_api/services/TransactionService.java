package com.portfolio.personal_finance_api.services;

import com.portfolio.personal_finance_api.Exceptions.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import com.portfolio.personal_finance_api.dtos.CategoryResponseDTO;
import com.portfolio.personal_finance_api.dtos.TransactionRequestDTO;
import com.portfolio.personal_finance_api.dtos.TransactionResponseDTO;
import com.portfolio.personal_finance_api.dtos.TransactionUpdateDTO;
import com.portfolio.personal_finance_api.entities.Category;
import com.portfolio.personal_finance_api.entities.Transaction;
import com.portfolio.personal_finance_api.entities.TransactionType;
import com.portfolio.personal_finance_api.entities.User;
import com.portfolio.personal_finance_api.repositories.CategoryRepository;
import com.portfolio.personal_finance_api.repositories.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class TransactionService {
    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;

    public TransactionService(TransactionRepository transactionRepository, CategoryRepository categoryRepository) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
    }

    public TransactionResponseDTO create(TransactionRequestDTO inputData, User user) {
        Category category = categoryRepository.findById(inputData.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada"));

        Transaction transaction = new Transaction(inputData);
        transaction.setCategory(category);
        transaction.setUser(user);
        Transaction transactionSalva = transactionRepository.save(transaction);
        return new TransactionResponseDTO(transactionSalva);

    }

    public List<TransactionResponseDTO> listAll(User user) {
        List<Transaction> list = transactionRepository.findByUser(user);
        return list.stream()
                .map(TransactionResponseDTO::new)
                .toList();
    }

    public TransactionResponseDTO findById(Long id, User user) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada"));
        checkOwnership(transaction, user);
        return new TransactionResponseDTO(transaction);
    }

    public List<TransactionResponseDTO> findByType(TransactionType type, User user) {
        List<Transaction> transactions = transactionRepository.findByTypeAndUser(type, user);
        return transactions.stream()
                .map(TransactionResponseDTO::new)
                .toList();
    }

    public List<TransactionResponseDTO> findByCategoryId(Long categoryId, User user) {
        List<Transaction> transactions = transactionRepository.findByCategoryIdAndUser(categoryId, user);
        return transactions.stream()
                .map(TransactionResponseDTO::new)
                .toList();
    }

    public TransactionResponseDTO update(Long id, TransactionUpdateDTO inputData, User user) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada "));
        checkOwnership(transaction, user);

        Category category = categoryRepository.findById(inputData.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada"));

        transaction.setAmount(inputData.amount());
        transaction.setDate(inputData.date());
        transaction.setDescription(inputData.description());
        transaction.setCategory(category);
        transaction.setType(inputData.type());

        Transaction transactionAtualizada = transactionRepository.save(transaction);
        return new TransactionResponseDTO(transactionAtualizada);
    }

    public void delete(Long id, User user) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada"));
        checkOwnership(transaction, user);
        transactionRepository.delete(transaction);
    }

    public BigDecimal calculateBalance(User user) {
        BigDecimal totalIncome = transactionRepository.sumByTypeAndUser(TransactionType.INCOME, user);
        BigDecimal totalExpense = transactionRepository.sumByTypeAndUser(TransactionType.EXPENSE, user);
        return totalIncome.subtract(totalExpense);
    }

    private void checkOwnership(Transaction transaction, User user) {
        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Acesso negado a este recurso");
        }
    }
}
