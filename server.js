const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET","POST"] }, maxHttpBufferSize: 1e7 });

app.use(express.static(__dirname));
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));

let users = {};

function sendUsers() {
  io.emit("users", Object.values(users));
  io.emit("userList", Object.values(users));
  io.emit("onlineUsers", Object.values(users));
}

io.on("connection", (socket) => {
  socket.on("join", (data) => {
    const name = typeof data === "string" ? data : (data && data.name) || "زائر";
    users[socket.id] = { id: socket.id, name: name, color: data && data.color };
    socket.data.name = name;
    sendUsers();
    io.emit("system", name + " دخل الروم");
  });

  const handleMsg = (data) => {
    let msg = typeof data === "string" ? { text: data } : (data || {});
    if (!msg.name) msg.name = socket.data.name || "زائر";
    if (!msg.time) msg.time = new Date().toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" });
    io.emit("message", msg);
    io.emit("chat", msg);
    io.emit("chatMessage", msg);
  };
  socket.on("message", handleMsg);
  socket.on("chat", handleMsg);
  socket.on("chatMessage", handleMsg);
  socket.on("sendMessage", handleMsg);

  const handleImage = (data) => {
    let msg = typeof data === "string" ? { image: data } : (data || {});
    if (!msg.name) msg.name = socket.data.name || "زائر";
    if (!msg.time) msg.time = new Date().toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" });
    io.emit("image", msg);
    io.emit("sendImage", msg);
  };
  socket.on("image", handleImage);
  socket.on("sendImage", handleImage);

  socket.on("disconnect", () => {
    delete users[socket.id];
    sendUsers();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Server running on " + PORT));
