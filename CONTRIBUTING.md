# Contributing to 51 Web Projects

Thanks for taking the time to contribute! 🚀  
This guide explains the contribution workflow, project conventions, coding standards, and pull request requirements. Please follow it for every **Issue** and **Pull Request (PR)**.

---

## 📌 Before You Start

- ⭐ Star the repository.
- 📖 Read the [README.md](README.md).
- 🔍 Check existing [Issues](https://github.com/jaikaran109/51_Web_Projects/issues) and [Pull Requests](https://github.com/jaikaran109/51_Web_Projects/pulls).
- 📁 Follow the repository structure and coding standards.
- 💬 Discuss major changes in an issue before starting work.

---

## 🍴 Fork & Clone

Fork the repository on GitHub, then clone your fork:

```bash
git clone https://github.com/<your-github-username>/51_Web_Projects.git
cd 51_Web_Projects
```

---

## 🌿 Create a Branch

Always create a separate branch for your contribution. Use a meaningful prefix based on the type of change.

```bash
# For new features
git checkout -b feature/your-feature-name

# For bug fixes
git checkout -b fix/your-bug-fix

# For documentation updates
git checkout -b docs/your-documentation-update
```

**Branch naming rules:**

- Use lowercase letters.
- Separate words with hyphens (`-`).
- Keep the branch name short and descriptive.
- Avoid spaces and special characters.
- Use one branch for one focused issue or feature.

Examples:

- `feature/dark-mode`
- `fix/navbar-responsiveness`
- `docs/contributing-guide`

---

## 📂 Project Folder Naming Conventions

Follow the existing repository structure when adding a new project.

- Use the next available project number as a prefix.
- Separate the project number and name using a hyphen.
- Use a clear, descriptive project name.
- Prefer hyphens between words in new folder names.
- Avoid unnecessary spaces and special characters.
- Do not rename existing project folders as part of an unrelated contribution.

**Example:**

```text
51_Web_Projects/
├── 01-Rock-Paper-Scissors/
├── 02-Tic-Tac-Toe/
├── 03-CodeForces-Clone/
├── 04-Job-Application/
└── 05-Your-New-Project/
```

Keep project files organized and use meaningful file names.

A typical HTML, CSS, and JavaScript project may contain:

```text
your-project/
├── index.html
├── style.css
├── script.js
├── assets/
└── README.md
```

The structure may vary depending on the project's requirements and framework.

---

## 🎨 Code Style Guidelines

Write clean, readable, and maintainable code. Follow these conventions when contributing.

### 1. HTML Guidelines

- Use HTML5 semantic elements such as `<header>`, `<main>`, `<section>`, and `<footer>`.
- Use lowercase element names.
- Use meaningful and descriptive class and ID names.
- Add appropriate `alt` text to images.
- Keep the HTML structure properly nested and indented.
- Use descriptive attributes and labels for form controls.

**Example:**

```html
<main>
  <section class="hero-section">
    <h1>Welcome to My Project</h1>
    <p>A simple web development project.</p>
  </section>
</main>
```

### 2. CSS Guidelines

- Use meaningful class names.
- Prefer lowercase kebab-case for class names.
- Keep related styles grouped together.
- Avoid unnecessary duplicate CSS rules.
- Use responsive design techniques where appropriate.
- Prefer reusable styles instead of repeating the same declarations.

**Example:**

```css
.hero-section {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.primary-button {
  background-color: #2563eb;
  border-radius: 8px;
  padding: 10px 20px;
}
```

### 3. JavaScript Guidelines

- Use `const` by default and `let` when reassignment is required.
- Avoid using `var` in new code.
- Use camelCase for variables and function names.
- Choose meaningful names instead of unclear abbreviations.
- Keep functions focused on a single responsibility.
- Avoid unnecessary global variables.
- Handle errors and invalid user input where appropriate.
- Remove debugging statements such as `console.log()` before submitting, unless they are intentionally required.

**Example:**

```javascript
const submitButton = document.querySelector(".submit-button");

function handleFormSubmit() {
  // Handle form submission
}

submitButton.addEventListener("click", handleFormSubmit);
```

### 4. General Coding Practices

- Keep code simple and easy to understand.
- Avoid unnecessary code duplication.
- Add comments when they help explain complex logic.
- Do not commit unused files, temporary files, or unnecessary dependencies.
- Test your changes before submitting a PR.
- Do not include API keys, passwords, or other sensitive credentials.

---

## 🎨 Code Formatting with Prettier

We use [Prettier](https://prettier.io/) to maintain consistent code formatting across projects.

The repository includes a `.prettierrc.json` configuration with these settings:

- Indentation: 2 spaces.
- Tabs: Disabled.
- Line endings: LF.

### Check Formatting

From the repository root, run:

```bash
npx prettier --check path/to/your/file
```

### Format Files

To automatically format your changed files, run:

```bash
npx prettier --write path/to/your/file
```

Replace `path/to/your/file` with the path to the file you want to check or format.

Please format only the files you have changed before submitting a pull request.

---

## 📝 Commit Message Conventions

Write clear and meaningful commit messages that describe your changes.

Use the following prefixes:

| Prefix | Purpose |
| --- | --- |
| `Add:` | Adding a new feature or file |
| `Fix:` | Fixing a bug |
| `Docs:` | Documentation changes |
| `Refactor:` | Improving code without changing functionality |
| `UI:` | User interface or styling changes |
| `Test:` | Adding or updating tests |

**Examples:**

```bash
git commit -m "Add: dark mode support"
git commit -m "Fix: navbar responsiveness issue"
git commit -m "Docs: update contributing guide"
git commit -m "Refactor: simplify form validation"
```

**Commit message rules:**

- Start with an appropriate prefix.
- Keep the message short and descriptive.
- Use the imperative form where possible.
- Avoid vague messages such as `update`, `changes`, or `final commit`.

---

## 🚀 Push & Open a Pull Request

Push your branch to your fork:

```bash
git push origin feature/your-feature-name
```

Then open a Pull Request against the original repository's `main` branch.

Keep each PR focused on a single issue or feature whenever possible.

---

## 📋 Pull Request Guidelines

Every PR should include the following information.

### 1. PR Title

Use a clear prefix:

- `Fix:` for bug fixes.
- `Add:` for new features.
- `Refactor:` for code improvements.
- `Docs:` for documentation updates.
- `UI:` for UI/UX changes.

**Example:**

```text
Fix: navbar responsiveness issue on mobile
```

### 2. PR Description

Explain your contribution clearly:

- **What:** Brief summary of the changes.
- **Why:** The issue or motivation behind the changes.
- **How:** Explain how you implemented the solution.
- **Related Issue:** Mention the issue number using `Closes #issue-number`.
- **Screenshots:** Include demo screenshots for UI/UX changes.

### 3. Pull Request Checklist

Before submitting your PR, verify the following:

- [ ] My PR addresses the intended issue.
- [ ] I have followed the project folder naming conventions.
- [ ] My code follows the project coding guidelines.
- [ ] I have formatted my changed files using Prettier.
- [ ] I have tested my changes locally.
- [ ] Existing functionality is not broken.
- [ ] I have updated documentation if needed.
- [ ] I have included before-and-after screenshots for UI changes, where applicable.
- [ ] I have attached clear demo screenshots showing the implemented functionality.
- [ ] I have linked the related issue in my PR description.

### 4. Demo Screenshots

**Screenshots are required for UI/UX changes and new visual features.**

Please attach clear screenshots or GIFs in the PR description to demonstrate your changes.

When applicable, include:

- Before screenshot showing the original UI.
- After screenshot showing the updated UI.
- Desktop and mobile views for responsive changes.
- Screenshots of important interactions or functionality.

**Example:**

```markdown
## Screenshots

### Before
![Before Screenshot](screenshot-before.png)

### After
![After Screenshot](screenshot-after.png)
```

Make sure screenshots are readable and accurately represent your implementation.

---

## 🐛 Reporting Issues

When creating an issue, include:

- Clear and descriptive title.
- Steps to reproduce.
- Expected behavior.
- Actual behavior.
- Screenshots or screen recordings, if applicable.

Use the available issue templates: **Bug Report** or **Feature Request**.

---

## 🏷️ Labels

Issues may be marked with labels such as:

- `good first issue`
- `beginner`
- `bug`
- `documentation`
- `enhancement`
- `level1`
- `level2`
- `level3`

---

## 🤝 Nexus Spring of Code (NSoC)

By participating in Nexus Spring of Code, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md) and use the mandatory NSoC labels as described in this guide.

### 💯 Points System

| **Label** | **Points** | **Used for** |
| --- | --- | --- |
| `nsoc26` | Mandatory tag | Every NSoC issue and PR |
| `level1` | 3 points | Documentation, typo fixes, and other small work |
| `level2` | 5 points | UI and frontend work: layouts, components, styling, and page-level changes |
| `level3` | 10 points | Core logic, database changes, and complex features |

**The `nsoc26` tag is mandatory. Points are assigned strictly according to the Level label on the PR.**

Optional helpful labels: `good first issue`, `help wanted`, `bug`, `feature`, `docs`.

### 🏷️ NSoC Labels

Issues may be marked with labels such as:

- `nsoc26` - Mandatory NSoC tag.
- `level1` - 3 points: Documentation, typo fixes, and other small work.
- `level2` - 5 points: UI and frontend work.
- `level3` - 10 points: Core logic and database changes.
- `good first issue` - Beginner-friendly issues.
- `beginner` - Beginner-friendly tags.
- `hacktoberfest` - Hacktoberfest participation.

### 📋 Labelling Rules

- Every issue must have the `nsoc26` label and exactly one Level label.
- Admins decide the Level. Be honest and consistent with the definitions above.
- Not every issue or PR is Level 3. Very small changes (for example, 10–20 line edits) must not be labelled Level 2 or Level 3.
- Add labels on time. Do not leave merged PRs unlabelled.
- If `nsoc26` is missing from a PR, ask the contributor to update it.

### 📝 Before You Start

- ⭐ Star the repository.
- 📖 Read the [README.md](README.md).
- 🔍 Check existing [Issues](https://github.com/jaikaran109/51_Web_Projects/issues) and [PRs](https://github.com/jaikaran109/51_Web_Projects/pulls).
- 📁 Follow the repository structure and coding standards.

---

## ⭐ Thank You

Thank you for contributing to 51 Web Projects!

Happy Coding! 🚀