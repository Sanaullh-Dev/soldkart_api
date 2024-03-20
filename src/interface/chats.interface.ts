export interface ChatsInterface {
  _id? : string;
  chatRoomId: string;
  messageType: string;
  message: string;
  sendBy: string;
  status: string;
  createdAt? : Date;
  updatedAt? : Date;
}
