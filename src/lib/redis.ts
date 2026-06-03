import { Redis } from "@upstash/redis"

const url = process.env.UPSTASH_REDIS_REST_URL
const token = process.env.UPSTASH_REDIS_REST_TOKEN

if (!url || !token) {
    throw new Error(
        "Missing Upstash Redis config: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN"
    )
}

export const redis = new Redis({ url, token })
