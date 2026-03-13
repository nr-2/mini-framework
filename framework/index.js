export {
    generateId,
    deepClone,
    isFunction,
    isString,
    isArray,
    isObject,
    NODE_TYPES,
    FRAMEWORK_EVENTS
} from './helpers.js';



export {
    store,       
    StateStore    
} from './core/state.js';



export {
    on,           
    off,          
    onClick,
    onInput,    
    onChange,     
    onKeydown,    
    eventManager  
} from './core/events.js';



export {
    createElement,    // create a virtual DOM element
    createTextNode,   // create a virtual text node
    createDOMElement, // turn a virtual node into a real DOM element
    render,           // first render — clears container and renders fresh
    renderWithDiff,   // smart render — diffs old vs new, patches only changes
    h                 // shorthand helpers: h.div, h.button, h.input...
} from './core/dom.js';


export {
    route,       // define a route: route('/active', handler)
    navigate,    // go to a URL: navigate('/active')
    start,       // start the router — call once at app init
    isActive,    // check if a path is current: isActive('/active')
    beforeEach,  // hook that runs before every route change
    afterEach,   // hook that runs after every route change
    router       // the instance — for advanced use
} from './core/router.js';
