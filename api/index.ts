import app from "../src/app";
import { initDB } from "../src/db/db";

initDB().catch(console.error);

export default app;
