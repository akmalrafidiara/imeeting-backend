import mysql from "mysql2/promise";

const dbConfig = {
  host: "localhost",
  user: "root",
  password: "",
  database: "2025_ftl_imeeting",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

const pool = mysql.createPool(dbConfig);

pool
  .getConnection()
  .then((connection) => {
    console.log("Good Connetion");
    connection.release();
  })
  .catch((error) => {
    console.error("Error Db:", error.message);
  });

export default pool;
