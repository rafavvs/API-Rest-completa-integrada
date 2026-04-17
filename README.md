# API REST de Jogos (Versão Avançada)

Esta é uma API REST completa para gerenciar uma biblioteca de jogos, construída com **Node.js**, **Express** e **Sequelize (SQLite)**. Esta versão inclui autenticação via **JWT**, persistência real em banco de dados e relacionamentos entre tabelas.

## Funcionalidades

- `CRUD Completo`: Cadastro, leitura, atualização e deleção de jogos.
- `Persistência`: Dados salvos em banco de dados SQLite (`database.sqlite`).
- `Relacionamentos (JOIN)`: Cada jogo é vinculado a uma desenvolvedora via ID.
- `Autenticação`: Rotas de escrita (POST, PUT, DELETE) protegidas por JWT.
- `Filtros Avançados`: Busca por gênero e plataforma.
- `Ordenação e Paginação`: Suporte aos parâmetros `ordem`, `page` e `limit`.
- `Validação Robustas`: Verificação de tipos de dados e campos obrigatórios.
- `Seed Automático`: O banco é populado com 20 jogos iniciais na primeira execução.

# Endpoints

## Autenticação
- `POST /api/login`: Gera o token de acesso (Usuário: `admin` / Senha: `123`).

## Jogos
- `GET /api/jogos`: Lista todos os jogos.
  - Query Params: `genero`, `plataforma`, `ordem` (titulo ou preco), `page`, `limit`.
- `GET /api/jogos/:id`: Busca detalhes de um jogo específico (inclui a desenvolvedora).
- `POST /api/jogos`: Cadastra um novo jogo (Requer Token).
- `PUT /api/jogos/:id`: Atualiza dados de um jogo (Requer Token).
- `DELETE /api/jogos/:id`: Remove um jogo do sistema (Requer Token).

## Estrutura dos Dados

### Jogo
- `id`: Identificador único (Número)
- `titulo`: Nome do jogo (String - Único)
- `genero`: Categoria (String)
- `plataforma`: Consoles/Sistemas (String)
- `ano`: Ano de lançamento (Número)
- `preco`: Valor do jogo (Número)
- `desenvolvedoraId`: ID da desenvolvedora (Chave Estrangeira)

## Como Executar

Inicialize o projeto e instale as dependências:
   ```bash
   npm init -y
   npm install express sequelize sqlite3 jsonwebtoken
   npm install --save-dev jest supertest
   ```
Adicione no seu package.json:
   ```json
   "scripts": {
    "start": "node index.js",
    "test": "jest"
   }
   ```

Execute o servidor:
   ```Bash
   npm start
   ```

Para rodar a bateria de testes automatizados:
   ```Bash
   npm test
   ```

#