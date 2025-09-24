
const sqlite3 = require('sqlite3').verbose();
const path = require('path');


const DB_PATH = path.resolve(__dirname, 'mydatabase.sqlite');


const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
        process.exit(1);
    } else {
        console.log('Connected to the SQLite database.');
        initializeDbSchema();
    }
});

function initializeDbSchema() {
    db.serialize(() => {
      
        db.run(`
            CREATE TABLE IF NOT EXISTS drivers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                licenseType TEXT NOT NULL,
                availability BOOLEAN NOT NULL CHECK (availability IN (0, 1))
            );
        `, (err) => {
            if (err) {
                console.error('Error creating drivers table:', err.message);
            } else {
                console.log('Drivers table created or already exists.');
                // Check if drivers table is empty, then insert initial data
                db.get("SELECT COUNT(*) AS count FROM drivers", (err, row) => {
                    if (err) {
                        console.error('Error checking drivers count:', err.message);
                    } else if (row.count === 0) {
                        console.log('Inserting initial driver data...');
                     
                        db.run("INSERT INTO drivers (name, licenseType, availability) VALUES (?, ?, ?)", ["Mohamed", "first level", 1], (insertErr) => {
                            if (insertErr) console.error('Error inserting initial driver Mohamed:', insertErr.message);
                        });
                        db.run("INSERT INTO drivers (name, licenseType, availability) VALUES (?, ?, ?)", ["Amed", "second level", 1], (insertErr) => {
                            if (insertErr) console.error('Error inserting initial driver Amed:', insertErr.message);
                        });
                        db.run("INSERT INTO drivers (name, licenseType, availability) VALUES (?, ?, ?)", ["Ali", "second level", 1], (insertErr) => {
                            if (insertErr) console.error('Error inserting initial driver Ali:', insertErr.message);
                        });
                       
                        console.log('Initial driver data insertion complete.');
                    } else {
                        console.log('Drivers table already contains data. Skipping initial insertion.');
                    }
                });
            }
        });

        // --- Create Routes Table ---
        db.run(`
            CREATE TABLE IF NOT EXISTS routes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                startLocation TEXT NOT NULL,
                endLocation TEXT NOT NULL,
                distance REAL NOT NULL,
                estimatedTime INTEGER NOT NULL
            );
        `, (err) => {
            if (err) {
                console.error('Error creating routes table:', err.message);
            } else {
                console.log('Routes table created or already exists.');
               
                db.get("SELECT COUNT(*) AS count FROM routes", (err, row) => {
                    if (err) {
                        console.error('Error checking routes count:', err.message);
                    } else if (row.count === 0) {
                        console.log('Inserting initial route data...');
                       
                        db.run("INSERT INTO routes (startLocation, endLocation, distance, estimatedTime) VALUES (?, ?, ?, ?)", ["Misr ElGedida", "EL Zamalek", 30, 30], (insertErr) => {
                            if (insertErr) console.error('Error inserting initial route 1:', insertErr.message);
                        });
                        db.run("INSERT INTO routes (startLocation, endLocation, distance, estimatedTime) VALUES (?, ?, ?, ?)", ["Maadi", "6th of October", 40, 40], (insertErr) => {
                            if (insertErr) console.error('Error inserting initial route 2:', insertErr.message);
                        });
                        db.run("INSERT INTO routes (startLocation, endLocation, distance, estimatedTime) VALUES (?, ?, ?, ?)", ["Mokattam", "Abbseya", 50, 50], (insertErr) => {
                            if (insertErr) console.error('Error inserting initial route 3:', insertErr.message);
                        });
                       
                        console.log('Initial route data insertion complete.');
                    } else {
                        console.log('Routes table already contains data. Skipping initial insertion.');
                    }
                });
            }
        });

        
        db.run(`
            CREATE TABLE IF NOT EXISTS history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                driver_id INTEGER NOT NULL,
                route_id INTEGER NOT NULL,
                assignmentDate TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE,
                FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
            );
        `, (err) => {
            if (err) {
                console.error('Error creating history table:', err.message);
            } else {
                console.log('history table created or already exists.');
            }
        });


        
    });
}


module.exports = db;