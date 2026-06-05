export type PaginationProps= {
      page: number;
      hasNextPage: boolean;
      handleChangePageNumber: (newPage: number) => void;
       totalClient:number;
       PageSize:number
}