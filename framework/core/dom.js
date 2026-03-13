
import { isString, isArray, NODE_TYPES, generateId } from '../helpers.js';

export function createElement(tag, attrs = {}, children = []) {
    return {
        type:     NODE_TYPES.ELEMENT,
        tag:      tag,
        attrs:    attrs || {},
        children: normalizeChildren(children),
        id:       generateId('vdom')
    };
}



export function createTextNode(text) {
    return {
        type: NODE_TYPES.TEXT,
        text: String(text),
        id:   generateId('text')
    };
}



// Strings become text nodes, nulls get filtered out.

function normalizeChildren(children) {
    if (children === null || children === undefined) return [];
    if (isString(children)) return [createTextNode(children)];
    if (!isArray(children)) return [children];

    return children
        .filter(child => child !== null && child !== undefined)
        .map(child => {
            if (isString(child)) return createTextNode(child);
            return child;
        });
}

// Handles special cases like className, boolean attrs, data

function setAttributes(element, attrs) {
    Object.keys(attrs).forEach(key => {
        const value = attrs[key];

        if (value === null || value === undefined || value === '') return;

        if (key === 'className' || key === 'class') {
            element.className = value;
        } else if (key === 'htmlFor') {
            element.htmlFor = value;
        } else if (key === 'checked') {
            element.checked = value === 'true' || value === true;
        } else if (key === 'style' && typeof value === 'string') {
            element.style.cssText = value;
        } else if (key.startsWith('data-')) {
            element.setAttribute(key, value);
        } else if (typeof value === 'boolean') {
            if (value) element.setAttribute(key, '');
        } else {
            element.setAttribute(key, value);
        }
    });
}


// JS objects become real HTML elements.

export function createDOMElement(vNode) {
    if (!vNode) return null;

    // Text node — just a plain text node in the DOM
    if (vNode.type === NODE_TYPES.TEXT) {
        return document.createTextNode(vNode.text);
    }

    // Element node — create the tag, set attrs, add children
    if (vNode.type === NODE_TYPES.ELEMENT) {
        const element = document.createElement(vNode.tag);

        // Set all attributes
        setAttributes(element, vNode.attrs);

        // Recursively create and append children
        vNode.children.forEach(child => {
            const childElement = createDOMElement(child);
            if (childElement) element.appendChild(childElement);
        });

        return element;
    }

    return null;
}


export function render(vNode, container) {
    container.innerHTML = '';
    const domElement = createDOMElement(vNode);
    if (domElement) container.appendChild(domElement);
}


function diff(oldVNode, newVNode) {
    const patches = [];

    // Completely different node type or tag — replace entirely
    if (
        !oldVNode ||
        !newVNode ||
        oldVNode.type !== newVNode.type ||
        oldVNode.tag  !== newVNode.tag
    ) {
        patches.push({ type: 'REPLACE', newNode: newVNode });
        return patches;
    }

    // Text node — check if text content changed
    if (oldVNode.type === NODE_TYPES.TEXT) {
        if (oldVNode.text !== newVNode.text) {
            patches.push({ type: 'TEXT_CHANGE', text: newVNode.text });
        }
        return patches;
    }

    // Check if attributes changed
    const attrPatches = diffAttributes(oldVNode.attrs, newVNode.attrs);
    if (attrPatches.length > 0) {
        patches.push({ type: 'ATTRS', attrs: attrPatches });
    }

    // Check if children changed
    const childPatches = diffChildren(oldVNode.children, newVNode.children);
    if (childPatches.length > 0) {
        patches.push({ type: 'CHILDREN', patches: childPatches });
    }

    return patches;
}



// Compares old and new attributes and returns what changed

function diffAttributes(oldAttrs, newAttrs) {
    const patches = [];

    // Removed or changed attributes
    Object.keys(oldAttrs).forEach(key => {
        if (!(key in newAttrs)) {
            patches.push({ type: 'REMOVE_ATTR', key });
        } else if (oldAttrs[key] !== newAttrs[key]) {
            patches.push({ type: 'SET_ATTR', key, value: newAttrs[key] });
        }
    });

    // New attributes
    Object.keys(newAttrs).forEach(key => {
        if (!(key in oldAttrs)) {
            patches.push({ type: 'SET_ATTR', key, value: newAttrs[key] });
        }
    });

    return patches;
}


