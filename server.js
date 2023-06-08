const http = require('http');
const app = require('./app.js');
const port = process.env.PORT||8080;

const server = http.createServer(app);
// var io = require('socket.io')(server);
// require('./api/routes/chat')(io);
server.listen(port, () => {
    console.log("server is running : ", port);
});
