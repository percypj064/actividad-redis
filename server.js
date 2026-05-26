require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const Redis = require("ioredis");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const pub = new Redis(process.env.REDIS_URL, {
  tls: {},
  maxRetriesPerRequest: null,
});

const sub = new Redis(process.env.REDIS_URL, {
  tls: {},
  maxRetriesPerRequest: null,
});


// =====================================
// SOCKET.IO
// =====================================

io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);
});


// =====================================
// SUBSCRIBER REDIS
// =====================================

async function iniciarSubscriber() {

  await sub.psubscribe("study:*");

  console.log("Escuchando canales study:*");

  sub.on("pmessage", (pattern, channel, message) => {

    const data = JSON.parse(message);

    console.log("\nNuevo evento recibido:", data.tipo);

    // Enviar al navegador
    io.emit("nuevo-evento", {
      canal: channel,
      ...data,
    });

  });

}

iniciarSubscriber();


// =====================================
// RUTA 1
// =====================================

app.post("/crear-sesion", async (req, res) => {

  try {

    const { usuario, tema } = req.body;

    const evento = {
      tipo: "SESION_CREADA",
      payload: {
        usuario,
        tema,
      },
      timestamp: new Date().toISOString(),
      version: "1.0",
    };

    await pub.publish(
      "study:sesion:creada",
      JSON.stringify(evento)
    );

    res.json({
      ok: true,
      mensaje: "Sesión creada",
      evento,
    });

  } catch (error) {

    res.status(500).json({
      ok: false,
      error: "Error al crear sesión",
    });

  }

});


// =====================================
// RUTA 2
// =====================================

app.post("/unirse-grupo", async (req, res) => {

  try {

    const { usuario, grupo } = req.body;

    const evento = {
      tipo: "USUARIO_UNIDO",
      payload: {
        usuario,
        grupo,
      },
      timestamp: new Date().toISOString(),
      version: "1.0",
    };

    await pub.publish(
      "study:usuario:unido",
      JSON.stringify(evento)
    );

    res.json({
      ok: true,
      mensaje: "Usuario unido",
      evento,
    });

  } catch (error) {

    res.status(500).json({
      ok: false,
      error: "Error",
    });

  }

});

// =====================================
// RUTA 3 - PUBLICAR MATERIAL
// =====================================

app.post("/publicar-material", async (req, res) => {

  try {

    const { profesor, materia, archivo } = req.body;

    const evento = {
      tipo: "MATERIAL_PUBLICADO",
      payload: {
        profesor,
        materia,
        archivo,
      },
      timestamp: new Date().toISOString(),
      version: "1.0",
    };

    await pub.publish(
      "study:material:publicado",
      JSON.stringify(evento)
    );

    res.json({
      ok: true,
      mensaje: "Material publicado",
      evento,
    });

  } catch (error) {

    res.status(500).json({
      ok: false,
      error: "Error al publicar material",
    });

  }

});


// =====================================
// INICIAR SERVIDOR
// =====================================

const PORT = 3000;

server.listen(PORT, () => {
  console.log(`Servidor ejecutándose en puerto ${PORT}`);
});