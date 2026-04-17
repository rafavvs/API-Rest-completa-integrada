const express = require('express');
const { Sequelize, DataTypes, Op } = require('sequelize');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const SECRET_KEY = "chave_super_secreta_api";

app.use(express.json());

// Configuração do banco de dados utilizando SQlite e Sequelize
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite',
    logging: false
});

// Modelos e Relacionamentos (JOINs)
const Desenvolvedora = sequelize.define('Desenvolvedora', {
    nome: { 
        type: DataTypes.STRING, 
        allowNull: false, 
        unique: true 
    }
}, { 
    timestamps: false 
});

const Jogo = sequelize.define('Jogo', {
    titulo: { 
        type: DataTypes.STRING, 
        allowNull: false, 
        unique: true 
    },
    genero: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    plataforma: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    ano: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
    },
    preco: { 
        type: DataTypes.FLOAT, 
        allowNull: false 
    }
}, { 
    timestamps: false 
});

// 1 Desenvolvedora tem Vários Jogos (1:N)
Desenvolvedora.hasMany(Jogo, { foreignKey: 'desenvolvedoraId' });
Jogo.belongsTo(Desenvolvedora, { foreignKey: 'desenvolvedoraId', as: 'desenvolvedora' });

// SEED: Popular banco de dados (20 registros iniciais)
async function initDB() {
    await sequelize.sync();
    
    const count = await Jogo.count();
    
    if (count === 0) {
        console.log("Populando banco de dados com 20 jogos iniciais");
        
        const devs = [
            "Riot Games", "Rockstar", "CD Projekt Red", "Behaviour", 
            "Epic Games", "Mojang", "Roblox Corp", "Valve", "Blizzard", 
            "Mob Entertainment", "Innersloth", "Supercell", "Ghost Town Games", 
            "Nintendo", "Team Cherry", "Capcom", "Mediatonic", "semiwork"
        ];
        
        const devMap = {};
        
        for (let dev of devs) {
            const novaDev = await Desenvolvedora.create({ nome: dev });
            devMap[dev] = novaDev.id;
        }

        const jogosIniciais = [
            { titulo: "Valorant", genero: "FPS", plataforma: "PC", ano: 2020, preco: 0.0, desenvolvedoraId: devMap["Riot Games"] },
            { titulo: "GTA V", genero: "Ação", plataforma: "Multi", ano: 2013, preco: 149.9, desenvolvedoraId: devMap["Rockstar"] },
            { titulo: "Cyberpunk 2077", genero: "RPG", plataforma: "Multi", ano: 2020, preco: 199.9, desenvolvedoraId: devMap["CD Projekt Red"] },
            { titulo: "Dead by Daylight", genero: "Terror", plataforma: "Multi", ano: 2016, preco: 69.9, desenvolvedoraId: devMap["Behaviour"] },
            { titulo: "Fortnite", genero: "Battle Royale", plataforma: "Multi", ano: 2017, preco: 0.0, desenvolvedoraId: devMap["Epic Games"] },
            { titulo: "Minecraft", genero: "Sandbox", plataforma: "Multi", ano: 2011, preco: 99.0, desenvolvedoraId: devMap["Mojang"] },
            { titulo: "Red Dead Redemption 2", genero: "Ação", plataforma: "Multi", ano: 2018, preco: 299.9, desenvolvedoraId: devMap["Rockstar"] },
            { titulo: "Roblox", genero: "Sandbox", plataforma: "Multi", ano: 2006, preco: 0.0, desenvolvedoraId: devMap["Roblox Corp"] },
            { titulo: "CS:GO", genero: "FPS", plataforma: "PC", ano: 2012, preco: 0.0, desenvolvedoraId: devMap["Valve"] },
            { titulo: "Overwatch 2", genero: "FPS", plataforma: "Multi", ano: 2022, preco: 0.0, desenvolvedoraId: devMap["Blizzard"] },
            { titulo: "Poppy Playtime", genero: "Terror", plataforma: "PC", ano: 2021, preco: 49.9, desenvolvedoraId: devMap["Mob Entertainment"] },
            { titulo: "Among Us", genero: "Party", plataforma: "Multi", ano: 2018, preco: 0.0, desenvolvedoraId: devMap["Innersloth"] },
            { titulo: "Clash Royale", genero: "Estratégia", plataforma: "Mobile", ano: 2016, preco: 0.0, desenvolvedoraId: devMap["Supercell"] },
            { titulo: "Overcooked", genero: "Party", plataforma: "Multi", ano: 2016, preco: 30.0, desenvolvedoraId: devMap["Ghost Town Games"] },
            { titulo: "Super Mario Bros", genero: "Plataforma", plataforma: "NES", ano: 1985, preco: 0.0, desenvolvedoraId: devMap["Nintendo"] },
            { titulo: "Hollow Knight", genero: "Metroidvania", plataforma: "Multi", ano: 2017, preco: 45.0, desenvolvedoraId: devMap["Team Cherry"] },
            { titulo: "Resident Evil Requiem", genero: "Terror", plataforma: "Multi", ano: 2024, preco: 250.0, desenvolvedoraId: devMap["Capcom"] },
            { titulo: "Fall Guys", genero: "Battle Royale", plataforma: "Multi", ano: 2020, preco: 0.0, desenvolvedoraId: devMap["Mediatonic"] },
            { titulo: "R.E.P.O.", genero: "Terror", plataforma: "PC", ano: 2025, preco: 29.99, desenvolvedoraId: devMap["semiwork"] },
            { titulo: "League of Legends", genero: "MOBA", plataforma: "PC", ano: 2009, preco: 0.0, desenvolvedoraId: devMap["Riot Games"] }
        ];

        await Jogo.bulkCreate(jogosIniciais);
        
        console.log("Banco populado com sucesso!");
    }
}

