import { model, Schema, type HydratedDocument } from "mongoose";
import {
  GenderEnum,
  ProviderEnum,
  RoleEnum,
  type IUser,
  type IOtp,
} from "../../modules/user/user.types";
import { decryption, encryption } from "../../utils/security/encryption";
import { createHash } from "../../utils/security/hash";

const otpSchema = new Schema<IOtp>(
  {
    code: {
      type: String,
      required: true,
    },
    expireIn: {
      type: Date,
      default: () => new Date(Date.now() + 15 * 60 * 1000),
    },
  },
  {
    _id: false,
  },
);

const userSchema = new Schema<IUser>(
  {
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
      required: function (this: IUser) {
        return this.provider == ProviderEnum.system ? true : false;
      },
    },
    phone: {
      type: String,
      set(value: string) {
        //return "0"
        return encryption(value);
      },
      get(value: string) {
        //return "0"
        return decryption(value);
      },
    },
    age: Number,
    profileImage: {
      type: String,
      // required:true
    },
    gender: {
      type: Number,
      enum: GenderEnum,
    },
    provider: {
      type: Number,
      enum: ProviderEnum,
      default: ProviderEnum.system,
    },
    role: {
      type: Number,
      enum: RoleEnum,
      default: RoleEnum.user,
    },
    bio: String,
    userName: {
      type: String,
      required: function (this: IUser) {
        return this.provider == ProviderEnum.system ? true : false;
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
    friends: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    optimisticConcurrency: true,
    toJSON: {
      virtuals: true,
      getters: true,
      transform(doc, ret) {
        delete (ret as IUser & { id?: string }).id;
        delete ret.password;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      getters: true,
      transform(doc, ret) {
        delete (ret as IUser & { id?: string }).id;
        return ret;
      },
    },
    virtuals: {
      fullname: {
        get(this: IUser) {
          return this.firstname + " " + this.lastname;
        },
        set(this: HydratedDocument<IUser>, value: string) {
          const [firstname, lastname] = value.split(" ");
          if (!firstname || !lastname) {
            throw new Error("Invalid full name format.");
          }
          this.set("firstname", firstname);
          this.set("lastname", lastname);
        },
      },
    },
  },
);
//Very Important
userSchema.pre(
  ["save", "updateOne", "deleteOne"],
  { document: true, query: false },
  async function (this) {
    if (this.isNew || this.isModified("password")) {
      // console.log(this.isModified())
      // console.log(this.isDirectModified());

      if (this.password && !this.password.startsWith("$2")) {
        this.password = await createHash(this.password);
      }
    }
  },
);

userSchema.pre(
  ["findOne", "find", "findOneAndUpdate", "findOneAndDelete"],
  async function (this) {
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
  },
);

userSchema.pre("aggregate", async function (this) {
  console.log(this);
});
export const userModel = model<IUser>("User", userSchema);
