class FTMgr {
    constructor() {
        this.transfers = new Map();
        this.transferCounter = 0;
    }

    createTransfer(fromSocketId, toSocketId,fileName, fileSize,fileType) {
        const transferId = `transfer_${Date.now()}_${this.transferCounter++}`;
        const transfer = {
            id:transferId,
            from:fromSocketId,
            to:toSocketId,
            fileName,
            fileSize,
            fileType,
            status:'pending',
            createdAt:new Date()
        };
        this.transfers.set(transferId,transfer);
        return transfer;
    }

    getTransfer(transferId) {
        return this.transfers.get(transferId);
    }

    updateTrStatus(transferId,status) {
        const transfer = this.transfers.get(transferId);
        if (transfer) {
            transfer.status = status;
            return true;
        }
        return false;
    }

    removeTransfer(transferId) {
        return this.transfers.delete(transferId);
    }

    completeTransfer(transferId) {
        const transfer = this.transfers.get(transferId);
        if (transfer) {
            transfer.status = 'complete';
            return transfer;
        }
        return null;
    }
}
module.exports = FTMgr;