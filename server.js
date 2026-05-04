const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

// ─── In-memory state ───────────────────────────────────────────────
const state = {
  questions: [],   // { id, text, anonName, time, answered, answers: [], votes }
  chatMessages: [], // { id, name, text, time, type }
  connectedUsers: new Set(), // socket ids
  qIdCounter: 1,
  msgIdCounter: 1,
};

function now() {
  const d = new Date();
  return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
}

// ─── Socket.io ─────────────────────────────────────────────────────
io.on('connection', (socket) => {
  state.connectedUsers.add(socket.id);
  io.emit('user_count', state.connectedUsers.size);

  // Send current state to new joiner
  socket.emit('init_state', {
    questions: state.questions,
    chatMessages: state.chatMessages,
  });

  // ── Q&A ──────────────────────────────────────────────────────────

  socket.on('submit_question', ({ text, anonName }) => {
    const q = {
      id: state.qIdCounter++,
      text,
      anonName,
      time: now(),
      answered: false,
      answers: [],
      votes: 0,
    };
    state.questions.unshift(q);

    // Broadcast new question to everyone
    io.emit('new_question', q);

    // System message in chat
    const sysMsg = {
      id: state.msgIdCounter++,
      name: 'System',
      text: `New question: "${text.substring(0, 70)}${text.length > 70 ? '…' : ''}"`,
      time: now(),
      type: 'system',
    };
    state.chatMessages.push(sysMsg);
    io.emit('new_chat_message', sysMsg);
  });

  socket.on('upvote_question', ({ questionId, voted }) => {
    const q = state.questions.find(x => x.id === questionId);
    if (!q) return;
    q.votes += voted ? 1 : -1;
    io.emit('question_updated', q);
  });

  socket.on('submit_answer', ({ questionId, text }) => {
    const q = state.questions.find(x => x.id === questionId);
    if (!q) return;
    const answer = { text, time: now() };
    q.answers.push(answer);
    q.answered = true;
    io.emit('question_updated', q);

    // Also post to chat
    const profMsg = {
      id: state.msgIdCounter++,
      name: 'Professor',
      text: `Answered Q: "${q.text.substring(0, 50)}${q.text.length > 50 ? '…' : ''}" → ${text}`,
      time: now(),
      type: 'professor',
    };
    state.chatMessages.push(profMsg);
    io.emit('new_chat_message', profMsg);
  });

  // ── Chat ─────────────────────────────────────────────────────────

  socket.on('send_chat', ({ name, text, type }) => {
    const msg = {
      id: state.msgIdCounter++,
      name,
      text,
      time: now(),
      type, // 'student' | 'professor' | 'anon'
    };
    state.chatMessages.push(msg);
    io.emit('new_chat_message', msg);
  });

  // ── Disconnect ───────────────────────────────────────────────────

  socket.on('disconnect', () => {
    state.connectedUsers.delete(socket.id);
    io.emit('user_count', state.connectedUsers.size);
  });
});

// ─── Start ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n✅  ClassRoom server running at http://localhost:${PORT}`);
  console.log(`   Open this URL in multiple browser tabs to test.\n`);
});
