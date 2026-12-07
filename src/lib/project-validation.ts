import type { ProjectCaseStudy } from './content-types';
import { ApiError } from './api-validation';
import { validateExternalUrl } from './web-address';

export function validateCaseStudy(body: Record<string, unknown>): ProjectCaseStudy {
    const result: ProjectCaseStudy = {};
    if (body.additionalSourceUrls !== undefined) {
        const urls = body.additionalSourceUrls;
        if (!Array.isArray(urls) || urls.length > 10) throw new ApiError(400, 'Provide up to ten additional source URLs.');
        try {
            result.additionalSourceUrls = urls.map(value => {
                const url = validateExternalUrl(value);
                if (!url) throw new Error('Source URLs must not be blank.');
                return url;
            });
        } catch { throw new ApiError(400, 'Additional source URLs must be absolute HTTP or HTTPS addresses.'); }
    }
    for (const key of ['role', 'timeline', 'problem', 'lessons'] as const) {
        const value = body[key];
        if (value === undefined) continue;
        const limit = key === 'role' || key === 'timeline' ? 200 : 10000;
        if (typeof value !== 'string' || value.length > limit) throw new ApiError(400, `Invalid ${key}. Maximum ${limit} characters.`);
        result[key] = value.trim();
    }
    for (const key of ['decisions', 'outcomes'] as const) {
        const value = body[key];
        if (value === undefined) continue;
        if (!Array.isArray(value) || value.length > 30 || value.some(line => typeof line !== 'string' || !line.trim() || line.length > 2000)) {
            throw new ApiError(400, `${key} must contain up to 30 nonempty statements of at most 2000 characters.`);
        }
        result[key] = value.map(line => line.trim());
    }
    if (body.featured !== undefined) {
        if (typeof body.featured !== 'boolean') throw new ApiError(400, 'Featured must be true or false.');
        result.featured = body.featured;
    }
    if (body.featuredOrder !== undefined) {
        if (typeof body.featuredOrder !== 'number' || !Number.isInteger(body.featuredOrder) || body.featuredOrder < 0 || body.featuredOrder > 999) {
            throw new ApiError(400, 'Featured order must be a whole number from 0 to 999.');
        }
        result.featuredOrder = body.featuredOrder;
    }
    return result;
}

