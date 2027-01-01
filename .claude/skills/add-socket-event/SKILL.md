---
name: add-socket-event
description: Add a real-time Socket.IO event (client emit plus server handler and broadcast) to soldkart_api's chat system. Use when asked to add live updates, chat events, or push notifications over sockets.
---

# Add a Socket.IO event

Real-time logic lives in `src/socket-io.ts` (the `SocketIO` class), with DB work in `src/features/chats/chat.services.ts`. Event names live in `src/constant/defaultValues.js` under `defaultValue.chatEvent`.

## How the connection works

- The client connects with an `Authorization: Bearer <jwt>` header and `userId` in the query string.
- `initializeMiddleware()` checks the token. Connections that fail the check are rejected.
- `userSocketMap` maps `userId` to `socket.id`, so the server can send to one user.
- On `connection`, the server sets the user online. On `disconnect`, it sets them offline.

> Known issue: `verifyToken` currently always returns `undefined` with a callback-style `jwt.verify`, so every socket is rejected. Fix that first (see AGENTS.md, Known issues #1). Don't build on it until it's fixed.

## Steps

1. **Name the event** in `src/constant/defaultValues.js`, under `chatEvent`. Use kebab-case, matching the existing ones:
   ```js
   chatEvent: {
     // existing ...
     onTyping: 'typing',        // client -> server
     emitTyping: 'user-typing'  // server -> client
   }
   ```
   Names the client sends are `on*` and names the server sends are `emit*`.
2. **Server handler** in `SocketIO.chatMessagesEvent(socket)` (or a new method called from `connectionEvents`):
   ```ts
   socket.on(defaultValue.chatEvent.onTyping, async (msgData: any) => {
     const sender = socket.handshake.query.userId!.toString();
     const targetSocketId = this.userSocketMap.get(msgData.receiverId);
     if (targetSocketId) {
       this.io.to(targetSocketId).emit(defaultValue.chatEvent.emitTyping, { chatRoomId: msgData.chatRoomId, sender });
     }
   });
   ```
   - Validate `msgData` before using it. Don't trust client fields for authorization.
   - Use `this.io.to(socketId)` for one user and `this.io.to(roomId)` for a room.
3. **DB side effects** (saving a message, updating a status) go in `chat.services.ts`. Call the service from the handler, and don't write to models in `socket-io.ts`.
4. **Client contract**: list the event, payload and response in the README "Realtime" section. Clients depend on these names.
5. **Type-check**: `npx tsc --noEmit`.
6. **Test**: run `npm run dev` and connect a Socket.IO client with a test token (from the project's seed/fixtures or generated locally). Never use a real user token.

## Checklist

- [ ] Event name is in `defaultValues.js`, not a string literal in `socket-io.ts`.
- [ ] Payload is validated. Sender id comes from the handshake, not the payload.
- [ ] Emit targets the right socket or room.
- [ ] Database work is in a service.
- [ ] README realtime section updated.

## Gotchas

- Socket handlers that throw don't send an HTTP error. Catch errors and log them, or the client just waits.
- `userSocketMap` keeps one socket per user. A second tab overwrites the first.
- Message payloads can be up to 100 MB (`maxHttpBufferSize: 1e8`). Send images through `POST /chat/sendImage` and pass the URL over the socket.
