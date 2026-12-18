export interface CommentGraphQLType {
    _id: string;
    content: string;
    postId: string;
    authorId: string;
    createdAt?: Date | undefined;
}
