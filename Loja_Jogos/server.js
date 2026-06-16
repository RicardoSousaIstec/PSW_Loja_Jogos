const express = require("express");
const pool = require("./db");
const path = require("path");

const app = express();
const PORT = 3000;


app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});


app.use(express.static(path.join(__dirname)));

app.use(express.json());

// Rota raiz: mensagem de boas-vindas
app.get("/", (req, res) => {
    res.json({
        mensagem: "Bem-vindo à API da Loja de Jogos!"
    });
});


// --- Rotas de jogos ---
// Lista todos os jogos com a plataforma associada
app.get("/api/jogos", async (req, res) => {
    try {
        const [jogos] = await pool.query(`
            SELECT
                j.*,
                p.nome AS plataforma
            FROM jogos j
            LEFT JOIN plataformas p ON j.id_plataforma = p.id
        `);

        res.json(jogos);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter jogos"
        });
    }
});

// Recupera um jogo pelo ID (inclui a plataforma)
app.get("/api/jogos/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({
                erro: "ID inválido"
            });
        }

        const [jogos] = await pool.query(`
            SELECT
                j.*,
                p.nome AS plataforma
            FROM jogos j
            LEFT JOIN plataformas p ON j.id_plataforma = p.id
            WHERE j.id = ?
        `, [id]);

        if (jogos.length === 0) {
            return res.status(404).json({
                erro: "Jogo não encontrado"
            });
        }

        res.json(jogos[0]);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter jogo"
        });
    }
});

// Lista categorias associadas a um jogo
app.get("/api/jogos/:id/categorias", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const [categorias] = await pool.query(`
            SELECT c.*
            FROM categorias c
            INNER JOIN jogos_categorias jc
                ON c.id = jc.id_categoria
            WHERE jc.id_jogo = ?
        `, [id]);

        res.json(categorias);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter categorias do jogo"
        });
    }
});

// Cria um novo jogo
app.post("/api/jogos", async (req, res) => {
    try {
        const {
            nome,
            preco,
            data_lancamento,
            id_plataforma
        } = req.body;

        if (
            !nome ||
            isNaN(Number(preco)) ||
            Number(preco) <= 0 ||
            !id_plataforma
        ) {
            return res.status(400).json({
                erro: "Dados inválidos"
            });
        }

        const [resultado] = await pool.query(`
            INSERT INTO jogos (
                nome,
                preco,
                data_lancamento,
                id_plataforma
            )
            VALUES (?, ?, ?, ?)
        `, [
            nome,
            Number(preco),
            data_lancamento,
            id_plataforma
        ]);

        res.status(201).json({
            id: resultado.insertId,
            nome,
            preco,
            data_lancamento,
            id_plataforma
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao criar jogo"
        });
    }
});

// Atualiza um jogo que já existe na bd
app.put("/api/jogos/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const {
            nome,
            preco,
            data_lancamento,
            id_plataforma
        } = req.body;

        const [resultado] = await pool.query(`
            UPDATE jogos
            SET
                nome = ?,
                preco = ?,
                data_lancamento = ?,
                id_plataforma = ?
            WHERE id = ?
        `, [
            nome,
            preco,
            data_lancamento,
            id_plataforma,
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Jogo não encontrado"
            });
        }

        res.json({
            mensagem: "Jogo atualizado com sucesso"
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao atualizar jogo"
        });
    }
});

// Remove um jogo pelo o ID
app.delete("/api/jogos/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const [resultado] = await pool.query(
            "DELETE FROM jogos WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Jogo não encontrado"
            });
        }

        res.json({
            mensagem: "Jogo removido com sucesso"
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao remover jogo"
        });
    }
});


// --- Rotas de clientes ---
// Lista todos os clientes
app.get("/api/clientes", async (req, res) => {
    try {
        const [clientes] = await pool.query(
            "SELECT * FROM clientes"
        );

        res.json(clientes);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter clientes"
        });
    }
});

// Recupera um cliente pelo o ID
app.get("/api/clientes/:id", async (req, res) => {
    try {
        const [clientes] = await pool.query(
            "SELECT * FROM clientes WHERE id = ?",
            [req.params.id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                erro: "Cliente não encontrado"
            });
        }

        res.json(clientes[0]);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter cliente"
        });
    }
});

// Cria um novo cliente
app.post("/api/clientes", async (req, res) => {
    try {
        const { nome, email } = req.body;

        const [resultado] = await pool.query(
            "INSERT INTO clientes (nome, email) VALUES (?, ?)",
            [nome, email]
        );

        res.status(201).json({
            id: resultado.insertId,
            nome,
            email
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao criar cliente"
        });
    }
});

