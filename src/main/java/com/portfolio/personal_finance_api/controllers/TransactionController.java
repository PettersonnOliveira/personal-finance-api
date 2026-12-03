package com.portfolio.personal_finance_api.controllers;

import com.portfolio.personal_finance_api.dtos.CategoryResponseDTO;
import com.portfolio.personal_finance_api.dtos.TransactionRequestDTO;
import com.portfolio.personal_finance_api.dtos.TransactionResponseDTO;
import com.portfolio.personal_finance_api.dtos.TransactionUpdateDTO;
import com.portfolio.personal_finance_api.entities.Transaction;
import com.portfolio.personal_finance_api.entities.TransactionType;
import com.portfolio.personal_finance_api.entities.User;
import com.portfolio.personal_finance_api.services.TransactionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;


@RestController
@RequestMapping("transactions")
public class TransactionController {
    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping
    public ResponseEntity<TransactionResponseDTO> create (@RequestBody TransactionRequestDTO inputData,
                                                          @AuthenticationPrincipal User user){
        TransactionResponseDTO transactionResponseDTO = transactionService.create(inputData, user);
        return ResponseEntity.status(HttpStatus.CREATED).body(transactionResponseDTO);
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponseDTO>> listAll(@AuthenticationPrincipal User user){
        List<TransactionResponseDTO> transactions = transactionService.listAll(user);
        return ResponseEntity.ok(transactions);
    }
    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponseDTO> findById(@PathVariable Long id, @AuthenticationPrincipal User user){
        TransactionResponseDTO transactionResponseDTO = transactionService.findById(id, user);
        return ResponseEntity.ok(transactionResponseDTO);
    }
    @GetMapping("/type/{type}")
    public ResponseEntity<List<TransactionResponseDTO>> findByType(@PathVariable TransactionType type, @AuthenticationPrincipal User user){
        List<TransactionResponseDTO> transactions = transactionService.findByType(type, user);
            return ResponseEntity.ok(transactions);
    }
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<TransactionResponseDTO>> findCategory (@PathVariable Long categoryId, @AuthenticationPrincipal User user){
        List<TransactionResponseDTO> transactions = transactionService.findByCategoryId(categoryId, user);
        return ResponseEntity.ok(transactions);
    }
    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponseDTO> update (@PathVariable Long id, @RequestBody TransactionUpdateDTO inputData, @AuthenticationPrincipal User user){
        TransactionResponseDTO transactionResponseDTO = transactionService.update(id,inputData, user);
        return ResponseEntity.ok(transactionResponseDTO);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable  Long id, @AuthenticationPrincipal User user){
        transactionService.delete(id, user);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/balance")
    public ResponseEntity<BigDecimal> getBalance(@AuthenticationPrincipal User user) {
        BigDecimal balance = transactionService.calculateBalance(user);
        return ResponseEntity.ok(balance);
    }
}
