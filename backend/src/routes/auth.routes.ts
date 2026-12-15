import { Router } from "express";
import { clearSessionToken, createSessionToken } from "../middleware/auth";
import { SEED_USERS } from "../seed";

const router = Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body ?? {};

  if (!username || !password) {
    res.status(400).json({ message: "Username dan password wajib diisi." });
    return;
  }

  const found = SEED_USERS.find(
    (u) =>
      u.username.toLowerCase() === String(username).trim().toLowerCase() &&
      u.password === String(password),
  );

  if (!found) {
    res.status(401).json({ message: "Username atau password salah." });
    return;
  }

  const token = createSessionToken(found);
  res.json({
    token,
    user: {
      id: found.id,
      username: found.username,
      name: found.name,
      role: found.role,
    },
  });
});

router.post("/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    clearSessionToken(authHeader.slice("Bearer ".length).trim());
  }
  res.json({ message: "Berhasil logout." });
});

export default router;
