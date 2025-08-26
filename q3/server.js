import express from "express";
import session from "express-session";
import { RedisStore } from "connect-redis";  // Fixed: Use named destructured import
import Redis from "ioredis";
import bodyParser from "body-parser";
import bcrypt from "bcrypt";

const app = express();
const PORT = 3000;

// Redis client
const redisClient = new Redis({
  host: "127.0.0.1",
  port: 6379,
});

// Redis store instance
const redisStore = new RedisStore({
  client: redisClient,
  prefix: "sess:", // optional key prefix in Redis
});

// Session middleware
app.use(
  session({
    store: redisStore,
    secret: "supersecretkey",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 15 },
  })
);

app.use(bodyParser.urlencoded({ extended: true }));

// Mock user DB
const users = [
  { id: 1, username: "admin", passwordHash: bcrypt.hashSync("password123", 10) },
];

function requireLogin(req, res, next) {
  if (!req.session.userId) return res.redirect("/login");
  next();
}

app.get("/", (req, res) => {
  res.send(`
    <h1>Home</h1>
    ${req.session.userId
      ? `<p>Logged in as ${req.session.username}</p><a href="/logout">Logout</a>`
      : `<a href="/login">Login</a> | <a href="/register">Register</a>`}
  `);
});

app.get("/register", (req, res) => {
  res.send(`
    <h2>Register</h2>
    <form method="post" action="/register">
      <input name="username" placeholder="Username" required />
      <input type="password" name="password" placeholder="Password" required />
      <button type="submit">Register</button>
    </form>
  `);
});

app.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (users.find((u) => u.username === username)) {
    return res.send("User exists. <a href='/register'>Try again</a>");
  }
  const hash = bcrypt.hashSync(password, 10);
  users.push({ id: users.length + 1, username, passwordHash: hash });
  res.redirect("/login");
});

app.get("/login", (req, res) => {
  res.send(`
    <h2>Login</h2>
    <form method="post" action="/login">
      <input name="username" placeholder="Username" required />
      <input type="password" name="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
  `);
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find((u) => u.username === username);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.send("Invalid credentials. <a href='/login'>Try again</a>");
  }
  req.session.userId = user.id;
  req.session.username = user.username;
  res.redirect("/dashboard");
});

app.get("/dashboard", requireLogin, (req, res) => {
  res.send(`
    <h1>Dashboard</h1>
    <p>Hello, ${req.session.username}</p>
    <a href="/logout">Logout</a>
  `);
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));