import { verify, sign, JwtPayload } from "jsonwebtoken";

export function generateToken(userId: number) {
    return sign({ userId }, process.env.SECRET_KEY || "", {
        issuer: "APP",
        algorithm: "HS256",
        expiresIn: 60 * 60 * 24 * 365,
    });
}

export function verifyToken(token: string) {
    try {
        const t = verify(token, process.env.SECRET_KEY || "", {
            issuer: "APP",
            algorithms: ["HS256"],
        });
        if (typeof t !== "object" || typeof t.userId !== "number") return null;
        return t as JwtPayload & {
            userId: number;
        };
    } catch (error) {
        return null;
    }
}