// Atualiza dados de um cliente
app.put("/api/clientes/:id", async (req, res) => {
    try {
        const { nome, email } = req.body;

        const [resultado] = await pool.query(
            "UPDATE clientes SET nome = ?, email = ? WHERE id = ?",
            [nome, email, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Cliente não encontrado"
            });
        }

        res.json({
            mensagem: "Cliente atualizado com sucesso"
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao atualizar cliente"
        });
    }
});

// Remove um cliente pelo o ID
app.delete("/api/clientes/:id", async (req, res) => {
    try {
        const [resultado] = await pool.query(
            "DELETE FROM clientes WHERE id = ?",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Cliente não encontrado"
            });
        }

        res.json({
            mensagem: "Cliente removido com sucesso"
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao remover cliente"
        });
    }
});

// --- Rotas de categorias ---
// Lista todas as categorias
app.get("/api/categorias", async (req, res) => {
    try {
        const [categorias] = await pool.query(
            "SELECT * FROM categorias"
        );

        res.json(categorias);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter categorias"
        });
    }
});

// Recupera uma categoria pelo o ID
app.get("/api/categorias/:id", async (req, res) => {
    try {
        const [categorias] = await pool.query(
            "SELECT * FROM categorias WHERE id = ?",
            [req.params.id]
        );

        if (categorias.length === 0) {
            return res.status(404).json({
                erro: "Categoria não encontrada"
            });
        }

        res.json(categorias[0]);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter categoria"
        });
    }
});

//adicionar categorias
app.post("/api/categorias", async (req, res) => {
    try {
        const { nome } = req.body;

        const [resultado] = await pool.query(
            "INSERT INTO categorias (nome) VALUES (?)",
            [nome]
        );

        res.status(201).json({
            id: resultado.insertId,
            nome
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao criar categoria"
        });
    }
});

//atualizar categorias
app.put("/api/categorias/:id", async (req, res) => {
    try {
        const { nome } = req.body;

        const [resultado] = await pool.query(
            "UPDATE categorias SET nome = ? WHERE id = ?",
            [nome, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Categoria não encontrada"
            });
        }

        res.json({
            mensagem: "Categoria atualizada com sucesso"
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao atualizar categoria"
        });
    }
});


//apagar categorias
app.delete("/api/categorias/:id", async (req, res) => {
    try {
        const [resultado] = await pool.query(
            "DELETE FROM categorias WHERE id = ?",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Categoria não encontrada"
            });
        }

        res.json({
            mensagem: "Categoria removida com sucesso"
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao remover categoria"
        });
    }
});

// --- Rotas de plataformas ---
// Endpoints para consultar, criar, atualizar e remover plataformas
app.get("/api/plataformas", async (req, res) => {
    try {
        const [plataformas] = await pool.query(
            "SELECT * FROM plataformas"
        );

        res.json(plataformas);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter plataformas"
        });
    }
});

// Recupera uma plataforma pelo o ID
app.get("/api/plataformas/:id", async (req, res) => {
    try {
        const [plataformas] = await pool.query(
            "SELECT * FROM plataformas WHERE id = ?",
            [req.params.id]
        );

        if (plataformas.length === 0) {
            return res.status(404).json({
                erro: "Plataforma não encontrada"
            });
        }

        res.json(plataformas[0]);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter plataforma"
        });
    }
});

//Adicionar uma plataforma
app.post("/api/plataformas", async (req, res) => {
    try {
        const { nome } = req.body;

        const [resultado] = await pool.query(
            "INSERT INTO plataformas (nome) VALUES (?)",
            [nome]
        );

        res.status(201).json({
            id: resultado.insertId,
            nome
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao criar plataforma"
        });
    }
});


//atualizar plataformas
app.put("/api/plataformas/:id", async (req, res) => {
    try {
        const { nome } = req.body;

        const [resultado] = await pool.query(
            "UPDATE plataformas SET nome = ? WHERE id = ?",
            [nome, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Plataforma não encontrada"
            });
        }

        res.json({
            mensagem: "Plataforma atualizada com sucesso"
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao atualizar plataforma"
        });
    }
});


//apagar plataformas
app.delete("/api/plataformas/:id", async (req, res) => {
    try {
        const [resultado] = await pool.query(
            "DELETE FROM plataformas WHERE id = ?",
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Plataforma não encontrada"
            });
        }

        res.json({
            mensagem: "Plataforma removida com sucesso"
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao remover plataforma"
        });
    }
});


