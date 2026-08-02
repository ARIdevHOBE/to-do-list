# Minimalist State-Driven To-Do List App

An interactive, production-grade client-side To-Do List application designed with extreme whitespace, Apple Reminders/Things 3 aesthetics, and architectural best practices. Designed without any frameworks, libraries, or bundlers—relying strictly on modern Vanilla technologies.

> **🔴 Live Demo:** [https://ARIdevHOBE.github.io/to-do-list/](https://ARIdevHOBE.github.io/to-do-list/)

---

## 🚀 Key Features

- **Full CRUD Functionality**: 
  - **Create:** Add new tasks via button click or `Enter` keyboard press with automatic whitespace validation.
  - **Read:** Dynamic rendering of task elements directly from central JavaScript state.
  - **Update:** Toggle task completion with smooth checkmark animations and visual strikethrough updates.
  - **Delete:** Remove tasks with subtle slide-out and fade-out CSS transitions.
- **Automatic Persistence**: Seamlessly reads and writes application state and visual theme preferences to `window.localStorage`. Tasks survive browser refreshes and tab restarts with zero data loss.
- **Non-Destructive Filtering**: Instantly filter tasks by **All**, **Active**, or **Completed** statuses. Filtering functions strictly as a visual projection over the application state without ever deleting or mutating underlying data.
- **Dynamic Theme Switcher**: Built-in toggle between **Light Mode** and **Dark Mode** driven by CSS Custom Properties (`:root` tokens and `[data-theme="dark"]` overrides).
- **Responsive & Accessible**: Fully accessible markup with ARIA labels and pure semantic HTML5 structure (zero `<div class="...">` soup). Scales cleanly down to small mobile viewports (320px).

---

## 🛠️ Technology Stack & Constraints

- **HTML5**: Pure semantic markup (`<header>`, `<main>`, `<section>`, `<nav>`, `<ul>`). Zero frameworks, no inline styles, no inline scripts.
- **CSS3 (Vanilla)**: Design system based on CSS Custom Properties and smooth CSS transitions. Shadow-only separation, HSL/RGB tailored color palette, and zero external stylesheet libraries (No Tailwind, Bootstrap, or jQuery).
- **JavaScript (ES6+)**: Pure client-side logic utilizing modern language capabilities (`crypto.randomUUID()`, `DocumentFragment`, closures, and modular functional structure).

---

## 🏛️ Architectural & Engineering Decisions (Viva / Review Reference)

### 1. Why use an Array as the "Single Source of Truth"?
In typical amateur DOM manipulation implementations, data is retrieved directly from scraping the DOM (e.g., querying `<li>` innerText or class names to understand state). This leads to unpredictable bugs, desynchronization between user views and storage, and high DOM reflow costs. 
In this application, all task data exists strictly inside an in-memory `tasks` array containing immutable-style task objects (`{ id, text, completed }`). 
- **Deterministic UI:** The UI is purely a visual presentation (projection) of whatever exists inside `tasks`.
- **Clean Persistence:** Saving or restoring data requires simple JSON serialization/deserialization of a single array without traversing the Document Object Model.
- **Safe Filtering:** Switching views (e.g., viewing only "Active" tasks) renders a filtered subset of the array while maintaining the unaltered complete task dataset in memory.

### 2. Why use Event Delegation instead of individual event listeners?
As users dynamically add or delete tasks, attaching individual event listeners (`addEventListener`) to every newly created checkbox and delete button creates substantial runtime memory and management overhead. 
Instead, a **single delegated event listener** is attached directly to the permanent parent container (`#task-list`). 
- **Event Bubbling:** When an interactive element (checkbox or button) inside a task item is clicked, the click event bubbles up to the parent `<ul>`.
- **Element Matching:** We intercept the click at the parent level using `e.target.closest()` to precisely identify which task ID and action triggered the event.
- **Memory Optimization:** Zero memory leaks, zero requirement to bind/unbind event listeners upon DOM node removal, and maximum runtime performance regardless of how many items exist in the list.

---

## 📁 File Structure

```text
├── index.html      # Pure semantic HTML5 layout & application wireframe
├── style.css       # Minimalist stylesheet utilizing design tokens and variables
├── script.js       # Architecture logic, state persistence, and event delegation
└── README.md       # Project documentation
```

---

## 💻 Local Setup & Installation

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/ARIdevHOBE/to-do-list.git
   cd to-do-list
   ```
2. **Run Locally:**
   Since this application uses native client-side technologies without bundlers or compilation steps, simply open `index.html` directly inside any web browser, or launch a light dev server:
   ```bash
   # Using Node.js serve:
   npx serve .

   # Or using Python HTTP Server:
   python -m http.server 8000
   ```

---
*Created as part of the JavaScript Logic & State Management Project Showcase.*
