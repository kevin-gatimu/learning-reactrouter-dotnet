/**
 * Route constants and configuration
 *
 * Single source of truth for all route paths in the application.
 * Never hardcode route strings - always use these constants.
 */

export const ROUTES = {
    // Public routes
    PUBLIC: {
        LOGIN: '/login',
        REGISTER: '/register',
        FORGOT_PASSWORD: '/forgot-password',
        RESET_PASSWORD: '/reset-password/:token',
    },

    // Protected routes
    DASHBOARD: '/',
    HOME: '/',

    // Sites
    SITES: {
        ROOT: '/sites',
        LIST: '/sites',
        DETAILS: '/sites/:siteId',
        EDIT: '/sites/:siteId/edit',
        ALARMS: '/sites/:siteId/alarms',
        CALL_LISTS: '/sites/:siteId/call-lists',
    },

    // Users
    USERS: {
        ROOT: '/users',
        LIST: '/users',
        DETAILS: '/users/:userId',
        ADD: '/users/add',
        EDIT: '/users/:userId/edit',
    },

    // Settings
    SETTINGS: {
        ROOT: '/settings',
        PROFILE: '/settings/profile',
        SECURITY: '/settings/security',
        NOTIFICATIONS: '/settings/notifications',
    },

    // Error pages
    NOT_FOUND: '/404',
    UNAUTHORIZED: '/401',
    FORBIDDEN: '/403',
    SERVER_ERROR: '/500',
} as const;

/**
 * Helper to build URLs with route parameters
 */
export const buildUrl = (
    path: string,
    params?: Record<string, string>,
    query?: Record<string, string>
): string => {
    let url = path;

    // Replace route params
    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            url = url.replace(`:${key}`, value);
        });
    }

    // Add query params
    if (query) {
        const searchParams = new URLSearchParams(query);
        url = `${url}?${searchParams.toString()}`;
    }

    return url;
};
