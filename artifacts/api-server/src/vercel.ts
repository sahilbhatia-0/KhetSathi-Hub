if (process.env.VERCEL && !process.env.NODE_ENV) {
  process.env.NODE_ENV = "production";
}
import "./lib/env";
import app from "./app";

export default app;
