// Script de configuração/seed da base de dados
const mysql = require('mysql2/promise');

async function setupDatabase() {
    let connection;

    try {
        // Abre ligação ao servidor MySQL (sem database selecionada)
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: ''
        });

        console.log('Conexão ao MySQL estabelecida com sucesso!');

        // Cria a base de dados se não existir e passa a usá-la
        await connection.query(
            'CREATE DATABASE IF NOT EXISTS PSW_loja_jogos'
        );

        await connection.query('USE PSW_loja_jogos');

        // Cria tabela de plataformas e adiciona valores iniciais se vazia
        await connection.query(`
            CREATE TABLE IF NOT EXISTS plataformas (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL
            )
        `);

        const [plataformasRows] = await connection.query(
            'SELECT COUNT(*) AS count FROM plataformas'
        );

        if (plataformasRows[0].count === 0) {
            await connection.query(`
                INSERT INTO plataformas (nome) VALUES
                ('PC'),
                ('PlayStation 5'),
                ('Nintendo Switch')
            `);
        }

        // Cria tabela de categorias e adiciona valores iniciais se vazia
        await connection.query(`
            CREATE TABLE IF NOT EXISTS categorias (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL
            )
        `);

        const [categoriasRows] = await connection.query(
            'SELECT COUNT(*) AS count FROM categorias'
        );

        if (categoriasRows[0].count === 0) {
            await connection.query(`
                INSERT INTO categorias (nome) VALUES
                ('Ação'),
                ('Aventura'),
                ('RPG'),
                ('Estratégia'),
                ('Corrida'),
                ('Desporto'),
                ('Simulação'),
                ('Terror'),
                ('Puzzle'),
                ('FPS')
            `);
        }

        // Cria tabela de clientes e adiciona alguns registros iniciais
        await connection.query(`
            CREATE TABLE IF NOT EXISTS clientes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE
            )
        `);

        const [clientesRows] = await connection.query(
            'SELECT COUNT(*) AS count FROM clientes'
        );

        if (clientesRows[0].count === 0) {
            await connection.query(`
                INSERT INTO clientes (nome, email) VALUES
                ('João Silva', 'joao@email.com'),
                ('Maria Santos', 'maria@email.com'),
                ('Pedro Costa', 'pedro@email.com')
            `);
        }

        // Cria tabela de jogos com chaves estrangeiras para categoria e plataforma
        await connection.query(`
            CREATE TABLE IF NOT EXISTS jogos (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL,
                preco DECIMAL(10,2) NOT NULL,
                data_lancamento DATE,
                id_categoria INT NOT NULL,
                id_plataforma INT NOT NULL,
                FOREIGN KEY (id_categoria)
                    REFERENCES categorias(id),
                FOREIGN KEY (id_plataforma)
                    REFERENCES plataformas(id)
            )
        `);

        const [jogosRows] = await connection.query(
            'SELECT COUNT(*) AS count FROM jogos'
        );

        if (jogosRows[0].count === 0) {
            await connection.query(`
                INSERT INTO jogos (
                    nome,
                    preco,
                    data_lancamento,
                    id_categoria,
                    id_plataforma
                ) VALUES
                ('The Legend of Zelda: Breath of the Wild', 59.99, '2017-03-03', 2, 3),
                ('God of War', 49.99, '2018-04-20', 1, 2),
                ('Forza Horizon 6', 39.99, '2018-10-02', 5, 1)
            `);
        }

        // Cria tabelas de compras e associação compras_jogos
        await connection.query(`
            CREATE TABLE IF NOT EXISTS compras (
                id INT AUTO_INCREMENT PRIMARY KEY,
                id_cliente INT NOT NULL,
                data_compra DATE NOT NULL,
                FOREIGN KEY (id_cliente)
                    REFERENCES clientes(id)
            )
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS compras_jogos (
                id_compra INT,
                id_jogo INT,
                PRIMARY KEY (id_compra, id_jogo),
                FOREIGN KEY (id_compra)
                    REFERENCES compras(id),
                FOREIGN KEY (id_jogo)
                    REFERENCES jogos(id)
            )
        `);

        const [comprasRows] = await connection.query(
            'SELECT COUNT(*) AS count FROM compras'
        );

        if (comprasRows[0].count === 0) {
            await connection.query(`
                INSERT INTO compras (
                    id_cliente,
                    data_compra
                ) VALUES
                (1, '2025-01-15'),
                (2, '2025-02-20'),
                (3, '2025-03-10')
            `);

            await connection.query(`
                INSERT INTO compras_jogos (
                    id_compra,
                    id_jogo
                ) VALUES
                (1, 1),
                (1, 2),
                (2, 3),
                (3, 1),
                (3, 3)
            `);
        }

        console.log('Base de dados configurada com sucesso!');
    } catch (error) {
        console.error('Erro ao configurar a base de dados:', error);
    } finally {
        if (connection) {
            await connection.end();
            console.log('Conexão ao MySQL encerrada.');
        }
    }
}

// Executa o script de configuração
setupDatabase();