
import {
    store,
    createElement as h,
    render,
    onClick,
    onChange,
    onKeydown,
    route,
    navigate,
    start,
    generateId
} from '../framework/index.js';



class TodoApp {

    constructor() {
        // The container where the app renders
        this.container = document.getElementById('root');
        this.init();
    }


    init() {
        store.setState({
            todos:     [],
            filter:    'all',
            editingId: null
        });

        store.subscribe(() => {
            this.render();
        });

        this.setupRoutes();

        this.render();

        this.setupEvents();
    }


    setupRoutes() {
        route('/',          () => store.setState({ filter: 'all' }));
        route('/active',    () => store.setState({ filter: 'active' }));
        route('/completed', () => store.setState({ filter: 'completed' }));
        start();
    }


    setupEvents() {

        // Add new todo on Enter key
        onKeydown('.new-todo', (e) => {
            if (e.key === 'Enter') {
                const text = e.target.value.trim();
                if (text) {
                    this.addTodo(text);
                    e.target.value = '';
                }
            }
        });

        // Toggle todo complete/incomplete
        onChange('.todo-toggle', (e) => {
            const id = e.target.closest('[data-id]')?.getAttribute('data-id');
            if (id) this.toggleTodo(id);
        });

        // Delete a todo
        onClick('.destroy', (e) => {
            e.preventDefault();
            const id = e.target.closest('[data-id]')?.getAttribute('data-id');
            if (id) this.deleteTodo(id);
        });

        onClick('.todo-label', (e) => {
            const id = e.target.closest('[data-id]')?.getAttribute('data-id');
            if (id) this.startEditing(id);
        });

        // Save edit 
        onKeydown('.edit-input', (e) => {
            const id = e.target.closest('[data-id]')?.getAttribute('data-id');
            if (e.key === 'Enter' && id) {
                this.saveEdit(id, e.target.value.trim());
            } else if (e.key === 'Escape') {
                this.cancelEdit();
            }
        });

        onClick('.filter-btn', (e) => {
            e.preventDefault();
            const filter = e.target.getAttribute('data-filter');
            if (filter) this.setFilter(filter);
        });

        onClick('.clear-completed', (e) => {
            e.preventDefault();
            this.clearCompleted();
        });

        onClick('.toggle-all', (e) => {
            e.preventDefault();
            this.toggleAll();
        });
    }


  
    addTodo(text) {
        const state = store.getState();
        store.setState({
            todos: [
                ...state.todos,
                { id: generateId('todo'), text, completed: false }
            ]
        });
    }

    toggleTodo(id) {
        const state = store.getState();
        store.setState({
            todos: state.todos.map(todo =>
                todo.id === id
                    ? { ...todo, completed: !todo.completed }
                    : todo
            )
        });
    }

    deleteTodo(id) {
        const state = store.getState();
        store.setState({
            todos: state.todos.filter(todo => todo.id !== id)
        });
    }

    startEditing(id) {
        store.setState({ editingId: id });
    }

    saveEdit(id, text) {
        if (!text) {
            this.deleteTodo(id);
            return;
        }
        const state = store.getState();
        store.setState({
            todos: state.todos.map(todo =>
                todo.id === id ? { ...todo, text } : todo
            ),
            editingId: null
        });
    }

    cancelEdit() {
        store.setState({ editingId: null });
    }

    setFilter(filter) {
        const path = filter === 'all' ? '/' : `/${filter}`;
        navigate(path);
    }

    clearCompleted() {
        const state = store.getState();
        store.setState({
            todos: state.todos.filter(todo => !todo.completed)
        });
    }

    toggleAll() {
        const state  = store.getState();
        const allDone = state.todos.every(todo => todo.completed);
        store.setState({
            todos: state.todos.map(todo => ({ ...todo, completed: !allDone }))
        });
    }



    getFilteredTodos(todos, filter) {
        switch (filter) {
            case 'active':    return todos.filter(t => !t.completed);
            case 'completed': return todos.filter(t =>  t.completed);
            default:          return todos;
        }
    }

    getActiveCount(todos) {
        return todos.filter(t => !t.completed).length;
    }

    hasCompleted(todos) {
        return todos.some(t => t.completed);
    }


    renderTodo(todo, isEditing) {
        return h('li', {
            class:    `todo ${todo.completed ? 'completed' : ''} ${isEditing ? 'editing' : ''}`,
            'data-id': todo.id
        }, [
            h('input', {
                class:   'todo-toggle',
                id:      `toggle-${todo.id}`,
                name:    `toggle-${todo.id}`,
                type:    'checkbox',
                checked: todo.completed ? 'true' : ''
            }),
            h('label', {
                class:    'todo-label',
                htmlFor:  `toggle-${todo.id}`
            }, todo.text),
            h('input', {
                class: 'edit-input',
                id:    `edit-${todo.id}`,
                name:  `edit-${todo.id}`,
                type:  'text',
                value: todo.text,
                style: isEditing ? 'display:block' : 'display:none',
                maxlength: '100'
            }),
            h('button', {
                class: 'destroy'
            }, '×')
        ]);
    }

    renderFilters(currentFilter) {
        const filters = [
            { key: 'all',       label: 'All',       href: '#/' },
            { key: 'active',    label: 'Active',    href: '#/active' },
            { key: 'completed', label: 'Completed', href: '#/completed' }
        ];

        return h('ul', { class: 'filters' },
            filters.map(f =>
                h('li', {}, [
                    h('a', {
                        class:         `filter-btn ${currentFilter === f.key ? 'selected' : ''}`,
                        'data-filter': f.key,
                        href:          f.href
                    }, f.label)
                ])
            )
        );
    }

    render() {
        const state          = store.getState();
        const { todos, filter, editingId } = state;
        const filtered       = this.getFilteredTodos(todos, filter);
        const activeCount    = this.getActiveCount(todos);
        const completedCount = todos.length - activeCount;
        const allDone        = todos.length > 0 && activeCount === 0;

        const app = h('div', { class: 'todoapp' }, [

            h('h1', {}, 'todos'),

            h('header', { class: 'header' }, [
                h('input', {
                    class:   'toggle-all',
                    id:      'toggle-all',
                    type:    'checkbox',
                    checked: allDone ? 'checked' : ''
                }),
                h('label', { htmlFor: 'toggle-all' }),
                h('input', {
                    class:       'new-todo',
                    id:          'new-todo',
                    name:        'new-todo',
                    placeholder: 'What needs to be done?',
                    type:        'text',
                    autofocus:   'true',
                    autocomplete: 'off',
                    maxlength:   '50'
                })
            ]),

            todos.length > 0
                ? h('section', { class: 'main' }, [
                    h('ul', { class: 'todo-list' },
                        filtered.map(todo =>
                            this.renderTodo(todo, editingId === todo.id)
                        )
                    )
                ])
                : null,

            todos.length > 0
                ? h('footer', { class: 'footer' }, [
                    h('span', { class: 'todo-count' },
                        `${activeCount} item${activeCount !== 1 ? 's' : ''} left`
                    ),
                    this.renderFilters(filter),
                    this.hasCompleted(todos)
                        ? h('button', { class: 'clear-completed' },
                            `Clear completed (${completedCount})`)
                        : null
                ])
                : null
        ]);

        render(app, this.container);
    }
}


const app = new TodoApp();