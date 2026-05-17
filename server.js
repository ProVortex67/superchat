const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(express.static(path.join(__dirname, "public")));

const users = {};

io.on("connection", (socket) => {

    socket.on("join", (name) => {

        if (!name || !name.trim()) return;

        let user = {
            name: name,
            admin: false
        };

        if (name === "DUCK") {
            user.name = "duck";
            user.admin = true;
        }

        users[socket.id] = user;

        io.emit("system", `${user.name} joined the chat`);

        io.emit("online", Object.values(users));
    });

    socket.on("message", (msg) => {

        const user = users[socket.id];
        if (!user) return;

        io.emit("message", {
            name: user.name,
            text: msg,
            admin: user.admin,
            time: new Date().toLocaleTimeString()
        });
    });

    socket.on("disconnect", () => {

        const user = users[socket.id];

        if (user) {
            io.emit("system", `${user.name} left the chat`);
        }

        delete users[socket.id];

        io.emit("online", Object.values(users));
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});
