package com.portfolio.personal_finance_api.repositories;

import com.portfolio.personal_finance_api.entities.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category,Long> {

}
