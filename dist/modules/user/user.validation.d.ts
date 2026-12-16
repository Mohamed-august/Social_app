import { z } from "zod";
import { GenderEnum } from "./user.types";
export declare const signupSchema: {
    body: z.ZodObject<{
        fullname: z.ZodString;
        email: z.ZodEmail;
        phone: z.ZodString;
        password: z.ZodString;
        age: z.ZodOptional<z.ZodNumber>;
        gender: z.ZodEnum<typeof GenderEnum>;
        userName: z.ZodString;
        bio: z.ZodOptional<z.ZodString>;
        confirmPassword: z.ZodString;
    }, z.core.$strict>;
};
export type signupData = z.infer<typeof signupSchema.body>;
export declare const loginSchema: {
    body: z.ZodObject<{
        identifier: z.ZodString;
        password: z.ZodString;
    }, z.core.$strict>;
};
export type loginData = z.infer<typeof loginSchema.body>;
export declare const resetPasswordSchema: {
    body: z.ZodObject<{
        email: z.ZodEmail;
        otp: z.ZodString;
        password: z.ZodString;
        confirmPassword: z.ZodString;
    }, z.core.$strict>;
};
export type resetPasswordData = z.infer<typeof resetPasswordSchema.body>;
export declare const facebookLoginSchema: {
    body: z.ZodObject<{
        accessToken: z.ZodString;
    }, z.core.$strict>;
};
export type facebookLoginData = z.infer<typeof facebookLoginSchema.body>;
export declare const sendFriendRequestSchema: {
    body: z.ZodObject<{
        to: z.ZodString;
    }, z.core.$strict>;
};
export type sendFriendRequestData = z.infer<typeof sendFriendRequestSchema.body>;
//# sourceMappingURL=user.validation.d.ts.map