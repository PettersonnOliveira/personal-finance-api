package com.portfolio.personal_finance_api.controllers;

import com.portfolio.personal_finance_api.dtos.CategoryResponseDTO;
import com.portfolio.personal_finance_api.dtos.TransactionRequestDTO;
import com.portfolio.personal_finance_api.dtos.TransactionResponseDTO;
import com.portfolio.personal_finance_api.dtos.TransactionUpdateDTO;
import com.portfolio.personal_finance_api.entities.Transaction;
import com.portfolio.personal_finance_api.entities.TransactionType;
import com.portfolio.personal_finance_api.services.TransactionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<TransactionResponseDTO> create (@RequestBody TransactionRequestDTO inputData){
        TransactionResponseDTO transactionResponseDTO = transactionService.create(inputData);
        return ResponseEntity.status(HttpStatus.CREATED).body(transactionResponseDTO);
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponseDTO>> listAll(){
        List<TransactionResponseDTO> transactions = transactionService.listAll();
        return ResponseEntity.ok(transactions);
    }
    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponseDTO> findById(@PathVariable Long id){
        TransactionResponseDTO transactionResponseDTO = transactionService.findById(id);
        return ResponseEntity.ok(transactionResponseDTO);
    }
    @GetMapping("/type/{type}")
    public ResponseEntity<List<TransactionResponseDTO>> findByType(@PathVariable TransactionType type){
        List<TransactionResponseDTO> transactions = transactionService.findByType(type);
            return ResponseEntity.ok(transactions);
    }
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<TransactionResponseDTO>> findCategory (@PathVariable Long categoryId){
        List<TransactionResponseDTO> transactions = transactionService.findByCategoryId(categoryId);
        return ResponseEntity.ok(transactions);
    }
    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponseDTO> update (@PathVariable Long id, @RequestBody TransactionUpdateDTO inputData){
        TransactionResponseDTO transactionResponseDTO = transactionService.update(id,inputData);
        return ResponseEntity.ok(transactionResponseDTO);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable  Long id){
        transactionService.delete(id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/balance")
    public ResponseEntity<BigDecimal> getBalance() {
        BigDecimal balance = transactionService.calculateBalance();
        return ResponseEntity.ok(balance);
    }
}
