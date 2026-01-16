const sqlite3 = require('sqlite3').verbose();
const express = require('express');

const app = express();

app.use(express.static('public'));
app.use(express.json({ limit: '1mb' }));

// Connexion SQLite
const db = new sqlite3.Database('./weatherApp.db', (err) => {
    if (err) {
        console.error('❌ Erreur SQLite :', err.message);
    } else {
        console.log('✅ Connecté à weatherApp.db');
    }
});

// Création table
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS geoloc (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            mood TEXT,
            timestamp INTEGER NOT NULL
        )
    `, (err) => {
        if (err) {
            console.error(err.message);
        } else {
            console.log('✅ Table geoloc prête');
        }
    });
});

// INSERT sécurisé
function inserer(lat, long, mood, timestamp) {
    db.run(
        'INSERT INTO geoloc (latitude, longitude, mood, timestamp) VALUES (?, ?, ?, ?)',
        [lat, long, mood, timestamp],
        function (err) {
            if (err) {
                console.error('❌ Erreur insertion :', err.message);
            } else {
                console.log('✅ Donnée insérée, ID =', this.lastID);
            }
        }
    );
}

// API POST - Ajouter une géolocalisation
app.post('/api', (req, res) => {
    const { lat, long, mood } = req.body;

    console.log('📨 Requête reçue:', { lat, long, mood });

    // Validation
    if (typeof lat !== 'number' || typeof long !== 'number') {
        console.error('❌ Validation échouée: coordonnées invalides');
        return res.status(400).json({
            error: 'Coordonnées invalides'
        });
    }

    const timestamp = Date.now();
    inserer(lat, long, mood, timestamp);

    res.json({
        status: 'ok',
        message: 'Données enregistrées avec succès',
        latitude: lat,
        longitude: long,
        mood,
        timestamp
    });
});

// API GET - Récupérer tous les enregistrements
app.get('/api/all', (req, res) => {
    db.all('SELECT id, latitude, longitude, mood, timestamp FROM geoloc ORDER BY timestamp DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({
                error: 'Erreur lors de la récupération des données'
            });
        }

        res.json({
            status: 'ok',
            data: rows || []
        });
    });
});

// Lancement serveur
app.listen(3000, () => {
    console.log('🚀 Serveur actif sur http://localhost:3000');
});
