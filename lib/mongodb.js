import { MongoClient } from "mongodb";

export class DatabaseConfigError extends Error {
  constructor(message = "MongoDB is not configured.") {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

const DEFAULT_DB_NAME = "taskflow";
const globalForMongo = globalThis;

async function connect(uri) {
  const client = new MongoClient(uri, {
    appName: "TaskFlow",
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    socketTimeoutMS: 20000,
    maxIdleTimeMS: 60000,
  });

  try {
    await client.connect();
    const configuredName = process.env.MONGODB_DB?.trim();
    const db = client.db(configuredName || DEFAULT_DB_NAME);

    await db.command({ ping: 1 });

    const tasks = db.collection("tasks");
    await Promise.all([
      tasks.createIndex({ createdAt: -1 }),
      tasks.createIndex({ completed: 1, priority: 1 }),
    ]);

    return { client, db, tasks };
  } catch (error) {
    await client.close().catch(() => {});
    throw error;
  }
}

/**
 * Returns a cached tasks collection backed by a single shared MongoClient.
 * The connection is created lazily so the app can render its setup state
 * even when MONGODB_URI has not been configured yet.
 */
export async function getTasksCollection() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new DatabaseConfigError("MONGODB_URI is not configured.");
  }

  let cached = globalForMongo.__taskflowMongo;
  if (!cached) {
    const promise = connect(uri);
    cached = { promise };
    globalForMongo.__taskflowMongo = cached;

    // Clear a failed connection so a later request can retry cleanly.
    promise.catch(() => {
      if (globalForMongo.__taskflowMongo?.promise === promise) {
        globalForMongo.__taskflowMongo = null;
      }
    });
  }

  const connection = await cached.promise;
  return connection.tasks;
}
