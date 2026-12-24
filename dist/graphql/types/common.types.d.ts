export interface PaginationArgs {
    page?: number | undefined;
    limit?: number | undefined;
}
export interface GraphQLResponse<T = unknown> {
    message: string;
    statusCode: number;
    data?: T | undefined;
}
//# sourceMappingURL=common.types.d.ts.map