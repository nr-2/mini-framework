Mini-Framework

A lightweight JavaScript framework from this repo with a virtual DOM, centralized state, delegated events, and hash routing — used by the TodoMVC example in `app/`.

Features

- Virtual DOM: update only what changed using a small diff & patch engine
- State management: a global `store` and `StateStore` class for app-wide reactive data
- Routing: simple hash-based routes via `route()`, `navigate()` and `start()`
- Event handling: document-level delegated events with `on`, `onClick`, `onKeydown`, etc.

Quick Start

Requirements:
- Node.js (to run the included dev server)

Run locally:

```bash
node server.js
```

Open in a browser: http://localhost:8080

Project layout

- `framework/` — framework implementation (see `framework/index.js`)
- `framework/core/` — internals: `dom.js`, `events.js`, `router.js`, `state.js`
- `app/` — TodoMVC example using the framework (`app/app.js`)
- `docs/FRAMEWORK.md` — documentation and examples

Quick example (based on this repo's API)

```js
import { createElement as h, render, store, onClick } from './framework/index.js';

// initialize state
store.setState({ count: 0 });

// a tiny component that returns a virtual node
function Counter(state) {
  return h('div', { class: 'counter' }, [
    h('h1', {}, `Count: ${state.count}`),
    h('button', { class: 'increment' }, 'Add')
  ]);
}

function renderApp() {
  render(Counter(store.getState()), document.getElementById('app'));
}

// re-render when state changes
store.subscribe(renderApp);

// wire events using delegated API
onClick('.increment', () => {
  const current = store.getState().count || 0;
  store.setState({ count: current + 1 });
});

renderApp();
```

HTML example

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Mini-Framework App</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width:600px; margin:24px auto; }
      button { padding:6px 10px; cursor:pointer }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./app/app.js"></script>
  </body>
</html>
```

Core usage (APIs from this codebase)

- Creating elements

```js
import { createElement as h } from './framework/index.js';
h('div', { class: 'card' }, [ h('h1', {}, 'Title'), h('p', {}, 'Text') ]);
```

- Event handling (delegated)

```js
import { onClick, onKeydown } from './framework/index.js';

onClick('.btn', (e) => { console.log('clicked', e.target); });
onKeydown('.new-todo', (e) => { if (e.key === 'Enter') { /* ... */ } });
```

- Components

```js
function Button(props) {
  return h('button', { class: props.class }, props.text);
}

// Use by rendering the returned vNode and wiring events separately
```

- State management

```js
import { store } from './framework/index.js';
store.getState();
store.setState({ todos: [] });
store.subscribe((s) => console.log('state', s));
```

- Routing

```js
import { route, navigate, start } from './framework/index.js';
route('/', () => store.setState({ filter: 'all' }));
route('/active', () => store.setState({ filter: 'active' }));
start();
navigate('/active');
```

Check out the Todo App

The repository includes a working TodoMVC example built with this framework at `app/app.js`. It demonstrates:

- building the virtual DOM with `createElement` (imported as `h`)
- wiring delegated events (`onKeydown`, `onChange`, `onClick`)
- centralized state via `store`
- hash-based routing (`route`, `start`, `navigate`)

