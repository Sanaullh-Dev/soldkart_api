import { Server, Socket } from 'socket.io';
import UserAuth from './middleware/userAuth.middleware';
import { Server as HttpServer } from 'http';
import { defaultValue } from './constant/defaultValues';
import ChatServices from './features/chats/chat.services';
import chatRoomSchema from './schema/chatRoom.schema';
import { ChatRoomInterface } from 'interface/chatRoom.interface';
import { ChatMessage } from 'interface/chatMessage.interface';

export class SocketIO {
  public io!: Server;
  public port!: string | number;
  public chatService = new ChatServices();
  public userAuth = new UserAuth();
  public userSocketMap: Map<string, string> = new Map();
  public chatRoom = chatRoomSchema;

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
      this.userSocketMap.set(socket.handshake.query.userId!.toString(), socket.id);
      this.chatService.updateUserStatus(socket, defaultValue.online);

      socket.on('disconnect', () => {
        this.chatService.updateUserStatus(socket, defaultValue.offline);
      });

      socket.on('reconnect', (socket: any) => {
        console.log('reconnect');
        this.chatService.updateUserStatus(socket, defaultValue.online);
      });

      this.chatMessagesEvent(socket);
    });
  }
  
  public chatMessagesEvent(socket: Socket) {
    //* Send-Text Message On
    socket.on(defaultValue.chatEvent.onSendText, async (msgData: any) => {
      var chatData = await this.chatService.onSendMessage(
        msgData,
        socket.handshake.query.userId!.toString()
      );
      if (chatData) {
        this.chatGetMessage(msgData, chatData); // this for emit send message
        this.onUpdateChatroom(msgData, chatData); // this for emit Update Chat room
      }
    });

    // * on Delivered Message
    socket.on(defaultValue.chatEvent.onDeliveredMessage, async (msgData: any) => {
      if (msgData.status !== defaultValue.chatStatus.read) {
        var chatData = await this.chatService.updateMegStatus(
          msgData._id,
          defaultValue.chatStatus.delivered,
          "Delivered Message"
        );
        if (chatData) {
          await this.onChangeMessageStatus(chatData, "Delivered Message");
          this.onUpdateChatroom(msgData, chatData);
        }
      }
    });

    // * on Read Message
    socket.on(defaultValue.chatEvent.onReadMessage, async (msgData: any) => {
      console.log("🚀 ~ SocketIO 9555 ~ socket.on ~ msgData:", msgData);
      if (msgData.status !== defaultValue.chatStatus.read) {
        var chatData = await this.chatService.onReadMessage(msgData, defaultValue.chatStatus.read);
        console.log("🚀 ~ SocketIO 9888 ~ socket.on ~ chatData:", chatData);
        if (chatData) {
          this.onChangeMessageStatus(chatData, "On Read Message");
          // * sending only receiver device to update 
          if( chatData.sendBy !== socket.handshake.query.userId!.toString())
          {
            this.onUpdateChatroom(msgData, chatData);
          }          
        }
      }
    });
  }

  // * Emit Data to socket Id for Image is stored to buyer and seller
  public sendImageMessage(msgData: ChatMessage, chatData: ChatRoomInterface) {
    console.log("🚀 ~ SocketIO 113333 ~ sendImageMessage ~ chatData:", chatData);
    console.log("🚀 ~ SocketIO 114444 ~ sendImageMessage ~ msgData:", msgData);
    try {
      const sockId = [
        this.userSocketMap.get(msgData.sellerId),
        this.userSocketMap.get(msgData.buyerId)
      ];

      console.log("🚀 ~ SocketIO ~ 12111 sendImageMessage ~ sockId:", sockId);
      if (sockId && sockId.length > 0) {
        sockId.forEach((socketId: any) => {
          if (socketId) {
            this.io.to(socketId).emit(defaultValue.chatEvent.emitSendImage, { chatData });
          }
        });
      }
    } catch (error) {}
  }

  // * Emit Data to socket Id for message received to buyer and seller
  public chatGetMessage(msgData: any, chatData: any) {
    try {
      const sockId = [
        this.userSocketMap.get(msgData.sellerId),
        this.userSocketMap.get(msgData.buyerId)
      ];

      if (sockId && sockId.length > 0) {
        sockId.forEach((socketId: any) => {
          if (socketId) {
            this.io.to(socketId).emit(defaultValue.chatEvent.emitGetMessage, { chatData });
          }
        });
      }
    } catch (error) {}
  }

  // * Emit Data for update status to all user in chat room
  public onChangeMessageStatus(chatData: any, fromFun : string) {
    console.log("🚀 ~ SocketIO ~ 15111 onChangeMessageStatus ~ chatData:", fromFun, chatData);
    const socketId = this.userSocketMap.get(chatData.sendBy.toString());

    if (socketId) {
      this.io.to(socketId).emit(defaultValue.chatEvent.emitChangedStatus, { chatData });
    }
    return;
  }

  // * Emit data to socket if for update Chat room list to both seller/buyer
  public async onUpdateChatroom(msgData: any, chatData: any) {
    try {
      let userData: any = [];

      if (msgData['sellerId'] === undefined || msgData['buyerId'] === undefined) {
        const chatRData: ChatRoomInterface | null = await this.chatRoom.findById(
          chatData.chatRoomId
        );
        if (chatRData) {
          userData = [
            {
              socketId: this.userSocketMap.get(chatRData.sellerId.toString()),
              userId: chatRData.sellerId
            },
            {
              socketId: this.userSocketMap.get(chatRData.buyerId.toString()),
              userId: chatRData.buyerId
            }
          ];
        }
      } else {
        userData = [
          {
            socketId: this.userSocketMap.get(msgData.sellerId),
            userId: msgData.sellerId
          },
          {
            socketId: this.userSocketMap.get(msgData.buyerId),
            userId: msgData.buyerId
          }
        ];
      }      

      if (userData && userData.length > 0) {
        userData.forEach(async (data: any) => {
          if (data.socketId) {
            const chatroom = await this.chatService.getChatRoom(data.userId, chatData.chatRoomId);
            this.io
              .to(data.socketId)
              .emit(defaultValue.chatEvent.emitUpdateChatroom, { chatroom: chatroom.list });
          }
        });
      }
    } catch (error) {}
  }
}
