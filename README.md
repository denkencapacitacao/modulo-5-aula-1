# Prática — Integração Full Stack

Este pacote contém dois projetos para a prática de integração:

- `backend/`: API REST em C# com ASP.NET Core 8.
- `frontend/`: aplicação React + Vite consumindo a API.
- `docker-compose.yml`: orquestração dos dois serviços.

## Objetivo didático

Demonstrar, em uma prática curta, os conceitos da Aula 1:

- separação entre front-end e back-end;
- comunicação via HTTP/JSON;
- contrato de API;
- status codes;
- tratamento de erros no front-end;
- CORS;
- configuração por ambiente;
- containerização básica.

## Como executar com Docker

Na raiz do projeto, execute:

```bash
docker compose up --build
```

Depois acesse:

- Front-end: http://localhost:3000
- Back-end: http://localhost:8080
- Healthcheck da API: http://localhost:8080/health

## Endpoints da API

- `GET /api/test-results`
- `GET /api/test-results/{id}`
- `POST /api/test-results`
- `PUT /api/test-results/{id}`
- `DELETE /api/test-results/{id}`

## Contrato principal

### POST `/api/test-results`

```json
{
  "serialNumber": "400T0193A003",
  "station": "TEST_01",
  "status": "PASS"
}
```

Status aceitos:

- `PASS`
- `FAIL`
- `PENDING`

## Exercícios sugeridos para a aula

1. Acessar o front-end e verificar se os dados iniciais são carregados da API.
2. Criar um novo resultado de teste e observar o status `201 Created`.
3. Tentar criar um registro com serial vazio e observar o erro `400 Bad Request`.
4. Repetir o mesmo serial e estação para observar o erro `409 Conflict`.
5. Alterar o status de um registro e observar a chamada `PUT`.
6. Excluir um registro e observar a chamada `DELETE` com status `204 No Content`.
7. Abrir o DevTools do navegador e observar as requisições HTTP.

## Observação sobre CORS

O backend libera CORS para:

- `http://localhost:3000`
- `http://127.0.0.1:3000`
- `http://localhost:5173`
- `http://127.0.0.1:5173`

Isso permite executar o front-end tanto via Docker quanto em modo desenvolvimento com Vite.
