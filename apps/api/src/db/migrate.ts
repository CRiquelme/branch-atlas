import { readConfig } from "../config.js";
import { openDatabase } from "./database.js";

const config = readConfig(process.env);
const database = await openDatabase({ filePath: config.databasePath });
database.close();
process.stdout.write("BranchAtlas database migrations are current.\n");
