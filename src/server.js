import dotenv from 'dotenv';
import http from 'http';
import app from './app.js';
import socketManager from './socket/socketManager.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Initialiser Socket.IO
socketManager.initialize(server);

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API running on http://localhost:${PORT}`);
  console.log(`🚀 Socket.IO ready for real-time notifications`);
});

export default server;

