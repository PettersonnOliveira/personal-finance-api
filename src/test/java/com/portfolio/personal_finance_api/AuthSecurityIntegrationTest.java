package com.portfolio.personal_finance_api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.personal_finance_api.dtos.auth.LoginRequest;
import com.portfolio.personal_finance_api.dtos.auth.RegisterRequest;
import com.portfolio.personal_finance_api.entities.Role;
import com.portfolio.personal_finance_api.entities.User;
import com.portfolio.personal_finance_api.repositories.UserRepository;
import com.portfolio.personal_finance_api.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Testes de integração da autenticação/autorização stateless com JWT:
 * - registro (201 com token)
 * - login (200 com token)
 * - acesso a endpoint protegido sem token (401)
 * - acesso a endpoint protegido com token válido (200)
 * - acesso a endpoint apenas ADMIN com usuário comum (403)
 * - login com credenciais inválidas (401)
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
class AuthSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    void deveRegistrarNovoUsuarioERetornarToken() throws Exception {
        RegisterRequest request = new RegisterRequest("João Silva", "joao@teste.com", "123456");

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.name").value("João Silva"))
                .andExpect(jsonPath("$.email").value("joao@teste.com"))
                .andExpect(jsonPath("$.role").value("USER"));
    }

    @Test
    void deveAutenticarERetornarToken() throws Exception {
        cadastrarUsuario("joao@teste.com", "123456", Role.USER);

        LoginRequest request = new LoginRequest("joao@teste.com", "123456");

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void naoDeveAcessarEndpointProtegidoSemToken() throws Exception {
        mockMvc.perform(get("/transactions"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void deveAcessarEndpointProtegidoComTokenValido() throws Exception {
        User user = cadastrarUsuario("joao@teste.com", "123456", Role.USER);
        String token = jwtService.generateToken(user);

        mockMvc.perform(get("/transactions")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void naoDeveAcessarEndpointAdminComUsuarioComum() throws Exception {
        User user = cadastrarUsuario("joao@teste.com", "123456", Role.USER);
        String token = jwtService.generateToken(user);

        mockMvc.perform(get("/auth/admin")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void loginComCredenciaisInvalidasDeveRetornar401() throws Exception {
        cadastrarUsuario("joao@teste.com", "123456", Role.USER);

        LoginRequest request = new LoginRequest("joao@teste.com", "senha_errada");

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    private User cadastrarUsuario(String email, String senha, Role role) {
        User user = new User("João Silva", email, passwordEncoder.encode(senha), role);
        return userRepository.save(user);
    }
}
