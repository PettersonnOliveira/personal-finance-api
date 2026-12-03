package com.portfolio.personal_finance_api.config;

import com.portfolio.personal_finance_api.entities.Role;
import com.portfolio.personal_finance_api.entities.User;
import com.portfolio.personal_finance_api.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Seed de dados de inicialização. Garante a existência de um usuário de
 * demonstração (admin@finance.com / Admin@1) no banco de dados ao iniciar a
 * aplicação, criando-o ou atualizando sua senha caso já exista.
 */
@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedDemoUser(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String email = "admin@finance.com";
            String rawPassword = "Admin@1";

            User admin = userRepository.findByEmail(email).orElseGet(User::new);
            admin.setName("Administrador");
            admin.setEmail(email);
            admin.setPassword(passwordEncoder.encode(rawPassword));
            admin.setRole(Role.ADMIN);

            userRepository.save(admin);
        };
    }
}
