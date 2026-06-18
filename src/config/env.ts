import dotenv from "dotenv";

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:5173",
  mongoUri: required("MONGO_URI", "mongodb://parmarnikul11104_db_user:56mQCZwNfApZFPHh@ac-8a71r16-shard-00-00.umspgbz.mongodb.net:27017,ac-8a71r16-shard-00-01.umspgbz.mongodb.net:27017,ac-8a71r16-shard-00-02.umspgbz.mongodb.net:27017/quickstock?ssl=true&replicaSet=atlas-4n8bvb-shard-0&authSource=admin&appName=Cluster0"),
  jwtSecret: required("JWT_SECRET", "dev_secret_change_me"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  cookieName: process.env.COOKIE_NAME ?? "qs_token",
};
