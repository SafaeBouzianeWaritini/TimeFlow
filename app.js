require('dotenv').config(); // Charge les variables du fichier .env pour la sécurité
const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const cors = require('cors'); // Sécurité : autorise le front-end à parler au back-end

const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cors()); // Evite les erreurs de blocage de sécurité 

// Connexion MySQL
// Pool de connexions permet au serveur de garder des connexions ouvertes 
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'time_management'
});

// --- ROUTES API ---

// 1. Récupérer toutes les tâches
app.get('/api/tasks', async (req, res) => {
    try {
        // await db.promise() pour laisser le code lisible 
        // et ne pas attendre de manière bloquante la réponse de la bdd
        const [rows] = await db.promise().query('SELECT * FROM tasks ORDER BY deadline ASC');
        res.json(rows); // Renvoie le tableau de taches 
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Ajouter une tâche
app.post('/api/tasks', async (req, res) => {
    const { title, category, priority, deadline } = req.body;
    const sql = 'INSERT INTO tasks (title, category, priority, deadline) VALUES (?, ?, ?, ?)';
    try {
        await db.promise().execute(sql, [title, category, priority, deadline]);
        res.status(201).json({ message: "Tâche créée" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Supprimer une tâche
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        await db.promise().execute('DELETE FROM tasks WHERE id = ?', [req.params.id]);
        res.json({ message: "Tâche supprimée" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Mettre à jour une tâche (UPDATE)
app.put('/api/tasks/:id', async (req, res) => {
    
    const { id } = req.params;
    const { status } = req.body;
    
    const sql = `UPDATE tasks SET status = ? WHERE id = ?`;
    
    try {
        await db.promise().execute(sql, [status, id]);
        res.json({ message: "Tâche mise à jour avec succès" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Démarrage
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Serveur en cours d'exécution sur http://localhost:${PORT}`);
});