"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestRepo = void 0;
const friendRequest_model_1 = require("../models/friendRequest.model");
const base_repo_1 = require("./base.repo");
class FriendRequestRepo extends base_repo_1.BaseRepo {
    constructor() {
        super(friendRequest_model_1.friendRequestModel);
    }
}
exports.FriendRequestRepo = FriendRequestRepo;
//# sourceMappingURL=friendRequest.repo.js.map