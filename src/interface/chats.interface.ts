export interface ChatsInterface {
  chatRoomId: string;
  messageType: string;
  message: string;
  sendBy: string;
  status: string;
  createdAt? : Date;
  updatedAt? : Date;
}
