import { isFunction, FRAMEWORK_EVENTS } from '../helpers.js';

class Router {

    constructor() {
        this.routes = [];

        this.beforeEachHook = null;
        this.afterEachHook  = null;
        this.currentPath = null;
    }


    route(path, handler) {
        if (!isFunction(handler)) {
            throw new Error('Route handler must be a function');
        }

        this.routes.push({ path, handler });
        return this;
    }



    navigate(path) {
        // Update the browser URL 
        window.location.hash = path;
        this.handleRouteChange();
    }


    

    start() {
       
        window.addEventListener('hashchange', () => {
            this.handleRouteChange();
        });

        this.handleRouteChange();
    }



    
    handleRouteChange() {
       
        const hash = window.location.hash;
        const path = hash ? hash.slice(1) : '/'; // remove the '#'

        if (path === this.currentPath) return;

        const previousPath  = this.currentPath;
        this.currentPath    = path;

        if (this.beforeEachHook) {
            this.beforeEachHook(path, previousPath);
        }

        const matched = this.matchRoute(path);

        if (matched) {
            matched.handler(matched.params);
        } else {
            // No match found — try the '/' fallback
            const fallback = this.routes.find(r => r.path === '/');
            if (fallback) fallback.handler({});
        }

        if (this.afterEachHook) {
            this.afterEachHook(path, previousPath);
        }

        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent(FRAMEWORK_EVENTS.ROUTE_CHANGED, {
                detail: { path, previousPath }
            }));
        }
    }



    matchRoute(path) {
        for (const route of this.routes) {
            const params = this.extractParams(route.path, path);

            if (params !== null) {
                return { handler: route.handler, params };
            }
        }
        return null; 
    }



    extractParams(routePath, currentPath) {
        const routeParts   = routePath.split('/');
        const currentParts = currentPath.split('/');

        // Different number of segments = no match
        if (routeParts.length !== currentParts.length) return null;

        const params = {};

        for (let i = 0; i < routeParts.length; i++) {
            const routePart   = routeParts[i];
            const currentPart = currentParts[i];

            if (routePart.startsWith(':')) {
                
                const paramName = routePart.slice(1);
                params[paramName] = currentPart;
            } else if (routePart !== currentPart) {
                // Static segment doesn't match — no match
                return null;
            }
        }

        return params;
    }


    beforeEach(hook) {
        if (!isFunction(hook)) throw new Error('beforeEach expects a function');
        this.beforeEachHook = hook;
        return this;
    }

    afterEach(hook) {
        if (!isFunction(hook)) throw new Error('afterEach expects a function');
        this.afterEachHook = hook;
        return this;
    }



    isActive(path) {
        return this.currentPath === path;
    }
}


const router = new Router();


export const route      = (path, handler) => router.route(path, handler);
export const navigate   = (path)          => router.navigate(path);
export const start      = ()              => router.start();
export const isActive   = (path)          => router.isActive(path);
export const beforeEach = (hook)          => router.beforeEach(hook);
export const afterEach  = (hook)          => router.afterEach(hook);

export { Router, router };
export default router;
