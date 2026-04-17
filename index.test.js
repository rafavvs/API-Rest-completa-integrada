const request = require('supertest');
const app = require('./index');

describe('Testes da API de Jogos', () => {
    let token = '';

    beforeAll(async () => {
        // Gera o token antes dos testes
        const res = await request(app)
            .post('/api/login')
            .send({ usuario: 'admin', senha: '123' });
            
        token = res.body.token;
    });

    it('Deve listar jogos com sucesso', async () => {
        const res = await request(app).get('/api/jogos');
        
        expect(res.statusCode).toBe(200);
        expect(res.body.sucesso).toBe(true);
        expect(Array.isArray(res.body.dados)).toBe(true);
    });

    it('Não deve criar um jogo sem token JWT', async () => {
        const res = await request(app)
            .post('/api/jogos')
            .send({
                titulo: 'Teste', 
                genero: 'Ação', 
                plataforma: 'PC', 
                ano: 2024, 
                preco: 50, 
                desenvolvedoraId: 1
            });
            
        expect(res.statusCode).toBe(401);
    });

    it('Deve criar um jogo válido com token JWT', async () => {
        const res = await request(app)
            .post('/api/jogos')
            .set('Authorization', `Bearer ${token}`)
            .send({ 
                titulo: `Novo Jogo ${Date.now()}`, 
                genero: 'Ação', 
                plataforma: 'PC', 
                ano: 2024, 
                preco: 50, 
                desenvolvedoraId: 1 
            });
        
        expect(res.statusCode).toBe(201);
        expect(res.body.sucesso).toBe(true);
    });

    it('Deve retornar 404 ao buscar jogo inexistente', async () => {
        const res = await request(app).get('/api/jogos/9999');
        
        expect(res.statusCode).toBe(404);
    });
});