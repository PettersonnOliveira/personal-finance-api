# 💰 Personal Finance API

API REST desenvolvida para controle financeiro pessoal: cadastro de categorias, registro de receitas e despesas, filtros por tipo e por categoria, e cálculo de saldo em tempo real.

Este é o sexto projeto do meu portfólio de estudos em Java e Spring Boot, com foco em consultas agregadas (`@Query` com `SUM`) e no uso correto de `BigDecimal` para valores monetários.

## 💡 Problema que resolve

Controlar finanças pessoais em planilhas ou anotações soltas costuma gerar problemas como:

- Perder o controle real de quanto entrou e quanto saiu no período
- Falta de categorização clara entre receitas e despesas
- Cálculo manual e sujeito a erro do saldo disponível

A Personal Finance API centraliza o registro de transações financeiras, categorizadas como receita ou despesa, com cálculo de saldo automático e consultas filtradas.

## 🛠️ Tecnologias utilizadas

- **Java 21**
- **Spring Boot**
- **Spring Web** (REST API)
- **Spring Data JPA**
- **MySQL**
- **Bean Validation** (validação de dados de entrada)
- **Maven**

## 🏗️ Arquitetura

```
Controller → Service → Repository → Banco de Dados
```

- **Controller**: recebe requisições HTTP e devolve respostas
- **Service**: contém as regras de negócio, incluindo o cálculo do saldo
- **Repository**: comunicação com o banco de dados, incluindo consultas derivadas (`findByType`, `findByCategoryId`) e uma consulta customizada com `@Query` para agregação (`SUM`)
- **DTOs**: protegem a API — o `TransactionResponseDTO` expõe apenas o nome da categoria, sem aninhar o objeto inteiro
- **Exceptions**: exceções customizadas capturadas globalmente, garantindo respostas de erro consistentes

## 📦 Modelo de dados

### Category
| Campo | Tipo |
|---|---|
| id | Long |
| name | String |
| type | Enum (`INCOME`, `EXPENSE`) |

### Transaction
| Campo | Tipo |
|---|---|
| id | Long |
| description | String |
| amount | BigDecimal |
| type | Enum (`INCOME`, `EXPENSE`) |
| date | LocalDate |
| category | Category (relacionamento `@ManyToOne`) |

### Por que `BigDecimal` em vez de `Double`
Valores monetários não devem usar `Double`/`float`, pois esses tipos têm imprecisão de ponto flutuante — o que pode gerar diferenças de centavos em somas repetidas. `BigDecimal` é o tipo adequado do Java para cálculos financeiros, e por isso as operações de soma e subtração no saldo usam métodos como `.add()` e `.subtract()` em vez dos operadores aritméticos comuns.

## 🧠 Relacionamento

```
1 Category
  ↓
  N Transactions
```

- `Transaction` → `@ManyToOne` → cada transação pertence a exatamente uma categoria

## 📌 Endpoints disponíveis

### Categories
| Ação | Método | Rota |
|---|---|---|
| Criar categoria | `POST` | `/categories` |
| Listar categorias | `GET` | `/categories` |
| Buscar categoria por ID | `GET` | `/categories/{id}` |
| Deletar categoria | `DELETE` | `/categories/{id}` |

### Transactions
| Ação | Método | Rota |
|---|---|---|
| Criar transação | `POST` | `/transactions` |
| Listar transações | `GET` | `/transactions` |
| Buscar transação por ID | `GET` | `/transactions/{id}` |
| Atualizar transação | `PUT` | `/transactions/{id}` |
| Deletar transação | `DELETE` | `/transactions/{id}` |
| Filtrar por tipo | `GET` | `/transactions/type/{type}` |
| Filtrar por categoria | `GET` | `/transactions/category/{categoryId}` |
| **Calcular saldo** | `GET` | `/transactions/balance` |

### Exemplo — Criar transação

**POST** `/transactions`

```json
{
  "description": "Salário de Agosto",
  "amount": 5000.00,
  "type": "INCOME",
  "date": "2026-08-05",
  "categoryId": 1
}
```

**Resposta (201 Created)**

```json
{
  "id": 1,
  "description": "Salário de Agosto",
  "amount": 5000.00,
  "type": "INCOME",
  "date": "2026-08-05",
  "categoryName": "Salário"
}
```

### Exemplo — Calcular saldo

**GET** `/transactions/balance`

```json
3500.00
```

> O saldo é sempre calculado em tempo real, somando todas as transações do tipo `INCOME` e subtraindo todas do tipo `EXPENSE`, através de uma consulta agregada direto no banco de dados — nenhum valor de saldo é armazenado ou pode ficar desatualizado.

## 🔥 Regra de negócio

| Regra | Comportamento |
|---|---|
| `categoryId` precisa existir para criar ou atualizar uma transação | `404 Not Found` |

## ⚠️ Tratamento de erros

A API utiliza exceções customizadas, capturadas globalmente através de `@RestControllerAdvice`:

- **`ResourceNotFoundException`** → devolve `404 Not Found` (recurso não encontrado pelo ID)
- **`BusinessRuleException`** → devolve `400 Bad Request` (reservada para futuras regras de negócio)

## ✅ Validações

Os DTOs de entrada possuem validação via Bean Validation nos campos obrigatórios, retornando `400 Bad Request` quando violadas.

## ⚙️ Como rodar o projeto localmente

### Pré-requisitos
- Java 21 instalado
- MySQL rodando localmente
- Maven (ou usar o `mvnw` incluso no projeto)

### Passos

1. Clone o repositório
```bash
git clone <url-do-repositorio>
```

2. Configure o banco de dados no arquivo `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/personal_finance?createDatabaseIfNotExist=true
spring.datasource.username=SEU_USUARIO
spring.datasource.password=SUA_SENHA
spring.jpa.hibernate.ddl-auto=update
```

> ⚠️ Este arquivo contém credenciais sensíveis e não deveria ser versionado com dados reais em um projeto de produção.

3. Execute a aplicação:
```bash
./mvnw spring-boot:run
```

4. A API estará disponível em `http://localhost:8080`

### Testando

Recomenda-se o uso do [Postman](https://www.postman.com/) ou [Insomnia](https://insomnia.rest/) para testar os endpoints.

## 🗺️ Próximos passos (roadmap)

- [ ] Filtro por período (data inicial e final)
- [ ] Saldo agrupado por categoria
- [ ] Autenticação e autorização com Spring Security + JWT
- [ ] Paginação nas listagens

## 📝 O que aprendi construindo esse projeto

- Uso correto de `BigDecimal` para valores monetários, e por que `Double`/`float` não são adequados para esse fim
- Consultas customizadas com `@Query` e JPQL, incluindo agregação com `SUM` e proteção contra resultado nulo com `COALESCE`
- Consultas derivadas que "atravessam" um relacionamento (`findByCategoryId`, filtrando pelo id de uma entidade relacionada)
- O princípio de nunca armazenar um valor calculável (como o saldo) — sempre recalcular em tempo real a partir dos dados reais, evitando inconsistência
- Reforço da separação DTO de entrada (`categoryId`, como número) vs. DTO de saída (`categoryName`, resumido) em relacionamentos

---

Desenvolvido por Petterson Oliveira como parte do meu portfólio de estudos em Java e Spring Boot.
