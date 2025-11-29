"use strict";
const require$$0 = require("electron");
const require$$1 = require("node:path");
var main = {};
const { ipcMain: ipcMain$1, app: app$1 } = require("electron");
const path$1 = require("path");
const sqlite3 = require("sqlite3").verbose();
const dbPath = path$1.join(app$1.getAppPath(), "database.db");
const db = new sqlite3.Database(dbPath);
const fs = require("fs");
const schema = fs.readFileSync(path$1.join(app$1.getAppPath(), "database.sql")).toString();
db.serialize(() => {
  db.exec(schema, (err) => {
    if (err) {
      console.error("Error initializing database:", err);
    }
  });
});
ipcMain$1.handle("auth:login", async (event, { username, password }) => {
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
ipcMain$1.handle("request:create", async (event, requestData) => {
  const { medicine_name, quantity, purpose, notes, requested_by } = requestData;
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO medicine_requests (medicine_name, quantity, purpose, notes, requested_by) VALUES (?, ?, ?, ?, ?)",
      [medicine_name, quantity, purpose, notes, requested_by],
      function(err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
});
ipcMain$1.handle("request:getByUser", async (event, userId) => {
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
ipcMain$1.handle("request:getAllPending", async () => {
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
ipcMain$1.handle("request:getAll", async () => {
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
    db.run(query, [status, id], function(err) {
      if (err) return reject(err);
      resolve({ changes: this.changes });
    });
  });
};
ipcMain$1.handle("request:approve", async (event, id) => {
  return updateRequestStatus(id, "approved", "date_approved");
});
ipcMain$1.handle("request:reject", async (event, id) => {
  return updateRequestStatus(id, "rejected", "date_approved");
});
ipcMain$1.handle("request:release", async (event, id) => {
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
ipcMain$1.handle("inventory:list", async () => {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM inventory ORDER BY medicine_name", (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
});
ipcMain$1.handle("inventory:add", async (event, { medicine_name, quantity }) => {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO inventory (medicine_name, quantity_on_hand, last_updated) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(medicine_name) DO UPDATE SET quantity_on_hand = quantity_on_hand + excluded.quantity_on_hand, last_updated = CURRENT_TIMESTAMP",
      [medicine_name, quantity],
      function(err) {
        if (err) return reject(err);
        resolve({ id: this.lastID });
      }
    );
  });
});
ipcMain$1.handle("inventory:update", async (event, { id, quantity }) => {
  return new Promise((resolve, reject) => {
    db.run(
      "UPDATE inventory SET quantity_on_hand = ?, last_updated = CURRENT_TIMESTAMP WHERE id = ?",
      [quantity, id],
      function(err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      }
    );
  });
});
const { app, BrowserWindow, ipcMain } = require$$0;
const path = require$$1;
process.env.DIST = path.join(__dirname, "../dist");
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, "../public");
let win;
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs")
    }
  });
  win.webContents.on("did-finish-load", () => {
    win == null ? void 0 : win.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(process.env.DIST, "index.html"));
  }
}
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
app.whenReady().then(createWindow);
module.exports = main;
