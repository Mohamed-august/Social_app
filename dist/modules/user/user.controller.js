"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
const express_1 = require("express");
const user_service_1 = require("./user.service");
const success_res_1 = require("../../utils/success.res");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const uploadFile_1 = require("../../utils/multer/uploadFile");
const user_types_1 = require("./user.types");
const error_handle_1 = require("../../utils/error.handle");
const validation_middleware_1 = require("../../middlewares/validation.middleware");
const user_validation_1 = require("./user.validation");
const facebookLoginTemplate_1 = require("../../utils/templates/facebookLoginTemplate");
const config_1 = require("../../config/config");
const fileCheck_1 = require("../../utils/multer/fileCheck");
const friendRequest_model_1 = require("../../db/models/friendRequest.model");
const router = (0, express_1.Router)();
exports.routes = {
    base: "/users",
    signup: "/signup", //POST
    login: "/login", //POST
    profile: "/me", //GET
    me: "/me", //GET
    refreshToken: "/refresh-Token", //POST
    googleSignup: "/signup/gmail", //POST
    facebookLogin: "/login/facebook", //GET & POST
    confirmEmail: "/confirm-email", //PATCH
    forgetPass: "/forget-password", //PATCH
    resetPassword: "/reset-password", //PATCH
    uploadFile: "/upload-image", //POST
    profileImage: "/update-image", //PATCH
    resendConfirmEmailOtp: "/resend-confirm-email-otp", //POST
    logoutFromAllDevices: "/logout-from-all-devices", //POST
    logoutFromOneDevice: "/logout-from-one-device", //POST
    presigned: "/presigned", //POST
    sendFriendRequest: "/friend-request", // POST
    listFriendRequest: "/friend-request", // GET
    friendReqRes: "/friend-request", // PATCH
    listFriends: "/list-friends",
};
router.get("/", (req, res) => {
    res.status(200).json({
        message: "user module",
    });
});
router.post(exports.routes.signup, (0, validation_middleware_1.validation)(user_validation_1.signupSchema), async (req, res, next) => {
    try {
        const { body } = req;
        const { data } = await user_service_1.userServices.signupService(body);
        (0, success_res_1.successRes)({ res, data, status: 201 });
    }
    catch (err) {
        next(err);
    }
});
router.post(exports.routes.login, async (req, res, next) => {
    try {
        const { identifier, password } = req.body;
        const { data } = await user_service_1.userServices.loginService({ identifier, password });
        (0, success_res_1.successRes)({ res, data, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router.get(exports.routes.profile, auth_middleware_1.auth, (0, auth_middleware_1.authorization)(user_types_1.RoleEnum.user), async (req, res, next) => {
    try {
        const user = req.user;
        (0, success_res_1.successRes)({
            res,
            status: 200,
            data: { user: user },
        });
        return { data: { user } };
    }
    catch (err) {
        next(err);
    }
});
router.post(exports.routes.refreshToken, async (req, res, next) => {
    try {
        const authorizationHeader = req.headers.authorization;
        const { data } = await user_service_1.userServices.refreshToken({
            authorization: authorizationHeader,
        });
        (0, success_res_1.successRes)({
            res,
            data,
            status: 200,
        });
    }
    catch (err) {
        next(err);
    }
});
router.post(exports.routes.googleSignup, async (req, res, next) => {
    try {
        const { data } = await user_service_1.userServices.googleLogin(req.body.idToken);
        (0, success_res_1.successRes)({ res, data, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router.get(exports.routes.facebookLogin, (req, res) => {
    res
        .status(200)
        .type("html")
        .send((0, facebookLoginTemplate_1.facebookLoginTemplate)({
        facebookAppId: config_1.FACEBOOK_APP_ID,
        apiEndpoint: `${exports.routes.base}${exports.routes.facebookLogin}`,
        loginEndpoint: `${exports.routes.base}${exports.routes.login}`,
    }));
});
router.post(exports.routes.facebookLogin, (0, validation_middleware_1.validation)(user_validation_1.facebookLoginSchema), async (req, res, next) => {
    try {
        const { data } = await user_service_1.userServices.facebookLogin(req.body.accessToken);
        (0, success_res_1.successRes)({ res, data, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router.patch(exports.routes.confirmEmail, async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        const { data } = await user_service_1.userServices.confirmEmail(email, otp);
        (0, success_res_1.successRes)({ res, data, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router.patch(exports.routes.forgetPass, async (req, res, next) => {
    try {
        const { email } = req.body;
        await user_service_1.userServices.forgetPassSendOtp(email);
        (0, success_res_1.successRes)({
            res,
            message: "otp send to email if exist",
            status: 200,
        });
    }
    catch (err) {
        next(err);
    }
});
router.patch(exports.routes.resetPassword, (0, validation_middleware_1.validation)(user_validation_1.resetPasswordSchema), async (req, res, next) => {
    try {
        const { email, otp, password } = req.body;
        await user_service_1.userServices.resetPassword(email, otp, password);
        (0, success_res_1.successRes)({
            res,
            status: 200,
        });
    }
    catch (err) {
        next(err);
    }
});
router.post(exports.routes.uploadFile, auth_middleware_1.auth, (0, uploadFile_1.uploadFile)({ storageType: uploadFile_1.StorageTypeEnum.MEMORY }).fields([
    { name: "image", maxCount: 1 },
    { name: "images", maxCount: 8 },
]), (0, fileCheck_1.fileCheck)(), async (req, res, next) => {
    try {
        if (!req.user) {
            throw new error_handle_1.BadRequestException("user not found");
        }
        const files = req.files;
        const { data } = await user_service_1.userServices.uploadUserFiles(req.user, files);
        (0, success_res_1.successRes)({ res, data, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router.patch(exports.routes.profileImage, auth_middleware_1.auth, (0, uploadFile_1.uploadFile)({
    storageType: uploadFile_1.StorageTypeEnum.MEMORY,
    allowedMimeTypes: uploadFile_1.imageMimeTypes,
}).single("image"), (0, fileCheck_1.fileCheck)(), async (req, res, next) => {
    try {
        if (!req.file) {
            throw new error_handle_1.BadRequestException("image is required");
        }
        if (!req.user) {
            throw new error_handle_1.BadRequestException("user not found");
        }
        const { data } = await user_service_1.userServices.uploadProfileImage(req.user, req.file);
        (0, success_res_1.successRes)({ res, data, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router.post(exports.routes.resendConfirmEmailOtp, async (req, res, next) => {
    try {
        const { email } = req.body;
        const { data } = await user_service_1.userServices.resendConfirmEmailOtp(email);
        (0, success_res_1.successRes)({
            res,
            data,
            status: 200,
        });
    }
    catch (err) {
        next(err);
    }
});
router.post(exports.routes.logoutFromAllDevices, auth_middleware_1.auth, async (req, res, next) => {
    try {
        const userId = req.user._id;
        await user_service_1.userServices.logoutFromAllDevices(userId);
        (0, success_res_1.successRes)({ res, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router.post(exports.routes.logoutFromOneDevice, auth_middleware_1.auth, async (req, res, next) => {
    try {
        const userId = req.user._id;
        const jti = req.jti;
        await user_service_1.userServices.logout(userId, jti);
        (0, success_res_1.successRes)({ res, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router.post(exports.routes.presigned, async (req, res, next) => {
    try {
        const { filename, ContentType, expiresIn } = req.body;
        const { data } = await user_service_1.userServices.presignerCreate(req.body.filename, req.body.ContentType, req.user?.id);
        (0, success_res_1.successRes)({ res, data, status: 200 });
    }
    catch (err) {
        next(err);
    }
});
router
    .route(exports.routes.sendFriendRequest)
    .post(auth_middleware_1.auth, (0, validation_middleware_1.validation)(user_validation_1.sendFriendRequestSchema), async (req, res) => {
    const { data } = await user_service_1.userServices.sendFriendReq(req.user?._id, req.body.to);
    (0, success_res_1.successRes)({ res, data, status: 200 });
})
    .get(auth_middleware_1.auth, async (req, res) => {
    const { data } = await user_service_1.userServices.listFriendRequests(req.user?._id);
    (0, success_res_1.successRes)({ res, data, status: 200 });
})
    .patch(auth_middleware_1.auth, async (req, res) => {
    const userId = req.user?._id;
    console.log({ userId });
    const { friendReq, status } = req.body;
    const { data } = await user_service_1.userServices.friendRequestResponse(userId, friendReq, status);
    (0, success_res_1.successRes)({ res, data, status: 200 });
});
router.get(exports.routes.listFriends, auth_middleware_1.auth, async (req, res, next) => {
    try {
        const userId = req.user._id;
        const requests = await friendRequest_model_1.friendRequestModel
            .find({
            status: user_types_1.FriendRequestEnum.accepted,
            $or: [{ from: userId }, { to: userId }],
        })
            .populate("from to", "firstname lastname fullname profileImage");
        // return the other person in each request
        const friends = requests.map((r) => r.from._id.toString() === userId.toString() ? r.to : r.from);
        console.log({ friends });
        (0, success_res_1.successRes)({ res, status: 200, data: { friends } });
    }
    catch (err) {
        console.log("list-friends error:", err);
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=user.controller.js.map