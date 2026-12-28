const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: false } });
const PORT = process.env.PORT || 3000;
app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_, res) => res.json({ ok: true }));

// In-memory queue and pairs: restarting the server clears all sessions.
const waiting = new Map();
const partners = new Map();
const reports = new Map();
const banned = new Set();
const lastMessageAt = new Map();

function cleanText(value) {
  return typeof value === "string" ? value.replace(/[<>]/g, "").trim().slice(0, 700) : "";
}
function unpair(id, notify = true) {
  const other = partners.get(id);
  if (other) {
    partners.delete(id);
    partners.delete(other);
    if (notify && io.sockets.sockets.get(other)) {
      io.to(other).emit("partner-left");
    }
  }
  waiting.delete(id);
}
function compatible(a, b) {
  // Both participants may be any gender; user-selected preference is optional.
  return (a.preference === "any" || a.preference === b.gender) &&
         (b.preference === "any" || b.preference === a.gender);
}
function findMatch(socket, profile) {
  for (const [id, candidate] of waiting.entries()) {
    if (id !== socket.id && io.sockets.sockets.has(id) && compatible(profile, candidate)) {
      waiting.delete(id);
      partners.set(socket.id, id);
      partners.set(id, socket.id);
      socket.emit("matched", { partner: "Stranger" });
      io.to(id).emit("matched", { partner: "Stranger" });
      return true;
    }
  }
  waiting.set(socket.id, profile);
  socket.emit("waiting");
  return false;
}

io.on("connection", socket => {
  socket.on("join", data => {
    if (banned.has(socket.handshake.address)) {
      socket.emit("notice", "এই সংযোগটি সাময়িকভাবে সীমাবদ্ধ করা হয়েছে।");
      return;
    }
    const gender = ["male", "female", "other"].includes(data?.gender) ? data.gender : "other";
    const preference = ["any", "male", "female", "other"].includes(data?.preference) ? data.preference : "any";
    const profile = { gender, preference };
    unpair(socket.id, false);
    findMatch(socket, profile);
  });

  socket.on("next", data => {
    unpair(socket.id);
    const gender = ["male", "female", "other"].includes(data?.gender) ? data.gender : "other";
    const preference = ["any", "male", "female", "other"].includes(data?.preference) ? data.preference : "any";
    findMatch(socket, { gender, preference });
  });

  socket.on("message", raw => {
    const text = cleanText(raw);
    const other = partners.get(socket.id);
    if (!text || !other) return;
    const now = Date.now();
    if (now - (lastMessageAt.get(socket.id) || 0) < 650) return;
    lastMessageAt.set(socket.id, now);
    io.to(other).emit("message", { text, from: "Stranger", at: now });
    socket.emit("message-sent", { text, at: now });
  });

  socket.on("leave", () => {
    unpair(socket.id);
    socket.emit("ended");
  });

  socket.on("report", reason => {
    const other = partners.get(socket.id);
    if (!other) return;
    const count = (reports.get(other) || 0) + 1;
    reports.set(other, count);
    if (count >= 3) {
      const target = io.sockets.sockets.get(other);
      if (target) target.emit("notice", "একাধিক রিপোর্ট পাওয়ায় আপনার সেশন বন্ধ করা হয়েছে।");
      unpair(other);
    }
    unpair(socket.id);
    socket.emit("reported");
  });

  socket.on("disconnect", () => unpair(socket.id));
});

server.listen(PORT, () => console.log(`Random Connect running on ${PORT}`));
