
const { ipcMain, app } = require("electron");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.join(app.getAppPath(), "database.db");
const db = new sqlite3.Database(dbPath);

// Initialize database schema from database.sql
const fs = require("fs");
const schema = fs.readFileSync(path.join(app.getAppPath(), "database.sql")).toString();

db.serialize(() => {
  db.exec(schema, (err) => {
    if (err) {
      console.error("Error initializing database:", err);
    }
  });
});

// IPC Handlers

// Auth
ipcMain.handle("auth:login", async (event, { username, password }) => {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT * FROM users WHERE username = ? AND password = ?",
      [username, password],
      (err, row) => {
        if (err) return reject(err);
        if (!row) return resolve({ error: "Invalid credentials" });
        resolve({ role: row.role });
      }
    );
  });
});

// Medicine Requests
ipcMain.handle("request:create", async (event, requestData) => {
  const { medicine_name, quantity, purpose, notes, requested_by } = requestData;
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO medicine_requests (medicine_name, quantity, purpose, notes, requested_by) VALUES (?, ?, ?, ?, ?)",
      [medicine_name, quantity, purpose, notes, requested_by],
      function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
});

ipcMain.handle("request:getByUser", async (event, userId) => {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT *, date_requested as createdAt FROM medicine_requests WHERE requested_by = ? ORDER BY date_requested DESC",
      [userId],
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      }
    );
  });
});

ipcMain.handle("request:getAllPending", async () => {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT r.*, u.username as requested_by_username FROM medicine_requests r JOIN users u ON r.requested_by = u.id WHERE r.status = 'pending' ORDER BY r.date_requested ASC",
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      }
    );
  });
});

ipcMain.handle("request:getAll", async () => {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT r.*, u.username as requested_by_username FROM medicine_requests r JOIN users u ON r.requested_by = u.id ORDER BY r.date_requested DESC",
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows);
      }
    );
  });
});

const updateRequestStatus = (id, status, dateField) => {
  return new Promise((resolve, reject) => {
    const query = `UPDATE medicine_requests SET status = ?, ${dateField} = CURRENT_TIMESTAMP WHERE id = ?`;
    db.run(query, [status, id], function (err) {
      if (err) return reject(err);
      resolve({ changes: this.changes });
    });
  });
};

ipcMain.handle("request:approve", async (event, id) => {
  return updateRequestStatus(id, "approved", "date_approved");
});

ipcMain.handle("request:reject", async (event, id) => {
  return updateRequestStatus(id, "rejected", "date_approved"); // Also uses date_approved for rejection timestamp
});

ipcMain.handle("request:release", async (event, id) => {
  // In a real app, this would be a transaction
  return new Promise(async (resolve, reject) => {
    try {
      const request = await new Promise((res, rej) => {
        db.get("SELECT * FROM medicine_requests WHERE id = ?", [id], (err, row) => {
          if (err) rej(err);
          res(row);
        });
      });

      if (!request) {
        return reject("Request not found");
      }

      const inventory = await new Promise((res, rej) => {
        db.get(
          "SELECT * FROM inventory WHERE medicine_name = ?",
          [request.medicine_name],
          (err, row) => {
            if (err) rej(err);
            res(row);
          }
        );
      });

      if (!inventory || inventory.quantity_on_hand < request.quantity) {
        return reject("Not enough stock");
      }

      await new Promise((res, rej) => {
        db.run(
          "UPDATE inventory SET quantity_on_hand = quantity_on_hand - ?, last_updated = CURRENT_TIMESTAMP WHERE medicine_name = ?",
          [request.quantity, request.medicine_name],
          (err) => {
            if (err) rej(err);
            res();
          }
        );
      });

      await updateRequestStatus(id, "Released", "date_released");

      resolve({ success: true });
    } catch (err) {
      reject(err);
    }
  });
});

// Inventory
ipcMain.handle("inventory:list", async () => {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM inventory ORDER BY medicine_name", (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
});

ipcMain.handle("inventory:add", async (event, { medicine_name, quantity }) => {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO inventory (medicine_name, quantity_on_hand, last_updated) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(medicine_name) DO UPDATE SET quantity_on_hand = quantity_on_hand + excluded.quantity_on_hand, last_updated = CURRENT_TIMESTAMP",
      [medicine_name, quantity],
      function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
});

ipcMain.handle("inventory:update", async (event, { id, quantity }) => {
  return new Promise((resolve, reject) => {
    db.run(
      "UPDATE inventory SET quantity_on_hand = ?, last_updated = CURRENT_TIMESTAMP WHERE id = ?",
      [quantity, id],
      function (err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      }
    );
  });
});
