package com.portfolio.personal_finance_api.dtos.auth;

import com.portfolio.personal_finance_api.entities.Role;

public record AuthResponse(
        String token,
        Long id,
        String name,
        String email,
        Role role
) {
}
