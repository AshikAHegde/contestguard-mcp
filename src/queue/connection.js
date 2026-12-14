// Cell 7 (src/queue/connection.js)
import IORedis from "ioredis";
import { config } from "../config.js";

export const redis = new IORedis({
  host: config.redisHost,
  port: 6379,
  password: config.redisPassword,
  tls: {},
  maxRetriesPerRequest: null, // required by BullMQ
});


//connection with upstash redis 