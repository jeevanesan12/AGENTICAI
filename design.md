# Design System & UX Rationale - Lenny Growth Assistant

---

## 🎨 Color Palette & Design System

The visual design follows a modern dark-mode glassmorphism aesthetic inspired by Claude and ChatGPT.

- **Background**: Deep Slate `#0F172A` (Tailwind `slate-900`)
- **Card/Sidebar Background**: Muted Slate `#1E293B` (Tailwind `slate-800`) with semi-transparent backdrop blur (`backdrop-blur-md`).
- **Primary Accent**: Indigo / Violet (`#6366F1` to `#A855F7`) representing AI agency and strategic intelligence.
- **Text & Headings**:
  - Primary Headings: Pure White `#F8FAFC` & Gradient Indigo (`#818CF8` to `#C084FC`)
  - Body Text: Slate 300 `#CBD5E1`
  - Subdued Labels: Slate 400 `#94A3B8`
- **Borders & Dividers**: `rgba(255, 255, 255, 0.08)` hairline borders.

---

## 🔤 Typography

- **Font Family**: Modern sans-serif stack (`Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, `sans-serif`).
- **Code & Markdown**: Monospace font family for code blocks (`Fira Code`, `JetBrains Mono`, `monospace`).

---

## 📐 Layout Architecture

The app uses a 3-panel split screen layout:

```
+------------------+------------------------------+------------------------------+
|     Sidebar      |         Chat Window          |       Artifact Viewer        |
|                  |                              |                              |
| - New Chat       | - Session Header             | - View Mode (HTML/MD)        |
| - Sessions List  | - Scrollable Message Thread  | - <iframe srcDoc={...}/>     |
| - Model Switcher | - Prompt Input & Chips       | - Raw Code / Copy Button     |
+------------------+------------------------------+------------------------------+
```

---

## 💡 Key Design Decisions & UX Rationale

### 1. Why a Split-Screen Layout?
Traditional chat interfaces displace code and artifacts inside narrow message bubbles, causing horizontal scrolling and poor readability. The split-screen layout keeps conversation contextual on the left while granting full real-estate on the right for interactive documents and live HTML previews.

### 2. Why a Persistent Sidebar?
Users frequently switch contexts across different research inquiries (e.g. "Airbnb Growth Strategy" vs "Ship30 Essay on Retention"). The sidebar provides instant session switching, model toggling, and status visibility without disrupting the main view.

### 3. Why an HTML Viewer via `iframe`?
When the AI generates a landing page or web widget, standard markdown renderers fail to execute scripts or style boundaries correctly. Embedding HTML output in an isolated `<iframe srcDoc={...}>` ensures secure, sandbox-safe, pixel-perfect rendering of real web artifacts.

### 4. Why a Markdown Viewer?
Lenny's podcast summaries and Ship30 essays rely on rich formatting (bold headings, bullet points, numbered lists, blockquotes). Using `react-markdown` ensures that all structured text is parsed cleanly with readable typography hierarchy.
