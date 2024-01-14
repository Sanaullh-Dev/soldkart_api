export interface ChatRoomInterface {
  _id?: string;
  postId: string;
  buyerId: string;
  sellerId: string;
  blockBy?: string;
  isBlock: boolean;
  isDelete: boolean;
  addedImport?: Array<string>;
}
