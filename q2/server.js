const express = require("express");
const session = require("express-session");
const FileStore = require("session-file-store")(session);
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    store: new FileStore({}),
    secret: "supersecretkey", 
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 15 }, 
  })
);


const users = [
  {
    id: 1,
    username: "admin",
    passwordHash: bcrypt.hashSync("password123", 10),
  },
];


function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/login");
  }
  next();
}


app.get("/", (req, res) => {
  res.send(`
    <h1>Welcome</h1>
    ${req.session.userId ? 
      `<p>You are logged in as ${req.session.username}</p><a href="/logout">Logout</a>` : 
      `<a href="/login">Login</a> | <a href="/register">Register</a>`}
  `);
});

app.get("/register", (req, res) => {
  res.send(`
    <h2>Register</h2>
    <form method="post" action="/register">
      <input name="username" placeholder="Username" required />
      <input name="password" type="password" placeholder="Password" required />
      <button type="submit">Register</button>
    </form>
  `);
});

app.post("/register", (req, res) => {
  const { username, password } = req.body;
  const existing = users.find((u) => u.username === username);
  if (existing) {
    return res.send("User already exists. <a href='/register'>Try again</a>");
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
      <input name="password" type="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
  `);
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find((u) => u.username === username);
  if (!user) {
    return res.send("Invalid username or password. <a href='/login'>Try again</a>");
  }
  if (!bcrypt.compareSync(password, user.passwordHash)) {
    return res.send("Invalid username or password. <a href='/login'>Try again</a>");
  }

  
  req.session.userId = user.id;
  req.session.username = user.username;
  res.redirect("/dashboard");
});

app.get("/dashboard", requireLogin, (req, res) => {
  res.send(`
    <h1>Dashboard</h1>
    <p>Welcome, ${req.session.username}!</p>
    <a href="/logout">Logout</a>
  `);
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
