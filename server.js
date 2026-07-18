// server.js
// Minimal real-time notification relay using Express + Socket.io.
//
// What it does:
//   - A client emits "send-alert" with some data (title/description/etc).
//   - This server broadcasts that data to every OTHER connected client
//     as "receive-alert", so User Y sees it instantly on their device.
//
// Run:  node server.js   (see the terminal instructions for full setup)

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Allow any origin to connect — fine for local dev / a quick demo.
// Lock this down to your real domain(s) before going to production.
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Optional: serve a static folder (e.g. put your index.html in /public)
// so you can open the whole thing from this same server if you want to.
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.send('Poke notification server is running.');
});

io.on('connection', (socket) => {
    console.log(`[connect] ${socket.id} connected — ${io.engine.clientsCount} client(s) online`);

    // A client wants to poke everyone else.
    socket.on('send-alert', (data) => {
        console.log(`[send-alert] from ${socket.id}:`, data);

        // broadcast() sends to every OTHER connected client, not back
        // to the sender. Use io.emit(...) instead if you want the
        // sender to see their own alert too.
        socket.broadcast.emit('receive-alert', data);
    });

    socket.on('disconnect', () => {
        console.log(`[disconnect] ${socket.id} left — ${io.engine.clientsCount} client(s) online`);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Poke server listening on http://localhost:${PORT}`);
});
