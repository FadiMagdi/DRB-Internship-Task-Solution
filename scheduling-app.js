const express = require("express");
const app = express();
const PORT = 3000;

//importing database connection
const db = require("./db");

app.use(express.json());

app.post("/api/drivers", (req, res) => {
  const { name, licenseType, availability } = req.body;

  // Basic validation
  if (!name || !licenseType || !availability) {
    console.log(name);
    console.log(licenseType);
    console.log(availability);
    return res
      .status(400)
      .json({ message: "driver information is not complete" });
  }

  // adding new driver to the database
  const sql = `INSERT INTO drivers (name,licenseType,availability) VALUES (?,?,?)`;
  const params = [name, licenseType, availability ? 1 : 0];

  db.run(sql, params, function (err) {
    // Use a regular function for 'this.lastID'
    if (err) {
      console.error("Error inserting new driver:", err.message);
      return res
        .status(500)
        .json({ message: "Failed to add driver", error: err.message });
    }

    res.status(201).json({ id: this.lastID, name, licenseType, availability });
  });
});

app.get("/api/drivers", (req, res) => {
  const sql = `SELECT * FROM drivers`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Error fetching drivers:", err.message);
      return res
        .status(500)
        .json({ message: "Failed to retrieve drivers", error: err.message });
    }
    // Convert availability from 0/1 to boolean for API response
    const drivers = rows.map((driver) => ({
      ...driver,
      availability: driver.availability === 1, // Convert 1 to true, 0 to false
    }));
    res.json(drivers);
    res.json(drivers);
  });
});

app.post("/api/routes", (req, res) => {
  const { startLocation, endLocation, distance, estimatedTime } = req.body;

  if (
    !startLocation ||
    !endLocation ||
    typeof distance !== "number" ||
    typeof estimatedTime !== "number"
  ) {
    res.status(500).json({ message: "route data is not complete" });
  }

  const sql =
    "INSERT INTO routes (startLocation, endLocation, distance, estimatedTime) VALUES (?, ?, ?, ?)";
  const params = [startLocation, endLocation, distance, estimatedTime];

  db.run(sql, params, function (err) {
    if (err) {
      res
        .status(500)
        .json({ message: "error insertin new route ", error: err.message });
    }

    res
      .status(201)
      .json({
        id: this.lastID,
        startLocation,
        endLocation,
        distance,
        estimatedTime,
      });
  });
});

app.get("/api/routes", (req, res) => {
  //res.json(routes);
  const sql = `SELECT * FROM routes`;

  db.all(sql, [], (err, rows) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "could not retrieve routes", error: err.message });
    }

    res.json(rows);
  });
});

// Helper to promisify db.all
function dbAllAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Helper to promisify db.run
function dbRunAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

app.get("/api/schedule", async (req, res) => {
  try {
    const driverRows = await dbAllAsync("SELECT * FROM drivers");
    const routeRows = await dbAllAsync("SELECT * FROM routes");

    const allDrivers = driverRows.map((d) => ({
      ...d,
      availability: d.availability === 1,
    }));
    const allRoutes = routeRows;

    let availableDrivers = allDrivers.filter((driver) => driver.availability);
    const assignments = [];

    if (availableDrivers.length === 0) {
      return res.json({ message: "No drivers are available at the moment" });
    }

    for (let ride of allRoutes) {
      let availableDriverIndex = availableDrivers.findIndex(
        (driver) => driver.availability
      );

      if (availableDriverIndex === -1) {
        assignments.push(
          `route ${ride.id} is unassigned due to the lack of available drivers`
        );
        continue;
      }

      let availableDriver = availableDrivers[availableDriverIndex];
      assignments.push(
        `Driver ${availableDriver.id} has been assigned to route ${ride.id} from ${ride.startLocation} to ${ride.endLocation}`
      );

      const sql = "INSERT INTO history (driver_id, route_id) VALUES (?,?)";
      const params = [availableDriver.id, ride.id];
      await dbRunAsync(sql, params);

      availableDrivers.splice(availableDriverIndex, 1);
      availableDriver.availability = false;

      const availsql = `UPDATE drivers SET availability = ? WHERE id = ?`;
      const availparams = [0, availableDriver.id];
      await dbRunAsync(availsql, availparams);
    }

    res.status(200).json(assignments);
  } catch (err) {
    console.error("Overall Error in schedule endpoint:", err.message);
    res
      .status(500)
      .json({
        message: "Internal server error during scheduling process",
        error: err.message,
      });
  }
});

//freeing the driver after the ride ends
app.put("/api/drivers/:id", async (req, res) => {
  const driverID = Number(req.params.id);

  const availsql = `UPDATE drivers SET availability = ? WHERE id = ?`;
  const availparams = [1, driverID];

  try {
    await dbRunAsync(availsql, availparams);
  } catch (err) {
    console.error(
      `Error updating driver ${driverID} availability:`,
      err.message
    );
    return res
      .status(500)
      .json({
        message: "Failed to update driver availability', error: err.message",
      });
  }

  res.status(200).json({ message: `Driver ${driverID} is now available` });
});

app.get("/api/history", async (req, res) => {
  const sql = `SELECT * FROM history `;

  let driverHistory = await dbAllAsync(sql);

  res.json(driverHistory);
});

app.get("/api/drivers/:id/history", async (req, res) => {
  const driverID = Number(req.params.id);

  const sql = `SELECT * FROM history  WHERE driver_id = ? `;
  try {
    let driverHistory = await dbAllAsync(sql, [driverID]);
    res.json(driverHistory);
  } catch (err) {
    res
      .status(500)
      .json({ message: "could not retrieve history of the driver" });
  }
});

app.listen(3000);
