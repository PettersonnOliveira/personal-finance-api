package com.portfolio.personal_finance_api.services;

import com.portfolio.personal_finance_api.Exceptions.ResourceNotFoundException;
import com.portfolio.personal_finance_api.dtos.CategoryResponseDTO;
import com.portfolio.personal_finance_api.dtos.TransactionRequestDTO;
import com.portfolio.personal_finance_api.dtos.TransactionResponseDTO;
import com.portfolio.personal_finance_api.dtos.TransactionUpdateDTO;
import com.portfolio.personal_finance_api.entities.Category;
import com.portfolio.personal_finance_api.entities.Transaction;
import com.portfolio.personal_finance_api.entities.TransactionType;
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

    public TransactionResponseDTO create(TransactionRequestDTO inputData){
        Category category = categoryRepository.findById(inputData.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada"));

        Transaction transaction = new Transaction(inputData);
        transaction.setCategory(category);
        Transaction transactionSalva = transactionRepository.save(transaction);
        return new TransactionResponseDTO(transactionSalva);

    }

    public List<TransactionResponseDTO> listAll(){
        List<Transaction> list = transactionRepository.findAll();
        return list.stream()
                .map(TransactionResponseDTO::new)
                .toList();
    }
    public TransactionResponseDTO findById(Long id){
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transação nao encontrada"));
        return new TransactionResponseDTO(transaction);
    }
    public List<TransactionResponseDTO> findByType(TransactionType type){
        List<Transaction> transactions = transactionRepository.findByType(type);
        return transactions.stream()
                .map(TransactionResponseDTO::new)
                .toList();
    }
    public List<TransactionResponseDTO> findByCategoryId(Long categoryId) {
        List<Transaction> transactions = transactionRepository.findByCategoryId(categoryId);
        return transactions.stream()
                .map(TransactionResponseDTO::new)
                .toList();
    }
    public TransactionResponseDTO update(Long id, TransactionUpdateDTO inputData){
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaçao não encontrada "));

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
    public void delete(Long id){
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transação nao encontrada"));
        transactionRepository.delete(transaction);
    }
    public BigDecimal calculateBalance() {
        BigDecimal totalIncome = transactionRepository.sumByType(TransactionType.INCOME);
        BigDecimal totalExpense = transactionRepository.sumByType(TransactionType.EXPENSE);
        return totalIncome.subtract(totalExpense);
    }
}
