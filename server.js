const ACCESS_KEY = "jsja";
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mineflayer = require("mineflayer");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let bot = null;
let reconnect = false;
let botConfig = {};

function log(text) {
    console.log(text);
    io.emit("log", text);
}

function startBot(username, host) {
    reconnect = true;
    botConfig = { username, host };

    bot = mineflayer.createBot({
        host,
        port: 25565,
        username,
        version: "1.21.4"
    });

    bot.on("spawn", () => {
        log("🟢 Bot dołączył do serwera.");
        io.emit("status", "online");
    });

    bot.on("end", () => {
        log("🔴 Rozłączono.");
        io.emit("status", "offline");

        if (reconnect) {
            log("🔄 Ponowne łączenie za 5 sekund...");
            setTimeout(() => {
                startBot(botConfig.username, botConfig.host);
            }, 5000);
        }
    });

    bot.on("kicked", reason => {
        log("❌ Wyrzucono: " + reason);
    });

    bot.on("error", err => {
        log("⚠️ " + err.message);
    });
}

app.use(express.json());

app.post("/login", (req, res) => {
    if (req.body.key === ACCESS_KEY) {
        return res.json({ success: true });
    }

    res.status(401).json({ success: false });
});

io.on("connection", socket => {

    socket.on("start", data => {
              if (!bot) {
            startBot(data.username, data.host);
        }
    });

    socket.on("stop", () => {
        reconnect = false;

        if (bot) {
            bot.quit();
            bot = null;
        }

        io.emit("status", "offline");
        log("⏹️ Bot zatrzymany.");
    });

});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Panel działa na porcie ${PORT}`);
});
