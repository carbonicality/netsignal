// 2025 The Netsignal Authors (chromium authors ahh)
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const UserManager = require('./userManager');
const { networkInterfaces } = require('os');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    maxHttpBufferSize: 50e6 //50mb
});
const userMgr = new UserManager;

const FileTMgr = require('./fileTransfer');
const fileMgr = new FileTMgr();

app.use(express.static(path.join(__dirname, '../client')));
app.get('/', (req,res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

io.on('connection', (socket) => {
    console.log('new user connected', socket.id);
    socket.on('user:join', (username) => {
        if (userMgr.isUserTaken(username)) {
            socket.emit('username:taken',{username});
            return;
        }
        const user = userMgr.addUser(socket.id, username,socket);
        socket.username=username;
        socket.emit('user:joined', {
            userId:socket.id,
            username:username
        });
        io.emit('users:update', {
            users:userMgr.getActiveUsers(),
            count:userMgr.getUserCount()
        });
        io.emit('message:broadcast', {
            type:'system',
            text:`${username} has joined the conversation.`,
            timestamp: new Date().toISOString()
        });
        console.log(`${username} joined, total users:${userMgr.getUserCount()}`);
    });
    socket.on('message:send', (data) => {
        const user = userMgr.getUser(socket.id);
        if (!user) return;
        const message = {
            userId:socket.id,
            username:user.username,
            text:data.text,
            formatting:data.formatting,
            timestamp:new Date().toISOString(),
            type:'user'
        };
        io.emit('message:receive',message);
        console.log(`msg from ${user.username}, ${data.text}`);
    });
    socket.on('user:typing',() => {
        const user = userMgr.getUser(socket.id);
        if (!user) return;
        socket.broadcast.emit('user:typing', {
            username:user.username
        });
    });
    socket.on('user:stopTyping', () => {
        const user=userMgr.getUser(socket.id);
        if (!user) return;
        socket.broadcast.emit('user:stopTyping', {
            username:user.username
        });
    });
    socket.on('disconnect',()=> {
        const user = userMgr.getUser(socket.id);
        if (user) {
            userMgr.removeUser(socket.id);
            io.emit('users:update', {
                users:userMgr.getActiveUsers(),
                count:userMgr.getUserCount()
            });
            io.emit('message:broadcast', {
                type:'system',
                text:`${user.username} has left the conversation`,
                timestamp: new Date().toISOString()
            });
            console.log(`${user.username} disconnected, total users ${userMgr.getActiveUsers()}`);
        }
    });
    socket.on('user:changeStatus', (data) => {
        const user = userMgr.getUser(socket.id);
        if (!user) return;
        userMgr.updateUserStatus(socket.id,data.status);
        io.emit('users:update', {
            users:userMgr.getActiveUsers(),
            count:userMgr.getUserCount()
        });
        io.emit('message:broadcast', {
            type:'system',
            text:`${user.username} is now ${data.status}.`,
            timestamp: new Date().toISOString()
        });
    });
    socket.on('file:offer', (data) => {
        const sender = userMgr.getUser(socket.id);
        if (!sender) return;
        const recipient = userMgr.getUser(data.toSocketId);
        if (!recipient) {
            socket.emit('file:error', {message:'recipient not found :skul:'});
            return;
        }
        const transfer = fileMgr.createTransfer(
            socket.id,
            data.toSocketId,
            data.fileName,
            data.fileSize,
            data.fileType
        );
        recipient.socket.emit('file:incoming', {
            transferId:transfer.id,
            from:sender.username,
            fromSocketId:socket.id,
            fileName:data.fileName,
            fileSize:data.fileSize,
            fileType:data.fileType
        });
    });
    socket.on('file:accept', (data) => {
        const transfer = fileMgr.getTransfer(data.transferId);
        if (!transfer) return;
        fileMgr.updateTrStatus(data.transferId, 'accepted');
        const sender = userMgr.getUser(transfer.from);
        if (sender) {
            sender.socket.emit('file:accepted', {transferId:data.transferId});
        }
    });
    socket.on('file:reject', (data) => {
        const transfer = fileMgr.getTransfer(data.transferId);
        if (!transfer) return;
        const sender = userMgr.getUser(transfer.from);
        if (sender) {
            sender.socket.emit('file:rejected', {
                transferId: data.transferId,
                fileName: transfer.fileName
            });
        }
        fileMgr.removeTransfer(data.transferId);
    });
    socket.on('file:chunk', (data) => {
        const transfer=fileMgr.getTransfer(data.transferId);
        if (!transfer || transfer.status !== 'accepted') return;
        const recipient = userMgr.getUser(transfer.to);
        if (recipient) {
            recipient.socket.emit('file:chunk', {
                transferId:data.transferId,
                chunk:data.chunk,
                progress:data.progress
            });
        }
    });
    socket.on('file:complete', (data) => {
        const transfer = fileMgr.getTransfer(data.transferId);
        if (!transfer) return;
        const recipient = userMgr.getUser(transfer.to);
        if (recipient) {
            recipient.socket.emit('file:complete', {
                transferId:data.transferId,
                fileName:transfer.fileName
            });
        }
        setTimeout(() => fileMgr.removeTransfer(data.transferId),5000);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log('netsignal started (server.js is outputting this)');
    console.log(`local access @ http://localhost:${PORT}`);
    console.log('net access:')
    const networkINT = require('os').networkInterfaces(); // mr robot?!?!??! osint?!?!?!?!?!?! /j 
    Object.keys(networkINT).forEach(interfaceName => {
        networkINT[interfaceName].forEach(iface => {
            if (iface.family === 'IPv4' && !iface.internal) {
                console.log(`http://${iface.address}:${PORT}`);
            }
        });
    });
});