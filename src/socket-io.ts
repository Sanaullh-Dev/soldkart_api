import { Server, Socket } from 'socket.io';
import ChatService from './services/chat.service';
import UserAuth from './middleware/userAuth.middleware';
import { Server as HttpServer } from 'http';
import { defaultValue } from './constant/defaultValues';

export class SocketIO {
  public io!: Server;
  public port!: string | number;
  public chatService = new ChatService();
  public userAuth = new UserAuth();

  constructor(httpServer: HttpServer) {
    this.createConnection(httpServer);
    this.initializeMiddleware();
    this.connectionEvents();
  }

  public createConnection(httpServer: HttpServer) {
    this.io = new Server(httpServer, {
      maxHttpBufferSize: 1e8,
      cors: { origin: '*' },
      transports: ['websocket', 'polling'],
      allowEIO3: true
    });
  }

  public initializeMiddleware() {
    this.io.use(async (socket: any, next: any) => {
      console.log('🚀🚀🚀 connected Socket', socket.id);
      const token = socket.handshake.headers['authorization'];
      const res = await this.userAuth.verifyToken(token);
      if (res) {
        return next();
      }
      return next(new Error('authentication error'));
    });
  }

  public connectionEvents() {
    this.io.on('connection', (socket: Socket) => {
      console.log('A user connected socket Id', socket.id);
      this.chatService.updateUserStatus(socket, defaultValue.online);

      socket.on('disconnect', (_socket: any) => {
        console.log('user disconnected');
        this.chatService.updateUserStatus(_socket, defaultValue.offline);        
      });

      socket.on('reconnect', (socket: any) => {
        console.log('reconnect');
        this.chatService.updateUserStatus(socket, defaultValue.online);
      });

      this.chatMessagesEvent(socket);
    });
  }

  public chatMessagesEvent(socket: Socket) {
    socket.on('send-text', async function (msgData: any) {
      console.log('🚀 ~ file: socket-conn.ts:69', msgData, socket.handshake.query.userId);
      socket.emit('chat message', 'hi');
    });
  }

  public chatActionEvent(socket: Socket) {
    socket.on('on-read', async (msgData: any) => {
      await this.chatService.updateMegStatus(msgData.chatId, 'read');
    });
  }
}
