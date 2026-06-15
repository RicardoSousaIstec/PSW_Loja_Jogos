// Conexão com MySQL usando pool de conexões (promises)
const mysql = require("mysql2/promise");

// Configuração do pool de conexões para reutilizar ligações
const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "psw_loja_jogos",
    waitForConnections: true,
    connectionLimit: 10, // limite máximo de conexões simultâneas
    queueLimit: 0 // sem limite para a fila de pedidos
});

// Exporta o pool para ser usado nas queries do servidor
module.exports = pool;