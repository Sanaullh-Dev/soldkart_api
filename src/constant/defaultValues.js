export const defaultValue = {
  online: 'online',
  offline: 'offline',
  chatEvent: {
    onSendText: "send-text",
    emitSendImage: "send-image", //  Send image requesting from httpd after saved image emit to all under chatroom users.
    emitGetMessage: "get-message",
    onDeliveredMessage : "delivered-message",
    onReadMessage : "read-message",
    emitChangedStatus : "message-status-change",
    emitUpdateChatroom : "chatroom-updated",
  },
  chatStatus: {
    send : "send",
    delivered : "delivered",
    read : "read"
  },
  adsType: {
    myAds: 'myAds',
    otherAds: 'otherAds',
    favorites : "favorites"
  }
};
