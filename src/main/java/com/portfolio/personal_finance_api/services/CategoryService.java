package com.portfolio.personal_finance_api.services;

import com.portfolio.personal_finance_api.Exceptions.ResourceNotFoundException;
import com.portfolio.personal_finance_api.dtos.CategoryRequestDTO;
import com.portfolio.personal_finance_api.dtos.CategoryResponseDTO;
import com.portfolio.personal_finance_api.entities.Category;
import com.portfolio.personal_finance_api.repositories.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public CategoryResponseDTO create(CategoryRequestDTO inputData){
        Category category = new Category(inputData);
        Category categorySalva = categoryRepository.save(category);
        return new CategoryResponseDTO(categorySalva);
    }

    public List<CategoryResponseDTO> listAll(){
        List<Category> categoryList = categoryRepository.findAll();
        return categoryList.stream()
                .map(CategoryResponseDTO::new)
                .toList();
    }
    public CategoryResponseDTO findById(Long id){
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada"));
        return new CategoryResponseDTO(category);
    }

    public void delete(Long id){
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada"));
        categoryRepository.delete(category);
    }
}
