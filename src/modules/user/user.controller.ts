import { Router } from "express";
import { userServices } from "./user.service";
import { successRes } from "../../utils/success.res";
import { auth, authorization } from "../../middlewares/auth.middleware";
import {
  imageMimeTypes,
  StorageTypeEnum,
  uploadFile,
} from "../../utils/multer/uploadFile";
import { FriendRequestEnum, HUser, RoleEnum } from "./user.types";
import { BadRequestException } from "../../utils/error.handle";
import { validation } from "../../middlewares/validation.middleware";
import {
  facebookLoginSchema,
  resetPasswordSchema,
  sendFriendRequestSchema,
  signupSchema,
} from "./user.validation";
import { facebookLoginTemplate } from "../../utils/templates/facebookLoginTemplate";
import { FACEBOOK_APP_ID } from "../../config/config";
import { Types } from "mongoose";
import { fileCheck } from "../../utils/multer/fileCheck";
import { userModel } from "../../db/models/user.model";
import { friendRequestModel } from "../../db/models/friendRequest.model";

const router = Router();

export const routes = {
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

router.post(routes.signup, validation(signupSchema), async (req, res, next) => {
  try {
    const { body } = req;
    const { data } = await userServices.signupService(body);
    successRes({ res, data, status: 201 });
  } catch (err) {
    next(err);
  }
});

router.post(routes.login, async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const { data } = await userServices.loginService({ identifier, password });
    successRes({ res, data, status: 200 });
  } catch (err) {
    next(err);
  }
});

router.get(
  routes.profile,
  auth,
  authorization(RoleEnum.user),
  async (req, res, next) => {
    try {
      const user = req.user;
      successRes({
        res,
        status: 200,
        data: { user: user as Object },
      });
      return { data: { user } };
    } catch (err) {
      next(err);
    }
  },
);

router.post(routes.refreshToken, async (req, res, next) => {
  try {
    const authorizationHeader = req.headers.authorization;
    const { data } = await userServices.refreshToken({
      authorization: authorizationHeader,
    });
    successRes({
      res,
      data,
      status: 200,
    });
  } catch (err) {
    next(err);
  }
});

router.post(routes.googleSignup, async (req, res, next) => {
  try {
    const { data } = await userServices.googleLogin(req.body.idToken);
    successRes({ res, data, status: 200 });
  } catch (err) {
    next(err);
  }
});

router.get(routes.facebookLogin, (req, res) => {
  res
    .status(200)
    .type("html")
    .send(
      facebookLoginTemplate({
        facebookAppId: FACEBOOK_APP_ID,
        apiEndpoint: `${routes.base}${routes.facebookLogin}`,
        loginEndpoint: `${routes.base}${routes.login}`,
      }),
    );
});

router.post(
  routes.facebookLogin,
  validation(facebookLoginSchema),
  async (req, res, next) => {
    try {
      const { data } = await userServices.facebookLogin(req.body.accessToken);
      successRes({ res, data, status: 200 });
    } catch (err) {
      next(err);
    }
  },
);

router.patch(routes.confirmEmail, async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const { data } = await userServices.confirmEmail(email, otp);
    successRes({ res, data, status: 200 });
  } catch (err) {
    next(err);
  }
});

router.patch(routes.forgetPass, async (req, res, next) => {
  try {
    const { email } = req.body;
    await userServices.forgetPassSendOtp(email);
    successRes({
      res,
      message: "otp send to email if exist",
      status: 200,
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  routes.resetPassword,
  validation(resetPasswordSchema),
  async (req, res, next) => {
    try {
      const { email, otp, password } = req.body;
      await userServices.resetPassword(email, otp, password);
      successRes({
        res,
        status: 200,
      });
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  routes.uploadFile,
  auth,
  uploadFile({ storageType: StorageTypeEnum.MEMORY }).fields([
    { name: "image", maxCount: 1 },
    { name: "images", maxCount: 8 },
  ]),
  fileCheck(),
  async (req, res, next) => {
    try {
      if (!req.user) {
        throw new BadRequestException("user not found");
      }
      const files = req.files as
        | { [fieldname: string]: Express.Multer.File[] }
        | undefined;
      const { data } = await userServices.uploadUserFiles(
        req.user as HUser,
        files,
      );
      successRes({ res, data, status: 200 });
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  routes.profileImage,
  auth,
  uploadFile({
    storageType: StorageTypeEnum.MEMORY,
    allowedMimeTypes: imageMimeTypes,
  }).single("image"),
  fileCheck(),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new BadRequestException("image is required");
      }
      if (!req.user) {
        throw new BadRequestException("user not found");
      }
      const { data } = await userServices.uploadProfileImage(
        req.user as HUser,
        req.file,
      );
      successRes({ res, data, status: 200 });
    } catch (err) {
      next(err);
    }
  },
);

router.post(routes.resendConfirmEmailOtp, async (req, res, next) => {
  try {
    const { email } = req.body;
    const { data } = await userServices.resendConfirmEmailOtp(email);
    successRes({
      res,
      data,
      status: 200,
    });
  } catch (err) {
    next(err);
  }
});

router.post(routes.logoutFromAllDevices, auth, async (req, res, next) => {
  try {
    const userId = req.user!._id;
    await userServices.logoutFromAllDevices(userId);
    successRes({ res, status: 200 });
  } catch (err) {
    next(err);
  }
});

router.post(routes.logoutFromOneDevice, auth, async (req, res, next) => {
  try {
    const userId = req.user!._id;
    const jti = req.jti!;
    await userServices.logout(userId, jti);
    successRes({ res, status: 200 });
  } catch (err) {
    next(err);
  }
});

router.post(routes.presigned, async (req, res, next) => {
  try {
    const { filename, ContentType, expiresIn } = req.body;
    const { data } = await userServices.presignerCreate(
      req.body.filename,
      req.body.ContentType,
      req.user?.id as string,
    );
    successRes({ res, data, status: 200 });
  } catch (err) {
    next(err);
  }
});

router
  .route(routes.sendFriendRequest)
  .post(auth, validation(sendFriendRequestSchema), async (req, res) => {
    const { data } = await userServices.sendFriendReq(
      req.user?._id as Types.ObjectId,
      req.body.to,
    );

    successRes({ res, data, status: 200 });
  })
  .get(auth, async (req, res) => {
    const { data } = await userServices.listFriendRequests(
      req.user?._id as Types.ObjectId,
    );

    successRes({ res, data, status: 200 });
  })
  .patch(auth, async (req, res) => {
    const userId = req.user?._id as Types.ObjectId;
    console.log({ userId });

    const { friendReq, status } = req.body;
    const { data } = await userServices.friendRequestResponse(
      userId,
      friendReq,
      status,
    );
    successRes({ res, data, status: 200 });
  });

router.get(routes.listFriends, auth, async (req, res, next) => {
  try {
    const userId = req.user!._id;

    const requests = await friendRequestModel
      .find({
        status: FriendRequestEnum.accepted,
        $or: [{ from: userId }, { to: userId }],
      })
      .populate("from to", "firstname lastname fullname profileImage");

    // return the other person in each request
    const friends = requests.map((r: any) =>
      r.from._id.toString() === userId.toString() ? r.to : r.from,
    );

    console.log({ friends });

    successRes({ res, status: 200, data: { friends } });
  } catch (err) {
    console.log("list-friends error:", err);
    next(err);
  }
});
export default router;
