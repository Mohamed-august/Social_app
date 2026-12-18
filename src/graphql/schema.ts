import { userFields } from "../modules/user/graphql/user.fields";
import { postFields } from "../modules/post/graphql/post.fields";
import { commentFields } from "../modules/comment/graphql/comment.fields";

export const rootQueryFields = {
    ...userFields.queries,
    ...postFields.queries,
    ...commentFields.queries,
};

export const rootMutationFields = {
    ...userFields.mutations,
    ...postFields.mutations,
    ...commentFields.mutations,
};
