export class User {
  constructor(
    readonly id: string,
    readonly name: string,
    readonly balanceInCents: number,
    readonly email?: string,
    readonly phone?: string,
  ) {}
}
