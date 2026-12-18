export interface PostGraphQLType {
    _id: string;
    title: string;
    content: string;
    authorId: string;
    createdAt?: Date | undefined;
}
