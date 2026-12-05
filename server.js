const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory store for weather station readings
const readings = [
  {
    id: 1,
    station: "Pune Central",
    temperature: 27.4,
    humidity: 58,
    condition: "Clear",
    timestamp: new Date().toISOString()
  }
];

// 1. Built-in Middleware (Form processing & JSON parsing)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 2. Static File Serving Middleware
app.use(express.static(path.join(__dirname, "public")));

// 3. Custom Request Logger Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// 4. Express Routing: GET all weather readings
app.get("/api/readings", (req, res) => {
  res.status(200).json({ total: readings.length, readings });
});

// 5. Express Routing + Server-Side Validation: POST new reading
app.post("/api/readings", (req, res, next) => {
  try {
    const { station, temperature, humidity, condition } = req.body;
    const tempNum = parseFloat(temperature);
    const humNum = parseFloat(humidity);

    // Server-side validation checks
    if (!station || station.trim().length < 3) {
      const err = new Error("Station name must be at least 3 characters long.");
      err.status = 400;
      throw err;
    }
    if (isNaN(tempNum) || tempNum < -50 || tempNum > 60) {
      const err = new Error("Temperature must be a valid number between -50°C and 60°C.");
      err.status = 400;
      throw err;
    }
    if (isNaN(humNum) || humNum < 0 || humNum > 100) {
      const err = new Error("Humidity must be between 0% and 100%.");
      err.status = 400;
      throw err;
    }

    const newReading = {
      id: readings.length + 1,
      station: station.trim(),
      temperature: tempNum,
      humidity: humNum,
      condition: condition || "Clear",
      timestamp: new Date().toISOString()
    };

    readings.push(newReading);

    res.status(201).send(`
      <h2>Reading Recorded Successfully!</h2>
      <p><strong>Station:</strong> ${newReading.station}</p>
      <p><strong>Temperature:</strong> ${newReading.temperature} °C</p>
      <p><strong>Humidity:</strong> ${newReading.humidity}%</p>
      <p><strong>Condition:</strong> ${newReading.condition}</p>
      <a href="/">Go Back</a> | <a href="/api/readings">View All JSON</a>
    `);
  } catch (err) {
    next(err); // Pass validation errors to centralized error handler
  }
});

// 6. 404 Route Not Found Middleware
app.use((req, res, next) => {
  const err = new Error(`Route ${req.originalUrl} not found`);
  err.status = 404;
  next(err);
});

// 7. Centralized Error-Handling Middleware
app.use((err, req, res, next) => {
  const statusCode = err.status || 500;
  res.status(statusCode).send(`
    <h3 style="color:red;">Error ${statusCode}: ${err.message}</h3>
    <a href="/">Return to Weather Station Form</a>
  `);
});

app.listen(PORT, () => {
  console.log(`Weather Station server running on http://localhost:${PORT}`);
});