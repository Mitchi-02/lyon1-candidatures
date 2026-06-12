export default class GlobalError extends Error {
    constructor(
        public message: string = "Something went wrong",
        public status: number = 500,
        public errors: unknown = null
    ) {
        super(message);
        this.name = "GlobalError";
        this.status = status;
        this.errors = errors;
        Error.captureStackTrace(this, this.constructor);
    }
}
