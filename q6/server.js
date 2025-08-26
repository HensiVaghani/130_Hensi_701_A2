import express from "express";
import fetch from "node-fetch";

const app = express();
const PORT = 3000;

app.use(express.static("public"));

// Weather proxy via backend
app.get("/api/weather/:city", async (req, res) => {
  const city = req.params.city;
  const apiKey = "b6907d289e10d714a6e88b30761fae22"; // demo key (works from backend)
  const url = `https://samples.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Weather fetch failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
