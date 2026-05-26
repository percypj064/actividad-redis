require("dotenv").config();

const Redis = require("ioredis");

const redis = new Redis(process.env.REDIS_URL, {
  tls: {},
  maxRetriesPerRequest: null,
});

redis.on("connect", () => {
  console.log("Conectado a Redis");
});

redis.on("error", (err) => {
  console.error("Error Redis:", err);
});

async function probarConexion() {
  try {
    const respuesta = await redis.ping();
    console.log("Respuesta:", respuesta);
  } catch (error) {
    console.error("Error de conexión:", error);
  } finally {
    redis.disconnect();
  }
}

probarConexion();