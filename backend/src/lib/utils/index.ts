export function getPaginationOffset(page: number, page_size: number): number {
    return (page - 1) * page_size;
}
