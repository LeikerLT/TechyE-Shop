#!/usr/bin/env node

// npm run migrate:sqlite-to-mariadb -- to migrate data from SQLite to MariaDB
const path = require("path");
const dotenv = require("dotenv");
const sqlite3 = require("sqlite3");
const mysql = require("mysql2/promise");
const { promisify } = require("util");

dotenv.config({ path: path.join(__dirname, "..", ".env.local") });

const SQLITE_FILE =
  process.env.SQLITE_FILE || path.join(__dirname, "..", "db.sqlite3");
const MYSQL_CONFIG = {
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "cripstore",
  waitForConnections: true,
  connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
  queueLimit: 0,
};
const CLEAR_TARGET = process.env.CLEAR_TARGET === "true";

function openSqlite(filePath) {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(filePath, sqlite3.OPEN_READONLY, (err) => {
      if (err) return reject(err);
      resolve(db);
    });
  });
}

function sqliteAll(db, sql, params = []) {
  const all = promisify(db.all.bind(db));
  return all(sql, params);
}

function sqliteClose(db) {
  const close = promisify(db.close.bind(db));
  return close();
}

async function migrate() {
  console.log("SQLite file:", SQLITE_FILE);
  console.log(
    "MySQL target:",
    `${MYSQL_CONFIG.user}@${MYSQL_CONFIG.host}:${MYSQL_CONFIG.port}/${MYSQL_CONFIG.database}`,
  );

  const sqliteDb = await openSqlite(SQLITE_FILE);
  const pool = await mysql.createPool(MYSQL_CONFIG);
  const conn = await pool.getConnection();

  const tables = [
    "ProductCategories",
    "Users",
    "Products",
    "Orders",
    "OrderItems",
  ];

  try {
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");

    if (CLEAR_TARGET) {
      console.log("Clearing target tables before migration...");
      await conn.query("TRUNCATE TABLE `OrderItems`");
      await conn.query("TRUNCATE TABLE `Orders`");
      await conn.query("TRUNCATE TABLE `Products`");
      await conn.query("TRUNCATE TABLE `Users`");
      await conn.query("TRUNCATE TABLE `ProductCategories`");
    } else {
      const counts = await Promise.all(
        tables.map((table) =>
          conn.query(`SELECT COUNT(*) AS count FROM \`${table}\``),
        ),
      );
      const nonEmpty = counts.some(([rows]) => rows[0].count > 0);
      if (nonEmpty) {
        throw new Error(
          "Target tables are not empty. Set CLEAR_TARGET=true to truncate them before migrating.",
        );
      }
    }

    await conn.beginTransaction();

    const categories = await sqliteAll(
      sqliteDb,
      "SELECT Id, Name FROM ProductCategories ORDER BY Id ASC",
    );
    for (const row of categories) {
      await conn.execute(
        "INSERT INTO `ProductCategories` (`Id`, `Name`) VALUES (?, ?)",
        [row.Id, row.Name],
      );
    }

    const users = await sqliteAll(
      sqliteDb,
      "SELECT Id, Name, Email, Password, CreationDate, UserRole FROM Users ORDER BY Id ASC",
    );
    for (const row of users) {
      await conn.execute(
        "INSERT INTO `Users` (`Id`, `Name`, `Email`, `Password`, `CreationDate`, `UserRole`) VALUES (?, ?, ?, ?, ?, ?)",
        [
          row.Id,
          row.Name,
          row.Email,
          row.Password,
          row.CreationDate,
          row.UserRole,
        ],
      );
    }

    const products = await sqliteAll(
      sqliteDb,
      "SELECT Id, Name, Description, Price, ImageUrl, CategoryId FROM Products ORDER BY Id ASC",
    );
    for (const row of products) {
      await conn.execute(
        "INSERT INTO `Products` (`Id`, `Name`, `Description`, `Price`, `ImageUrl`, `CategoryId`) VALUES (?, ?, ?, ?, ?, ?)",
        [
          row.Id,
          row.Name,
          row.Description,
          row.Price,
          row.ImageUrl,
          row.CategoryId,
        ],
      );
    }

    const orders = await sqliteAll(
      sqliteDb,
      "SELECT Id, UserId, OrderStatus, StripeSessionId, TotalAmount, Timestamp FROM Orders ORDER BY Id ASC",
    );
    for (const row of orders) {
      await conn.execute(
        "INSERT INTO `Orders` (`Id`, `UserId`, `OrderStatus`, `StripeSessionId`, `TotalAmount`, `Timestamp`) VALUES (?, ?, ?, ?, ?, ?)",
        [
          row.Id,
          row.UserId,
          row.OrderStatus,
          row.StripeSessionId,
          row.TotalAmount,
          row.Timestamp,
        ],
      );
    }

    const orderItems = await sqliteAll(
      sqliteDb,
      "SELECT Id, OrderId, ProductId, Price, Quantity FROM OrderItems ORDER BY Id ASC",
    );
    for (const row of orderItems) {
      await conn.execute(
        "INSERT INTO `OrderItems` (`Id`, `OrderId`, `ProductId`, `Price`, `Quantity`) VALUES (?, ?, ?, ?, ?)",
        [row.Id, row.OrderId, row.ProductId, row.Price, row.Quantity],
      );
    }

    const sets = [
      ["ProductCategories", categories],
      ["Users", users],
      ["Products", products],
      ["Orders", orders],
      ["OrderItems", orderItems],
    ];
    for (const [table, rows] of sets) {
      if (rows.length > 0) {
        const maxId = Math.max(...rows.map((row) => row.Id));
        await conn.query(`ALTER TABLE \`${table}\` AUTO_INCREMENT = ?`, [
          maxId + 1,
        ]);
      }
    }

    await conn.commit();
    console.log("Migration completed successfully.");
  } catch (error) {
    await conn.rollback();
    console.error("Migration failed:", error.message || error);
    process.exitCode = 1;
  } finally {
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");
    conn.release();
    await pool.end();
    await sqliteClose(sqliteDb);
  }
}

migrate().catch((error) => {
  console.error("Unexpected error:", error);
  process.exit(1);
});
