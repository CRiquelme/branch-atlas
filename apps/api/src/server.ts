import { buildApp } from "./app.js";
import { readConfig } from "./config.js";
import { openDatabase } from "./db/database.js";

async function main() {
  const config = readConfig(process.env);
  const database = await openDatabase({ filePath: config.databasePath });
  const app = buildApp({ db: database.db, logger: true });

  app.addHook("onClose", async () => database.close());

  try {
    await app.listen({ host: config.host, port: config.port });
  } catch (error) {
    app.log.error({ err: error }, "Could not start BranchAtlas API");
    await app.close();
    process.exitCode = 1;
  }

  const shutdown = async () => {
    await app.close();
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

main().catch((error: unknown) => {
  process.stderr.write(
    "BranchAtlas API startup failed: " +
      (error instanceof Error ? error.message : "unknown error") +
      "\n",
  );
  process.exitCode = 1;
});
