const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "psw_loja_jogos",
    waitForConnections: true,
    connectionLimit: 10,//limite maximo para ligações simultâneas
    queueLimit: 0 // sem limite +ara a fila de pedidos
});

module.exports = pool;