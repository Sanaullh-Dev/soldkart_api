import * as http from 'http';
import App from './app';
import { SocketIO } from './socket-io';
import ChatServices from './features/chats/chat.services';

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
