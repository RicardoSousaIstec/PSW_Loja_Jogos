const mysql = require('mysql2/promise');

async function setupDatabase() {
    let connection;
    try {
        // Conectar ao MySQL
        connection = await mysql.createConnection({
            host: 'localhost',
            user: "root",
            password: ""
        });


        console.log('Conexão ao MySQL estabelecida com sucesso!');

        await connection.query('CREATE DATABASE IF NOT EXISTS PSW_loja_jogos');
        console.log('Banco de dados "PSW_loja_jogos" criado ou já existe.');


        await connection.query('USE PSW_loja_jogos');
        console.log('Banco de dados "PSW_loja_jogos" selecionado.');


        // Cria a Tabela Plataformas se ainda não tiver
        await connection.query('CREATE TABLE IF NOT EXISTS plataformas (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(255) NOT NULL)');

        const [plataformasRows] = await connection.query('SELECT COUNT(*) AS count FROM plataformas');

        console.log(`Número de registros na tabela "plataformas": ${plataformasRows[0].count}`);


if (plataformasRows[0].count === 0) {
        await connection.query(`
            INSERT INTO plataformas (nome) VALUES
            ('PC'),
            ('PlayStation 5'),
            ('Nintendo Switch')
        `);
        };
        
        //Cria a Tabela Categorias se ainda não tiver
        await connection.query(`
            CREATE TABLE IF NOT EXISTS categorias (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL
            )
        `);
        console.log('Tabela "categorias" criada ou já existe.');









        

        //Cria a Tabela Jogos se ainda não tiver
        await connection.query(`
            CREATE TABLE IF NOT EXISTS jogos (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255) NOT NULL,
                preco DECIMAL(10, 2) NOT NULL,
                data_lancamento DATE,
                id_categoria INT,
                id_plataforma INT,
                FOREIGN KEY (id_categoria) REFERENCES categorias(id),
                FOREIGN KEY (id_plataforma) REFERENCES plataformas(id)
            )
        `);
        console.log('Tabela "jogos" criada ou já existe.');

        const [jogosRows] = await connection.query('SELECT COUNT(*) AS count FROM jogos');

        console.log(`Número de registros na tabela "jogos": ${jogosRows[0].count}`);

        if (jogosRows[0].count === 0) {
            await connection.query(`
                INSERT INTO jogos (nome, preco, data_lancamento, id_categoria, id_plataforma) VALUES
                ('The Legend of Zelda: Breath of the Wild', 59.99, '2017-03-03', 1, 1),
                ('God of War', 49.99, '2018-04-20', 1, 2),
                ('Forza Horizon 6', 39.99, '2018-10-02', 1, 1)
            `);
        }
    } catch (error) {
        console.error('Erro ao conectar ao MySQL:', error);
        return;
    } finally {
        if (connection) {
            await connection.end();
            console.log('Conexão ao MySQL encerrada.');
        }
    }
}
