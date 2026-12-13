"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendRequestModel = void 0;
const mongoose_1 = require("mongoose");
const user_types_1 = require("../../modules/user/user.types");
const error_handle_1 = require("../../utils/error.handle");
const schema = new mongoose_1.Schema({
    to: {
        type: mongoose_1.Types.ObjectId,
        ref: "User",
        required: true
    },
    from: {
        type: mongoose_1.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: Number,
        required: true,
        default: user_types_1.FriendRequestEnum.pending
    }
}, {
    timestamps: true
});
schema.pre("save", async function () {
    if (this.isNew) {
        const request = await exports.friendRequestModel.find({
            $or: [
                { to: this.to, from: this.from },
                { to: this.from, from: this.to },
            ],
            status: { $in: [user_types_1.FriendRequestEnum.accepted, user_types_1.FriendRequestEnum.pending] }
        });
        if (request.length) {
            throw new error_handle_1.BadRequestException("friend request already exist");
        }
    }
});
exports.friendRequestModel = (0, mongoose_1.model)("FriendRequest", schema);
//# sourceMappingURL=friendRequest.model.js.map