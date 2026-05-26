require("dotenv").config();

const Redis = require("ioredis");

const pub = new Redis(process.env.REDIS_URL, {
  tls: {},
  maxRetriesPerRequest: null,
});

pub.on("connect", () => {
  console.log("Publisher conectado a Redis");
});

pub.on("error", (err) => {
  console.error("Error:", err);
});

async function publicarEventos() {
  try {

    // Evento 1
    const eventoSesion = {
      tipo: "SESION_CREADA",
      payload: {
        usuario: "Percy",
        tema: "Redis Pub/Sub",
      },
      timestamp: new Date().toISOString(),
      version: "1.0",
    };

    await pub.publish(
      "study:sesion:creada",
      JSON.stringify(eventoSesion)
    );

    console.log("Evento de sesión publicado");

    // Evento 2
    const eventoUsuario = {
      tipo: "USUARIO_UNIDO",
      payload: {
        usuario: "Carlos",
        grupo: "Node.js Avanzado",
      },
      timestamp: new Date().toISOString(),
      version: "1.0",
    };

    await pub.publish(
      "study:usuario:unido",
      JSON.stringify(eventoUsuario)
    );

    console.log("Evento de usuario publicado");

    pub.disconnect();

  } catch (error) {
    console.error("Error al publicar:", error);
  }
}

publicarEventos();