import ApiError from "../utils/ApiError.js";

export const validateRequest = (schema) => {
    return (req, res, next) => {
        // Validate the request body against the provided schema
        const { error } = schema.validate(req.body, { abortEarly: false });
        if (error) {
            throw new ApiError(400, `Validation Failure: ${error.details.map((d) => d.message).join(", ")}`);
        }
        if (req.body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email)) {
            throw new ApiError(400, "Validation Failure: Invalid structured email parameters");
        }
        
        if (req.body.password !== undefined && req.body.password.length < 6) {
            throw new ApiError(400, "Validation Failure: Password parameters must exceed 6 indices");
        }
        
        next();
    };
};