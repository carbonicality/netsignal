// we'll handle user ops here
class UserMgr {
    constructor() {
        this.users = new Map();
    }
    addUser(socketId,username,socket) {
        const user = {
            socketId,
            username,
            socket,
            joinedAt:new Date(),
            status:'online'
        };
        this.users.set(socketId,user);
        return user;
    }

    removeUser(socketId) { //sudo rm -rf user
        return this.users.delete(socketId);
    }

    getUser(socketId) {
        return this.users.get(socketId);
    }

    getUserCount() {
        return this.users.size;
    }

    getActiveUsers() {
        return Array.from(this.users.values()).map(user => ({
            socketId:user.socketId,
            username:user.username,
            joinedAt:user.joinedAt,
            status:user.status
        }));
    }

    updateUserStatus(socketId,status) {
        const user = this.users.get(socketId);
        if (user) {
            user.status = status;
            return true;
        }
        return false;
    }

    getAllUsers() {
        return Array.from(this.users.values()).map(user => user.username);
    }

    isUserTaken(username) {
        return Array.from(this.users.values()).some(
            user => user.username.toLowerCase() === username.toLowerCase()
        );
    }
}
module.exports = UserMgr;