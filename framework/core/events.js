import { isFunction } from '../helpers.js';

class EventManager{

    constructor(){

        this.delegatedListeners = new Map();
        this.setupDelegation();

    }

        setupDelegation() {

            const events = ['click', 'input', 'change', 'keydown', 'keyup', 'submit'];
            events.forEach(eventType => {
                document.addEventListener(eventType, (event) => {
                this.handleDelegatedEvent(eventType, event);
                }, true); // use capture phase to catch events before they reach targets
                });

        }

        
    handleDelegatedEvent(eventType, originalEvent) {
        const target = originalEvent.target; 

        const listenersForType = this.delegatedListeners.get(eventType);
        if (!listenersForType) return; 

        listenersForType.forEach((callback, selector) => {
  
            if (target.matches(selector) || target.closest(selector)) {
                const enhancedEvent = this.createEnhancedEvent(originalEvent);
                callback(enhancedEvent);
            }
        });
    }



        createEnhancedEvent(originalEvent) {
        return {
            target:        originalEvent.target,
            currentTarget: originalEvent.currentTarget,
            type:          originalEvent.type,

            key:     originalEvent.key,
            keyCode: originalEvent.keyCode,
            code:    originalEvent.code,

            ctrlKey:  originalEvent.ctrlKey,
            shiftKey: originalEvent.shiftKey,
            altKey:   originalEvent.altKey,
            metaKey:  originalEvent.metaKey,

            preventDefault() {
                originalEvent.preventDefault();
            },
            stopPropagation() {
                originalEvent.stopPropagation();
            },

        
            getData(key) {
                return originalEvent.target.dataset[key];
            },


            closest(selector) {
                return originalEvent.target.closest(selector);
            },

            framework:  'mini-framework',
            timestamp:  Date.now()
        };
    }


       on(eventType, selector, callback) {
        if (!isFunction(callback)) {
            throw new Error('callback must be a function');
        }

        if (!this.delegatedListeners.has(eventType)) {
            this.delegatedListeners.set(eventType, new Map());
        }

        this.delegatedListeners.get(eventType).set(selector, callback);
        return () => this.off(eventType, selector);
    }
        off(eventType, selector) {
        if (this.delegatedListeners.has(eventType)) {
            this.delegatedListeners.get(eventType).delete(selector);
        }
    }


}


const eventManager = new EventManager();


export const on  = (eventType, selector, callback) => eventManager.on(eventType, selector, callback);
export const off = (eventType, selector) => eventManager.off(eventType, selector);


export const onClick   = (selector, callback) => on('click',   selector, callback);
export const onInput   = (selector, callback) => on('input',   selector, callback);
export const onChange  = (selector, callback) => on('change',  selector, callback);
export const onKeydown = (selector, callback) => on('keydown', selector, callback);
export const onSubmit  = (selector, callback) => on('submit',  selector, callback);


export { EventManager, eventManager };
export default eventManager;