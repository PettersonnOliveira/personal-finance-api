package com.portfolio.personal_finance_api.controllers;

import com.portfolio.personal_finance_api.dtos.CategoryRequestDTO;
import com.portfolio.personal_finance_api.dtos.CategoryResponseDTO;
import com.portfolio.personal_finance_api.entities.Category;
import com.portfolio.personal_finance_api.services.CategoryService;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categories")
public class CategoryController {
    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @PostMapping
    public ResponseEntity<CategoryResponseDTO> create (@RequestBody CategoryRequestDTO inputData){
        CategoryResponseDTO categoryResponseDTO = categoryService.create(inputData);
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryResponseDTO);
    }

    @GetMapping
    public ResponseEntity<List<CategoryResponseDTO>> listAll(){
        List<CategoryResponseDTO> categories = categoryService.listAll();
        return ResponseEntity.ok(categories);
    }
    @GetMapping("/{id}")
    public ResponseEntity<CategoryResponseDTO> findById(@PathVariable Long id){
        CategoryResponseDTO categoryResponseDTO = categoryService.findById(id);
        return ResponseEntity.ok(categoryResponseDTO);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id){
        categoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
