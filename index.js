
const sqlite3 = require('sqlite3').verbose(); // importation de la bibliothèque sqlite3
const express = require('express'); // importation de la bibliothèque express

const app = express(); // création de l'application express




app.use(express.static('public'));
app.use(express.json({ limit: '1mb' }));

const db = new sqlite3.Database('./weather.Appdb', (err) => {
    if (err) {
        console.log(err.message);
    }
    else {
        console.log('Connecter à la base de données weather.Appdb SQlite.');
    }
}); // création ou ouverture de la base de données SQLite

app.post('/api', (req, res) => {
    const data = req.body;
    console.log('Données reçues :', data);

    res.json({
        message: 'Données reçues avec succès',
        lat: data.lat,
        long: data.long
    });
});

db.serialize(function() {
    let sql = 'CREATE TABLE IF NOT EXISTS geoloc(id INTEGER PRIMARY KEY, latitude TEXT NOT NULL, longitude TEXT NOT NULL, timestamp REAL NOT NULL)';
    
    db.run(sql,(err) => {
        if (err) {
            console.log(err.message);
        }
        else {
            console.log('création de la table géoloc.');
        }
    });
});

function Inserer (lat , long, timestamp) {
    db.serialize(function() {

        const stmt = db.prepare('INSERT INTO geoloc (latitude, longitude, timestamp) VALUES (?, ?, ?)');
        stmt.run(lat, long, timestamp) ;
        stmt.finalize((err) => {
            if (err) {
                console.log(err.message);
            }
            else {
                console.log('Données insérées avec succès dans la table géoloc.');
            }
        });
    });
}

    function Afficher() {
        db.serialize(function() {
            db.each('SELECT id, latitude, longitude, timestamp FROM geoloc', (err, row) => {
                console.log(row.id +":" + row.latitude +" " + row.longitude + ", " + row.timestamp);
            });
    });
}           

async function databaseInsert(data) {
    let resultInsert = await Inserer(data.lat, data.long, data.timestamp);
    let resultAfficher = await Afficher();
};

//POST method
app.post('/api', (request, response) => {
    console.log('I got a request');
    console.log(request.body);
    const data = request.body;

    databaseInsert(data);

    response.json({
        message: 'Données reçues avec succès',
        lat: data.lat,
        long: data.long
    });
});

app.listen(3000, () => console.log('listening at 3000')); // demarre le serveur























//const dataArray = []; // le tableau pour stocker les informations  

//Methode post

//app.post('/api', (request, response) => {
      //  console.log('I got a request');
    //console.log(request.body);
    //const data = request.body;
    //saveToDatabase(data); //sauvegarde dans le fichier database.txt
   // const alldata = getDatabase(); //recupere toutes les données du fichier database.txt
   // response.json(alldata); //renvoie toutes les données au client
    //console.log(alldata); 

//});

//function saveToDatabase(data) {
   // const dataString = JSON.stringify(data);
    //fs.appendFileSync("database.txt", dataString + "\n");
//}

//function getDatabase() {
    //const rawData = fs.readFileSync("database.txt").toString().trim();
  //  const lines = rawData.split("\n");
  // const alldata = [];
   // for (const line of lines) {
    //    const data = JSON.parse(line);
       // alldata.push(data);
   // }
   // return alldata;
//}

//function clearDatabase() {
   // fs.writeFileSync("database.txt", "");
//}






