import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

if (!process.env.JWT_SECRET && process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set in production");
}

export interface TokenPayload{
    id : string;
    email : string;
}

export function signToken(payload : TokenPayload){
    return jwt.sign(payload, JWT_SECRET, {expiresIn : '1h'});
}

export function verifyToken(token : string): TokenPayload | null{
    try{
        return jwt.verify(token, JWT_SECRET) as TokenPayload;
    }catch{
        return null;
    }
}

