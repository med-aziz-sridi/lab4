const express = require('express');
const YAML = require("yamljs");
const db = require('./database');
const session = require('express-session');
const Keycloak = require('keycloak-connect');
const swaggerUi = require("swagger-ui-express");

const app = express();

const memoryStore = new session.MemoryStore();
app.use(session({
secret: 'api-secret',
resave: false,
saveUninitialized: true,
store: memoryStore
}));
// Configuration de Keycloak
const keycloak = new Keycloak({ store: memoryStore }, './keycloak-config.json');
app.use(keycloak.middleware());
// Exemple : Protéger une route avec Keycloak
app.get('/secure', keycloak.protect(), (req, res) => {
res.json({ message: 'Authenticated Successfully!' });
});
app.use(express.json());

const PORT = 3000;



app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(YAML.load("./openapi.yaml")));
app.get('/', (req, res) => {
res.json("Person Registry, choose the right routing!")
})

// Récupérer toutes les users
app.get('/users', keycloak.protect(), (req, res) => {
db.all("SELECT * FROM users", [], (err, rows) => {
if (err) {
res.status(400).json({
"error": err.message
});
return;
}
res.json({
"message": "success",
"data": rows
});
});
});
app.get('/users/:id', keycloak.protect(), (req, res) => {
const id = req.params.id;
db.get("SELECT * FROM users WHERE id = ?", [id], (err, row) => {
if (err) {
res.status(400).json({
"error": err.message
});
return; }
res.json({
"message": "success",
"data": row });
});
});
app.post('/users', (req, res) => {
const { name, address } = req.body;
db.run(`INSERT INTO users (name, address) VALUES (?, ?)`, [name, address], function(err) {
if (err) {
res.status(400).json({ "error": err.message });
return;
}
res.json({
"message": "success",
"data": { id: this.lastID }
});
});
});

app.put('/users/:id', (req, res) => {
const id = req.params.id;
const name = req.body.name;
db.run(`UPDATE users SET name = ? WHERE id = ?`, [name, id], function(err) {
if (err) {
res.status(400).json({
"error": err.message
});
return; }
res.json({
"message": "success"
});
});
});
app.delete('/users/:id', keycloak.protect(), (req, res) => {
const id = req.params.id;
db.run(`DELETE FROM users WHERE id = ?`, id, function(err) {
if (err) {
res.status(400).json({
"error": err.message
});
return;
}
res.json({
"message": "success" });
});
});

app.listen(PORT, () => {console.log(`Server running on port ${PORT}`); });

