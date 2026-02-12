
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let calledNumbers = [];
let players = {};
let winner = null;

function drawNumber() {
  if (calledNumbers.length >= 75) return null;
  let num;
  do {
    num = Math.floor(Math.random() * 75) + 1;
  } while (calledNumbers.includes(num));
  calledNumbers.push(num);
  return num;
}

io.on("connection", (socket) => {

  socket.on("join", (name) => {
    players[socket.id] = name;
    io.emit("players", Object.values(players));
  });

  socket.on("draw", () => {
    if (winner) return;
    const num = drawNumber();
    io.emit("numberDrawn", num);
  });

  socket.on("bingo", (name) => {
    if (!winner) {
      winner = name;
      io.emit("winner", name);
    }
  });

  socket.on("reset", () => {
    calledNumbers = [];
    winner = null;
    io.emit("resetGame");
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
  });
});

server.listen(process.env.PORT || 3000);
