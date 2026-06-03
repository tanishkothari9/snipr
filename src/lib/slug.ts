import Hashids from "hashids"
const base62chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

export function encodeBase62(num : number) : string{
    if(num === 0) return base62chars[0]
    let slug = ''
    while(num > 0){
        const remainder = num % 62
        num = Math.floor(num / 62)
        slug = base62chars[remainder] + slug
    }
    return slug
}


if (!process.env.HASHIDS_SALT && process.env.NODE_ENV === "production") {
    throw new Error("HASHIDS_SALT must be set in production");
}

const hashids = new Hashids(process.env.HASHIDS_SALT || "dev_only_salt", 6, base62chars);

export function encodeToSlug(id : number) : string{
    return hashids.encode(id);
}

