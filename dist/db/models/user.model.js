"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userModel = void 0;
const mongoose_1 = require("mongoose");
const user_types_1 = require("../../modules/user/user.types");
const encryption_1 = require("../../utils/security/encryption");
const hash_1 = require("../../utils/security/hash");
const otpSchema = new mongoose_1.Schema({
    code: {
        type: String,
        required: true,
    },
    expireIn: {
        type: Date,
        default: () => new Date(Date.now() + 15 * 60 * 1000),
    },
}, {
    _id: false,
});
const userSchema = new mongoose_1.Schema({
    firstname: {
        type: String,
        required: true,
    },
    lastname: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        unique: true,
        required: true,
    },
    password: {
        type: String,
        required: function () {
            return this.provider == user_types_1.ProviderEnum.system ? true : false;
        },
    },
    phone: {
        type: String,
        set(value) {
            //return "0"
            return (0, encryption_1.encryption)(value);
        },
        get(value) {
            //return "0"
            return (0, encryption_1.decryption)(value);
        },
    },
    age: Number,
    profileImage: {
        type: String,
        // required:true
    },
    gender: {
        type: Number,
        enum: user_types_1.GenderEnum,
    },
    provider: {
        type: Number,
        enum: user_types_1.ProviderEnum,
        default: user_types_1.ProviderEnum.system,
    },
    role: {
        type: Number,
        enum: user_types_1.RoleEnum,
        default: user_types_1.RoleEnum.user,
    },
    bio: String,
    userName: {
        type: String,
        required: function () {
            return this.provider == user_types_1.ProviderEnum.system ? true : false;
        },
        //unique:true
    },
    confirmedAt: {
        type: Date,
    },
    blockedAt: {
        type: Date,
    },
    otp: otpSchema,
    deletedAt: {
        type: Date,
    },
    friends: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "User" }],
}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    optimisticConcurrency: true,
    toJSON: {
        virtuals: true,
        getters: true,
        transform(doc, ret) {
            delete ret.id;
            delete ret.password;
            return ret;
        },
    },
    toObject: {
        virtuals: true,
        getters: true,
        transform(doc, ret) {
            delete ret.id;
            return ret;
        },
    },
    virtuals: {
        fullname: {
            get() {
                return this.firstname + " " + this.lastname;
            },
            set(value) {
                const [firstname, lastname] = value.split(" ");
                if (!firstname || !lastname) {
                    throw new Error("Invalid full name format.");
                }
                this.set("firstname", firstname);
                this.set("lastname", lastname);
            },
        },
    },
});
//Very Important
userSchema.pre(["save", "updateOne", "deleteOne"], { document: true, query: false }, async function () {
    if (this.isNew || this.isModified("password")) {
        // console.log(this.isModified())
        // console.log(this.isDirectModified());
        if (this.password && !this.password.startsWith("$2")) {
            this.password = await (0, hash_1.createHash)(this.password);
        }
    }
});
userSchema.pre(["findOne", "find", "findOneAndUpdate", "findOneAndDelete"], async function () {
    let query = this.getQuery();
    console.log(query);
    query = {
        ...query,
        deletedAt: {
            $exists: false,
        },
    };
    this.setQuery(query);
    console.log(this.getQuery());
});
userSchema.pre("aggregate", async function () {
    console.log(this);
});
exports.userModel = (0, mongoose_1.model)("User", userSchema);
//# sourceMappingURL=user.model.js.map