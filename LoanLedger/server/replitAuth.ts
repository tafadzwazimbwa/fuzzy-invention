import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import bcrypt from "bcryptjs";

// Admin credentials - in production, store these securely
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD_HASH = bcrypt.hashSync("admin123", 10); // Change this password

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl,
    },
  });
}

// Simple authentication strategy
passport.use(new LocalStrategy(
  async (username: string, password: string, done) => {
    try {
      if (username === ADMIN_USERNAME && bcrypt.compareSync(password, ADMIN_PASSWORD_HASH)) {
        return done(null, { id: 1, username: ADMIN_USERNAME, role: 'admin' });
      }
      return done(null, false, { message: 'Invalid credentials' });
    } catch (error) {
      return done(error);
    }
  }
));

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  passport.serializeUser((user: any, cb) => cb(null, user.id));
  passport.deserializeUser((id: number, cb) => {
    if (id === 1) {
      cb(null, { id: 1, username: ADMIN_USERNAME, role: 'admin' });
    } else {
      cb(null, false);
    }
  });

  // Login page
  app.get("/api/login", (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>INSTO-LENDO Admin Login</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 0; background: #f3f4f6; }
            .container { min-height: 100vh; display: flex; align-items: center; justify-content: center; }
            .form { background: white; padding: 2rem; border-radius: 0.5rem; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); max-width: 400px; width: 100%; }
            .title { font-size: 1.5rem; font-weight: bold; text-align: center; margin-bottom: 1.5rem; color: #1f2937; }
            .field { margin-bottom: 1rem; }
            .label { display: block; margin-bottom: 0.5rem; font-weight: 500; color: #374151; }
            .input { width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.375rem; box-sizing: border-box; }
            .button { width: 100%; background: #3b82f6; color: white; padding: 0.75rem; border: none; border-radius: 0.375rem; font-weight: 500; cursor: pointer; }
            .button:hover { background: #2563eb; }
            .error { color: #dc2626; margin-top: 0.5rem; }
          </style>
        </head>
        <body>
          <div class="container">
            <form method="post" action="/api/login" class="form">
              <h2 class="title">INSTO-LENDO Admin</h2>
              <div class="field">
                <label class="label">Username</label>
                <input type="text" name="username" required class="input" />
              </div>
              <div class="field">
                <label class="label">Password</label>
                <input type="password" name="password" required class="input" />
              </div>
              <button type="submit" class="button">Login</button>
              ${req.query.error ? '<div class="error">Invalid credentials</div>' : ''}
            </form>
          </div>
        </body>
      </html>
    `);
  });

  // Login POST
  app.post("/api/login", passport.authenticate("local", {
    successRedirect: "/admin",
    failureRedirect: "/api/login?error=1"
  }));

  // Logout
  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect("/");
    });
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated() && req.user) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};