initDB();

// Middlewares e validações
function authMiddleware(req, res, next) {
    const token = req.headers['authorization'];
    
    if (!token) {
        return res.status(401).json({ sucesso: false, mensagem: "Token não fornecido" });
    }
    
    jwt.verify(token.replace('Bearer ', ''), SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ sucesso: false, mensagem: "Token inválido" });
        }
        
        req.user = decoded;
        next();
    });
}

function validarJogo(jogo) {
    const erros = [];
    
    if (!jogo.titulo || typeof jogo.titulo !== 'string') erros.push('Título inválido');
    if (!jogo.genero || typeof jogo.genero !== 'string') erros.push('Gênero inválido');
    if (!jogo.plataforma || typeof jogo.plataforma !== 'string') erros.push('Plataforma inválida');
    if (!jogo.ano || typeof jogo.ano !== 'number' || jogo.ano < 1950 || jogo.ano > new Date().getFullYear() + 2) erros.push('Ano inválido');
    if (jogo.preco === undefined || typeof jogo.preco !== 'number' || jogo.preco < 0) erros.push('Preço inválido');
    if (!jogo.desenvolvedoraId || typeof jogo.desenvolvedoraId !== 'number') erros.push('ID da Desenvolvedora inválido');
    
    return erros;
}

// Rotas
// Login para gerar JWT
app.post('/api/login', (req, res) => {
    const { usuario, senha } = req.body;
    
    if (usuario === 'admin' && senha === '123') {
        const token = jwt.sign({ id: 1, usuario }, SECRET_KEY, { expiresIn: '1h' });
        return res.json({ sucesso: true, token });
    }
    
    res.status(401).json({ sucesso: false, mensagem: "Credenciais inválidas" });
});

// GET /api/jogos (Listar, Filtrar, Ordenar, Paginar com JOIN)
app.get('/api/jogos', async (req, res) => {
    try {
        const { genero, plataforma, ordem, page, limit } = req.query;
        let where = {};
        let order = [];

        if (genero) where.genero = genero;
        if (plataforma) where.plataforma = { [Op.like]: `%${plataforma}%` };
        
        if (ordem === 'titulo') {
            order = [['titulo', 'ASC']];
        } else if (ordem === 'preco') {
            order = [['preco', 'ASC']];
        }

        let limitParam = limit ? parseInt(limit) : 10;
        let offsetParam = page ? (parseInt(page) - 1) * limitParam : 0;

        const { count, rows } = await Jogo.findAndCountAll({
            where, 
            order, 
            limit: limitParam, 
            offset: offsetParam,
            include: [{ 
                model: Desenvolvedora, 
                as: 'desenvolvedora', 
                attributes: ['nome'] 
            }]
        });

        res.json({ 
            sucesso: true, 
            total: count, 
            page: parseInt(page || 1), 
            limit: limitParam, 
            dados: rows 
        });

    } catch (err) {
        res.status(500).json({ sucesso: false, erro: err.message });
    }
});

// GET /api/jogos/:id
app.get('/api/jogos/:id', async (req, res) => {
    const jogo = await Jogo.findByPk(req.params.id, {
        include: [{ 
            model: Desenvolvedora, 
            as: 'desenvolvedora', 
            attributes: ['nome'] 
        }]
    });
    
    if (!jogo) {
        return res.status(404).json({ sucesso: false, mensagem: 'Jogo não encontrado' });
    }
    
    res.json({ sucesso: true, dados: jogo });
});

// POST /api/jogos (Protegido via JWT)
app.post('/api/jogos', authMiddleware, async (req, res) => {
    const erros = validarJogo(req.body);
    
    if (erros.length > 0) {
        return res.status(400).json({ sucesso: false, erros });
    }

    try {
        const novoJogo = await Jogo.create(req.body);
        
        res.status(201).json({ 
            sucesso: true, 
            mensagem: 'Jogo criado', 
            dados: novoJogo 
        });

    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ sucesso: false, mensagem: 'Título já existe' });
        }
        res.status(500).json({ sucesso: false, erro: err.message });
    }
});

// PUT /api/jogos/:id (Protegido via JWT)
app.put('/api/jogos/:id', authMiddleware, async (req, res) => {
    try {
        const jogo = await Jogo.findByPk(req.params.id);
        
        if (!jogo) {
            return res.status(404).json({ sucesso: false, mensagem: 'Jogo não encontrado' });
        }

        await jogo.update(req.body);
        
        res.json({ sucesso: true, mensagem: 'Jogo atualizado', dados: jogo });

    } catch (err) {
        res.status(500).json({ sucesso: false, erro: err.message });
    }
});

// DELETE /api/jogos/:id (Protegido via JWT)
app.delete('/api/jogos/:id', authMiddleware, async (req, res) => {
    const deletados = await Jogo.destroy({ 
        where: { id: req.params.id } 
    });
    
    if (deletados === 0) {
        return res.status(404).json({ sucesso: false, mensagem: 'Jogo não encontrado' });
    }
    
    res.json({ sucesso: true, mensagem: 'Jogo deletado' });
});

// Exportar app para testes
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`🎮 API rodando em http://localhost:${PORT}`);
    });
}

module.exports = app;