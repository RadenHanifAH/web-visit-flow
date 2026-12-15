import cors from "cors";
import express from "express";
import { requireAuth } from "./middleware/auth";
import { createActivitiesRouter } from "./routes/activities.routes";
import authRouter from "./routes/auth.routes";
import { createEntitiesRouter } from "./routes/entities.routes";
import { SEED_ACTIVITIES, SEED_ENTITIES } from "./seed";
import { ActivityItem, EntityItem } from "./type";

export function createApp() {
  const app = express();

  let entities: EntityItem[] = [...SEED_ENTITIES];
  let activities: ActivityItem[] = [...SEED_ACTIVITIES];

  app.use(
    cors({
      origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
      credentials: true,
    }),
  );
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "visit-flow-backend" });
  });

  app.use("/api/auth", authRouter);

  // Semua endpoint data dilindungi autentikasi (tidak dapat dimanipulasi tanpa token valid)
  app.use(
    "/api/entities",
    requireAuth,
    createEntitiesRouter(
      () => entities,
      () => activities,
    ),
  );
  app.use(
    "/api/activities",
    requireAuth,
    createActivitiesRouter(
      () => activities,
      (next) => {
        activities = next;
      },
      () => entities,
    ),
  );

  // Handler error tak terduga
  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      console.error(err);
      res
        .status(500)
        .json({ message: "Terjadi kesalahan internal pada server." });
    },
  );

  return app;
}
