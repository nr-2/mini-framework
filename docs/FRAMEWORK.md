**Overview**
- **Framework:**: A tiny, dependency-free client framework for building apps with a virtual DOM, centralized state, routing, and delegated events.
- **Location:**: The implementation lives in [framework/index.js](framework/index.js#L1).

**Features**
- **Virtual DOM:**: Create lightweight JS objects that describe the DOM and render them to actual HTML using a minimal diff/patch algorithm.
- **State management:**: A simple `StateStore` and a global `store` for app-wide state, getters, setters and subscriptions.
- **Routing:**: Hash-based routing with `route()`, `navigate()` and `start()` helpers plus before/after hooks.
- **Event Delegation:**: Centralized delegated event handling with a simpler API (`on`, `onClick`, `onInput`, etc.) that avoids attaching many `addEventListener` handlers.

**Why this design?**
- The framework treats the DOM as data: build a JS tree (virtual DOM), then render it. This makes updates predictable and easier to reason about.
- Centralized state makes it trivial for multiple parts of the app (and different routes) to share and react to data changes.
- Event delegation reduces listener count and works well with dynamic content created by the virtual DOM.

**Quick API Reference**
- `createElement(tag, attrs, children)` — build a virtual element. Use `h` helpers for common tags (`h.div`, `h.input`, ...).
- `createTextNode(text)` — create a virtual text node.
- `createDOMElement(vNode)` — convert a virtual node into a real DOM node.
- `render(vNode, container)` — initial render (clears container and paints fresh).
- `renderWithDiff(newVNode, oldVNode, container)` — diff-based update that patches only changed parts.
- `store.getState()` / `store.setState(obj)` / `store.subscribe(fn)` — state API.
- `route(path, handler)` / `navigate(path)` / `start()` — routing API.
- `on(eventType, selector, callback)` and shorthand `onClick(selector, cb)`, `onInput`, `onChange`, `onKeydown`, `onSubmit` — event system.

**Code Examples**

- Create an element

```js
import { createElement } from '../framework/index.js';

const v = createElement('div', { class: 'card' }, [
  createElement('h1', {}, 'Title'),
  createElement('p', {}, 'A paragraph')
]);
```

- Using `h` shorthand and nesting elements

```js
import { h, render } from '../framework/index.js';

const v = h.div({ class: 'container' }, [
  h.h1({}, 'Todos'),
  h.ul({}, [
    h.li({}, 'First'),
    h.li({}, 'Second')
  ])
]);

const root = document.getElementById('root');
render(v, root);
```

- Adding attributes

```js
// Attributes can be boolean, strings, data-*, style strings, etc.
const input = h.input({
  type: 'text',
  placeholder: 'Enter name',
  autofocus: 'true',
  'data-role': 'username'
});
```

- Events (delegation)

```js
import { onClick, onKeydown } from '../framework/index.js';

// Click a `.btn` anywhere — event manager handles delegation
onClick('.btn', (e) => {
  console.log('button clicked', e.target);
});

// Key handling on inputs
onKeydown('.new-todo', (e) => {
  if (e.key === 'Enter') {
    // e.target is the input element
  }
});
```

- State usage

```js
import { store } from '../framework/index.js';

store.subscribe((state) => {
  console.log('state changed', state);
});

store.setState({ todos: [ /* ... */ ] });
const snapshot = store.getState();
```

- Routing

```js
import { route, navigate, start } from '../framework/index.js';

route('/', () => store.setState({ filter: 'all' }));
route('/active', () => store.setState({ filter: 'active' }));

start(); // begin listening to hash changes

// programmatically navigate
navigate('/active');
```

**How things work (brief)**
- Virtual DOM: The `createElement` and `createTextNode` functions produce plain JS objects describing nodes. `renderWithDiff()` compares previous and new virtual trees using `diff()` and produces a small set of patches which `patch()` applies to the real DOM.
- Attributes: `setAttributes()` handles special-cases like `class`, `htmlFor`, boolean attributes and `data-*` attributes — so using `class` or `className` both work.
- Events: The `EventManager` attaches a small set of listeners at the document level and keeps a map of delegated selectors. When an event bubbles, it matches selectors and calls registered callbacks with an "enhanced event" object that exposes commonly used properties plus helpers like `getData()` and `closest()`.
- State: `StateStore` keeps a plain JS object and exposes `getState()`, `setState()` and `subscribe()` to watch changes. `setState()` merges new values into existing state and notifies subscribers. `FRAMEWORK_EVENTS` are emitted as CustomEvents on `window` for external debugging.

**TodoMVC example**
- The sample TodoMVC is implemented in [app/app.js](app/app.js#L1). Look there to see how routing, state and the virtual DOM are combined. Key points:
  - `store` holds `todos`, `filter` and `editingId`.
  - `render()` builds the virtual tree using `h()` helpers and calls `render()` to paint it.
  - `EventManager` is used throughout (`onKeydown`, `onClick`, etc.) so dynamic elements work without re-attaching listeners.

**Files of interest**
- Main framework entry: [framework/index.js](framework/index.js#L1)
- Virtual DOM: [framework/core/dom.js](framework/core/dom.js#L1)
- Events: [framework/core/events.js](framework/core/events.js#L1)
- State: [framework/core/state.js](framework/core/state.js#L1)
- Todo example: [app/app.js](app/app.js#L1)

**Next steps / How to extend**
- Add component helper to encapsulate render logic per widget.
- Add keyed diffing for list reordering.
- Add small devtools hook that logs framework events.