// --- Rotas de compras ---
// Lista todas as compras com o nome do cliente
app.get("/api/compras", async (req, res) => {
    try {
        const [compras] = await pool.query(`
            SELECT
                c.id,
                c.data_compra,
                cl.nome AS cliente
            FROM compras c
            INNER JOIN clientes cl
                ON c.id_cliente = cl.id
        `);

        res.json(compras);
    } catch {
        res.status(500).json({
            erro: "Erro ao obter compras"
        });
    }
});

//atualizar compras
app.put("/api/compras/:id", async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const { id_cliente, jogos, data_compra } = req.body;
        const idCompra = Number(req.params.id);

        await connection.beginTransaction();

        const [resultadoCompra] = await connection.query(`
            UPDATE compras
            SET
                id_cliente = ?,
                data_compra = ?
            WHERE id = ?
        `, [id_cliente, data_compra, idCompra]);

        if (resultadoCompra.affectedRows === 0) {
            await connection.rollback();

            return res.status(404).json({
                erro: "Compra não encontrada"
            });
        }

        await connection.query(`
            DELETE FROM compras_jogos
            WHERE id_compra = ?
        `, [idCompra]);

        for (const idJogo of jogos) {
            await connection.query(`
                INSERT INTO compras_jogos (
                    id_compra,
                    id_jogo
                )
                VALUES (?, ?)
            `, [idCompra, idJogo]);
        }

        await connection.commit();

        res.json({
            mensagem: "Compra atualizada com sucesso"
        });
    } catch {
        await connection.rollback();

        res.status(500).json({
            erro: "Erro ao atualizar compra"
        });
    } finally {
        connection.release();
    }
});


//apagar compras
app.delete("/api/compras/:id", async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const idCompra = Number(req.params.id);

        await connection.beginTransaction();

        await connection.query(`
            DELETE FROM compras_jogos
            WHERE id_compra = ?
        `, [idCompra]);

        const [resultado] = await connection.query(
            "DELETE FROM compras WHERE id = ?",
            [idCompra]
        );

        if (resultado.affectedRows === 0) {
            await connection.rollback();

            return res.status(404).json({
                erro: "Compra não encontrada"
            });
        }

        await connection.commit();

        res.json({
            mensagem: "Compra removida com sucesso"
        });
    } catch {
        await connection.rollback();

        res.status(500).json({
            erro: "Erro ao remover compra"
        });
    } finally {
        connection.release();
    }
});


//listar compras por id
app.get("/api/compras/:id", async (req, res) => {
    try {
        const [compras] = await pool.query(`
            SELECT
                c.id,
                c.data_compra,
                cl.nome AS cliente
            FROM compras c
            INNER JOIN clientes cl
                ON c.id_cliente = cl.id
            WHERE c.id = ?
        `, [req.params.id]);

        if (compras.length === 0) {
            return res.status(404).json({
                erro: "Compra não encontrada"
            });
        }

        const [jogos] = await pool.query(`
            SELECT j.*
            FROM jogos j
            INNER JOIN compras_jogos cj
                ON j.id = cj.id_jogo
            WHERE cj.id_compra = ?
        `, [req.params.id]);

        res.json({
            ...compras[0],
            jogos
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao obter compra"
        });
    }
});

// Cria uma nova compra e associa jogos a ela
app.post("/api/compras", async (req, res) => {
    try {
        const { id_cliente, jogos } = req.body;

        const [resultado] = await pool.query(`
            INSERT INTO compras (
                id_cliente,
                data_compra
            )
            VALUES (?, CURDATE())
        `, [id_cliente]);

        const idCompra = resultado.insertId;

        for (const idJogo of jogos) {
            await pool.query(`
                INSERT INTO compras_jogos (
                    id_compra,
                    id_jogo
                )
                VALUES (?, ?)
            `, [idCompra, idJogo]);
        }

        res.status(201).json({
            mensagem: "Compra criada com sucesso",
            id: idCompra
        });
    } catch {
        res.status(500).json({
            erro: "Erro ao criar compra"
        });
    }
});

// Tratamento padrão para rotas não encontradas
app.use((req, res) => {
    res.status(404).json({
        erro: "Rota não encontrada"
    });
});

// Inicia o servidor na porta especificada
app.listen(PORT, () => {
    console.log(`Servidor a correr em http://localhost:${PORT}`);
});