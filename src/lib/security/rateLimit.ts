import { NextRequest } from 'next/server';

const rateLimitMap = new Map();

export const rateLimit = (request: NextRequest, limit: number = 10, windowMs: number = 60000) => {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
    const now = Date.now();
    const windowStart = now - windowMs;

    
    const requests = (rateLimitMap.get(ip) || []).filter((time: number) => time > windowStart);

    if (requests.length >= limit) {
        return false;
    }

    requests.push(now);
    rateLimitMap.set(ip, requests);
    return true;
};