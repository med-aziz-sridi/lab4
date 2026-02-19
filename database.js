const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./myDataBase.sqlite', sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE,
(err) => {
if (err) {
console.error(err.message);
} else {
console.log('Connected to the SQLite DB.');
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT
)`, (err) => {
  if (err) {
    console.error(err.message);
  } else {
    const users = [
      { name: 'Bob', address: 'Paris' },
      { name: 'Alice', address: 'London' },
      { name: 'Charlie', address: 'New York' }
    ];

    users.forEach((user) => {
      db.run(
        `INSERT INTO users (name, address) VALUES (?, ?)`,
        [user.name, user.address]
      );
    });
  }
});

}
});


module.exports = db;
