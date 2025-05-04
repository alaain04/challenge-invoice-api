export abstract class PaginatedResponse<T> {
  constructor(
    private readonly data: T[],
    private readonly total: number,
    private readonly page: number,
  ) {}
}
