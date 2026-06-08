const mysql = require('mysql2/promise');

async function setupDatabase() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: ''
        });

        console.log('Conexão ao MySQL estabelecida com sucesso!');

        await connection.query(
            'CREATE DATABASE IF NOT EXISTS PSW_loja_jogos'
        );

        await connection.query('USE PSW_loja_jogos');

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

        await connection.query(`
            CREATE TABLE IF NOT EXISTS jogos (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL,
                preco DECIMAL(10,2) NOT NULL,
                data_lancamento DATE,
                id_plataforma INT,
                FOREIGN KEY (id_plataforma)
                    REFERENCES plataformas(id)
            )
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS jogos_categorias (
                id_jogo INT,
                id_categoria INT,
                PRIMARY KEY (id_jogo, id_categoria),
                FOREIGN KEY (id_jogo) REFERENCES jogos(id),
                FOREIGN KEY (id_categoria) REFERENCES categorias(id)
            )
        `);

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

        const [jogosRows] = await connection.query(
            'SELECT COUNT(*) AS count FROM jogos'
        );

        if (jogosRows[0].count === 0) {
            await connection.query(`
                INSERT INTO jogos (
                    nome,
                    preco,
                    data_lancamento,
                    id_plataforma
                ) VALUES
                ('The Legend of Zelda: Breath of the Wild', 59.99, '2017-03-03', 3),
                ('God of War', 49.99, '2018-04-20', 2),
                ('Forza Horizon 6', 39.99, '2018-10-02', 1)
            `);

            await connection.query(`
                INSERT INTO jogos_categorias (
                    id_jogo,
                    id_categoria
                ) VALUES
                (1, 2),
                (1, 3),
                (2, 1),
                (2, 2),
                (3, 5)
            `);
        }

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
    } catch (erro) {
        console.error('Erro ao conectar ao MySQL:', erro);
    } finally {
        if (connection) {
            await connection.end();
            console.log('Conexão ao MySQL encerrada.');
        }
    }
}

setupDatabase();