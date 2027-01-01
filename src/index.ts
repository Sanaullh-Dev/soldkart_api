import * as http from 'http';
import App from './app';
import { SocketIO } from './socket-io';
import ChatServices from './features/chats/chat.services';

/**
 * Server bootstrap (entry point).
 *
 * 1. Wraps the Express app (`./app`) in a Node HTTP server so Socket.IO can share the same port.
 * 2. Attaches Socket.IO (`SocketIO`) to that server for real-time chat.
 * 3. Listens on `PORT_DEV` (default 8080).
 * 4. Once listening, logs the bound address and resets every user's chat status, so users left
 *    "online" by a previous run don't stay online.
 *
 * `socketIoObj` is exported so other modules can emit socket events.
 */
const port = process.env.PORT_DEV || 8080;

App.set('port', port);
 const httpServer = http.createServer(App);
export const socketIoObj = new SocketIO(httpServer);

httpServer.listen(port);

httpServer.on('listening', function (): void {
  const addr = httpServer.address();
  const bind = typeof addr === 'string' ? `pipe ${addr}` : `port ${addr?.port}`;

  console.log(`🚀 Listening on ${bind}`);
  const chatService = new ChatServices();
  chatService.resetUserStatus();
});

export default App;
