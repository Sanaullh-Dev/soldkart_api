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
  public userSocketMap: Map<string, string> = new Map();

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
      this.userSocketMap.set(socket.handshake.query.userId!.toString(), socket.id);
      console.log('🚀 ~ SocketIO ~ this.io.on ~ userSocketMap:', this.userSocketMap);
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
    // Send-Text Message On
    socket.on(defaultValue.chatEvent.onSendText, async (msgData: any) => {
      var chatData = await this.chatService.onSendText(
        msgData,
        socket.handshake.query.userId!.toString()
      );
      if (chatData) {
        this.chatGetMessage(msgData, chatData);
      }
    });

    // on Delivered Message
    socket.on(defaultValue.chatEvent.onDeliveredMessage, async (msgData: any) => {
      if (msgData.status === defaultValue.chatStatus.send) {
        var chatData = await this.chatService.updateMegStatus(
          msgData._id,
          defaultValue.chatStatus.delivered
        );
        if (chatData) {
          this.onChangeMessageStatus(chatData);
        }
      }
    });

    // on Read Message
    socket.on(defaultValue.chatEvent.onReadMessage, async (msgData: any) => {
      if (msgData.status === defaultValue.chatStatus.delivered) {
        var chatData = await this.chatService.onReadMessage(
          msgData,
          defaultValue.chatStatus.read
        );
        if (chatData) {
          // this.onChangeMessageStatus(chatData);
        }
      }
    });
  }

  // Emit Data to socket Id for message received to buyer and seller
  public chatGetMessage(msgData: any, chatData: any) {
    try {
      const sockId = [
        this.userSocketMap.get(msgData.sellerId),
        this.userSocketMap.get(msgData.buyerId)
      ];

      if (sockId && sockId.length > 0) {
        sockId.forEach((socketId: any) => {
          if (socketId) {
            this.io.to(socketId).emit(defaultValue.chatEvent.emitGetMessage, { chatData: chatData });
          }
        });
      }
    } catch (error) {
    }
  }

  public onChangeMessageStatus(chatData: any) {
    const socketId = this.userSocketMap.get(chatData.sendBy.toString());
    
    if (socketId) {
      this.io.to(socketId).emit(defaultValue.chatEvent.emitChangedStatus, { chatData });
    }
  }

  public chatActionEvent(socket: Socket) {
    socket.on('on-read', async (msgData: any) => {
      await this.chatService.updateMegStatus(msgData.chatId, 'read');
    });
  }
}
