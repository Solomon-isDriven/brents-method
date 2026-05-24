# Brent's Method Numerical Calculator

A full-stack web application for exploring **Brent's Method** — a hybrid root-finding algorithm that combines Bisection, Secant, and Inverse Quadratic Interpolation.

Built with **Flask + MathJax**, deployable on **Vercel**.

---

## Features

- 📐 Full mathematical theory with rendered LaTeX equations
- 📊 Two fully worked step-by-step examples
- 🧮 Interactive calculator with iteration table
- ⚡ Quick-insert function buttons (sin, cos, exp, log…)
- 📱 Fully responsive — mobile & desktop
- 🔒 Safe expression evaluator (no code injection)
- 🚀 Ready to deploy on Vercel

---

## Project Structure

```
brents-method/
├── app.py              # Flask app + /api/solve endpoint
├── brent_solver.py     # Brent's Method algorithm + safe evaluator
├── requirements.txt    # Flask dependency
├── vercel.json         # Vercel deployment config
├── runtime.txt         # Python 3.12
├── api/
│   └── index.py        # Vercel serverless entry point
├── static/
│   ├── style.css       # All styling
│   └── script.js       # All interactivity
└── templates/
    ├── base.html        # Base layout + MathJax
    └── index.html       # Full single-page app
```

---

## Local Setup

### 1. Clone / download the project

```bash
cd brents-method
```

### 2. Create a virtual environment (recommended)

```bash
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the development server

```bash
python app.py
```

Open your browser at **http://127.0.0.1:5000**

---

## Deploy to Vercel

### Prerequisites
- A [Vercel account](https://vercel.com) (free)
- [Git](https://git-scm.com) installed

### Step 1 — Initialize Git

```bash
git init
git add .
git commit -m "Initial commit: Brent's Method Calculator"
```

### Step 2 — Push to GitHub

1. Go to [github.com/new](https://github.com/new) and create a new repository
2. Copy the remote URL (e.g. `https://github.com/yourname/brents-method.git`)

```bash
git remote add origin https://github.com/yourname/brents-method.git
git branch -M main
git push -u origin main
```

### Step 3 — Import into Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **"Import Git Repository"**
3. Select your `brents-method` repo
4. Leave all settings as default — Vercel auto-detects from `vercel.json`
5. Click **Deploy**

Your app will be live at `https://brents-method.vercel.app` (or similar) in ~60 seconds.

---

## Technologies

| Layer | Technology |
|-------|------------|
| Backend | Python 3.12, Flask 3 |
| Frontend | HTML5, CSS3, Vanilla JS |
| Math rendering | MathJax 3 |
| Fonts | Playfair Display, DM Sans, DM Mono |
| Deployment | Vercel |

---

## Supported Functions

Use standard Python/math syntax in the calculator:

| Input | Meaning |
|-------|---------|
| `x**2` | x² |
| `x**3` | x³ |
| `sin(x)` | sin x |
| `cos(x)` | cos x |
| `exp(x)` | eˣ |
| `log(x)` | ln x |
| `sqrt(x)` | √x |
| `pi` | π |
| `e` | Euler's number |
| `abs(x)` | \|x\| |

---

## Algorithm Reference

R.P. Brent, *Algorithms for Minimization without Derivatives*, Prentice-Hall, 1973.

---

*Numerical Methods PIT Project*
