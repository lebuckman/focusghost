import { app } from "electron";
import { config } from "dotenv";

// Import this first in main.ts, because other modules read process.env as they
// load. A packaged app never reads .env, so it can't pick up keys or dev
// settings from the folder it was started in.
if (!app.isPackaged) config();
