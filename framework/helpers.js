// type 

export const NODE_TYPES = {
    ELEMENT: 'element',
    TEXT: 'text',
    COMPONENT: 'component',
}

export const FRAMEWORK_EVENTS = {
    STATE_CHANGED: 'fw:state-changed',
    ROUTE_CHANGED: 'fw:route-changed'
};


let counter = 0;

export function generateId(prefix = 'id') {
    counter += 1;
    return `${prefix}-${ counter}`;
}


export function deepClone(value) {
    if (value === null || value === undefined) return value;
    if (typeof value !== 'object') return value;

    if (Array.isArray(value)) {
        return value.map(item => deepClone(item));
    }
    const cloned = {};
    for (const key in value) {
        if (Object.prototype.hasOwnProperty.call(value, key)) {
            cloned[key] = deepClone(value[key]); 
        }
    }
    return cloned;
}


//type checker 

export function isFunction(val) {
    return typeof val === 'function';
}


export function isString(val) {
    return typeof val === 'string';
}


export function isArray(val) {
    return Array.isArray(val);
}

export function isObject(val) {
    return val !== null && typeof val === 'object' && !Array.isArray(val);
}