function diffChildren(oldChildren, newChildren) {
    const patches = [];
    const maxLength = Math.max(oldChildren.length, newChildren.length);

    for (let i = 0; i < maxLength; i++) {
        const oldChild = oldChildren[i];
        const newChild = newChildren[i];

        if (!oldChild && newChild) {
            // New child was added
            patches.push({ type: 'ADD_CHILD', index: i, node: newChild });
        } else if (oldChild && !newChild) {
            // Child was removed
            patches.push({ type: 'REMOVE_CHILD', index: i });
        } else if (oldChild && newChild) {
            // Child might have changed — diff recursively
            const childPatches = diff(oldChild, newChild);
            if (childPatches.length > 0) {
                patches.push({ type: 'PATCH_CHILD', index: i, patches: childPatches });
            }
        }
    }

    return patches;
}


function patch(domNode, patches) {
    patches.forEach(p => {
        switch (p.type) {

            case 'REPLACE':
                const newElement = createDOMElement(p.newNode);
                if (domNode.parentNode && newElement) {
                    domNode.parentNode.replaceChild(newElement, domNode);
                }
                break;

            case 'TEXT_CHANGE':
                domNode.textContent = p.text;
                break;

            case 'ATTRS':
                applyAttributePatches(domNode, p.attrs);
                break;

            case 'CHILDREN':
                applyChildPatches(domNode, p.patches);
                break;
        }
    });
}


function applyAttributePatches(domNode, attrPatches) {
    attrPatches.forEach(p => {
        switch (p.type) {
            case 'SET_ATTR':
                if (p.key === 'className' || p.key === 'class') {
                    domNode.className = p.value;
                } else {
                    domNode.setAttribute(p.key, p.value);
                }
                break;
            case 'REMOVE_ATTR':
                domNode.removeAttribute(p.key);
                break;
        }
    });
}



function applyChildPatches(domNode, childPatches) {
    childPatches.forEach(p => {
        switch (p.type) {
            case 'ADD_CHILD':
                const newChild = createDOMElement(p.node);
                if (newChild) domNode.appendChild(newChild);
                break;

            case 'REMOVE_CHILD':
                if (domNode.childNodes[p.index]) {
                    domNode.removeChild(domNode.childNodes[p.index]);
                }
                break;

            case 'PATCH_CHILD':
                if (domNode.childNodes[p.index]) {
                    patch(domNode.childNodes[p.index], p.patches);
                }
                break;
        }
    });
}



export function renderWithDiff(newVNode, oldVNode, container) {
    if (!oldVNode) {
        return render(newVNode, container);
    }

    const patches = diff(oldVNode, newVNode);
    if (patches.length > 0) {
        patch(container.firstChild, patches);
    }
}




export const h = {
    div:     (attrs, children) => createElement('div',     attrs, children),
    span:    (attrs, children) => createElement('span',    attrs, children),
    button:  (attrs, children) => createElement('button',  attrs, children),
    input:   (attrs, children) => createElement('input',   attrs, children),
    ul:      (attrs, children) => createElement('ul',      attrs, children),
    li:      (attrs, children) => createElement('li',      attrs, children),
    h1:      (attrs, children) => createElement('h1',      attrs, children),
    h2:      (attrs, children) => createElement('h2',      attrs, children),
    p:       (attrs, children) => createElement('p',       attrs, children),
    form:    (attrs, children) => createElement('form',    attrs, children),
    label:   (attrs, children) => createElement('label',   attrs, children),
    section: (attrs, children) => createElement('section', attrs, children),
    header:  (attrs, children) => createElement('header',  attrs, children),
    footer:  (attrs, children) => createElement('footer',  attrs, children),
    a:       (attrs, children) => createElement('a',       attrs, children),
};