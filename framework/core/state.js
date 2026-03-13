import { deepClone, isFunction, FRAMEWORK_EVENTS } from '../helpers.js';



class StateStore {
    constructor(initialState = {}) {
        this.state = initialState;
        this.subscribers = [];
    }

    getState() {
        return deepClone(this.state);
    }

    setState(newState) {
        this.state = { ...this.state, ...newState };
        this.notify();

        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent(FRAMEWORK_EVENTS.STATE_CHANGED,
                 { detail: { newState: this.state }    }
                ));}
        }




    subscribe(callback) {
         if (!isFunction(callback)) {
            throw new Error('subscribe expects a function');
        }
         this.subscribers.push(callback);
         
          return () => {
            const index = this.subscribers.indexOf(callback);
            if (index > -1) {
                this.subscribers.splice(index, 1);
            }
        };


    }

    notify() {
        this.subscribers.forEach(callback => {
            callback(this.state);
        });
    }


}


const store = new StateStore({
       todos:     [],   
    filter:    'all', 
    editingId: null   // my previous code had this as null, but it should be null to indicate no item is being edited

});

export { store, StateStore };
export default store;