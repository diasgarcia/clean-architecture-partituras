export abstract class DomainError extends Error {
  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class DomainValidationError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}

export class EntityNotFoundError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}

export class DomainConflictError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
