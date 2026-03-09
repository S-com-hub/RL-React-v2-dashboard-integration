
export interface ListWithPaginationModel {
    items: any[],
    currentPage: number,
    totalPages: number,
    isLoading: boolean,
    totalCount:number
}