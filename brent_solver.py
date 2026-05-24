"""
brent_solver.py - Core Brent's Method Implementation
Description:
    Manually implements Brent's Method for root-finding.
    Also provides a safe expression evaluator to prevent code injection.
"""

import math


# ─────────────────────────────────────────────────────────────
# SAFE EXPRESSION EVALUATOR
# ─────────────────────────────────────────────────────────────

# Whitelist of safe math names the user's function may reference.
# This prevents access to Python builtins like __import__, exec, etc.
SAFE_MATH_NAMESPACE = {
    "x": 0,           # placeholder; replaced per evaluation
    "sin": math.sin,
    "cos": math.cos,
    "tan": math.tan,
    "exp": math.exp,
    "log": math.log,
    "log10": math.log10,
    "log2": math.log2,
    "sqrt": math.sqrt,
    "abs": abs,
    "pi": math.pi,
    "e": math.e,
    "asin": math.asin,
    "acos": math.acos,
    "atan": math.atan,
    "sinh": math.sinh,
    "cosh": math.cosh,
    "tanh": math.tanh,
    "ceil": math.ceil,
    "floor": math.floor,
}


def safe_evaluate(func_str: str, x_val: float):
    """
    Safely evaluate a mathematical expression string at a given x value.

    Security approach:
    - Compile the expression with compile() to detect syntax errors early.
    - Execute only within a restricted namespace containing ONLY math functions.
    - No access to builtins (__builtins__ set to empty dict).
    - Blocked keywords: import, exec, eval, open, os, sys, etc.

    Returns the float result, or None if evaluation fails.
    """
    # Block dangerous keywords using word-boundary matching so that
    # math functions like cos(), log(), acos() are NOT accidentally blocked.
    import re as _re
    # "__" check remains substring (no valid math use)
    if "__" in func_str:
        return None
    # All other keywords must appear as whole words (not inside identifiers)
    blocked_words = [
        "import", "exec", "eval", "open", "os", "sys",
        "getattr", "setattr", "globals", "locals", "compile",
        "input", "print", "exit", "quit", "breakpoint",
    ]
    for word in blocked_words:
        if _re.search(r'\b' + word + r'\b', func_str):
            return None

    try:
        # Compile first for early syntax error detection
        code = compile(func_str, "<string>", "eval")

        # Build a safe namespace
        namespace = {"__builtins__": {}, "x": x_val}
        namespace.update(SAFE_MATH_NAMESPACE)
        namespace["x"] = x_val

        result = eval(code, namespace)  # noqa: S307 — restricted namespace
        return float(result)
    except Exception:
        return None


# ─────────────────────────────────────────────────────────────
# BRENT'S METHOD IMPLEMENTATION
# ─────────────────────────────────────────────────────────────

def brents_method(func_str: str, a: float, b: float,
                  tol: float = 1e-6, max_iter: int = 50) -> dict:
    """
    Brent's Method for root-finding.

    Combines:
        1. Bisection Method       – guaranteed convergence
        2. Secant Method          – fast linear convergence
        3. Inverse Quadratic Interpolation (IQI) – superlinear convergence

    Strategy: Use IQI or secant step when they are safe (i.e., the new
    point stays inside the bracket). Otherwise fall back to bisection.

    Parameters:
        func_str : str   – mathematical expression in x
        a, b     : float – initial bracket (f(a) and f(b) must have opposite signs)
        tol      : float – convergence tolerance
        max_iter : int   – maximum number of iterations

    Returns:
        dict with keys: root, iterations, converged, message, error_msg
    """

    def f(x):
        return safe_evaluate(func_str, x)

    fa = f(a)
    fb = f(b)

    if fa is None or fb is None:
        return {"error": "Cannot evaluate the function at the given bounds."}

    # Check bracket condition: f(a) and f(b) must have opposite signs
    if fa * fb > 0:
        return {
            "error": (
                f"f(a) = {fa:.6f} and f(b) = {fb:.6f} have the same sign. "
                "Brent's Method requires f(a) · f(b) < 0 (a sign change in the interval)."
            )
        }

    # If a is already a root
    if abs(fa) < tol:
        return {
            "root": a, "converged": True,
            "iterations": [], "message": f"a = {a} is already a root."
        }
    if abs(fb) < tol:
        return {
            "root": b, "converged": True,
            "iterations": [], "message": f"b = {b} is already a root."
        }

    # Ensure |f(b)| ≤ |f(a)|  (b is the better approximation)
    if abs(fa) < abs(fb):
        a, b = b, a
        fa, fb = fb, fa

    c = a          # c tracks the previous value of b
    fc = fa
    mflag = True   # True means we used bisection/secant last step
    s = 0.0        # new estimate
    d = 0.0        # the step before s

    iterations = []

    for i in range(1, max_iter + 1):

        # ── Choose interpolation method ──────────────────────────
        if fa != fc and fb != fc:
            # Inverse Quadratic Interpolation (IQI)
            # Uses three distinct points a, b, c
            s = (
                a * fb * fc / ((fa - fb) * (fa - fc))
                + b * fa * fc / ((fb - fa) * (fb - fc))
                + c * fa * fb / ((fc - fa) * (fc - fb))
            )
            method_used = "IQI"
        else:
            # Secant Method
            s = b - fb * (b - a) / (fb - fa)
            method_used = "Secant"

        # ── Bisection fallback conditions ────────────────────────
        # Condition 1: s not in ((3a+b)/4, b)
        cond1 = not (((3 * a + b) / 4 < s < b) or (b < s < (3 * a + b) / 4))
        # Condition 2: mflag and |s−b| ≥ |b−c|/2
        cond2 = mflag and abs(s - b) >= abs(b - c) / 2
        # Condition 3: not mflag and |s−b| ≥ |c−d|/2
        cond3 = (not mflag) and abs(s - b) >= abs(c - d) / 2
        # Condition 4: mflag and |b−c| < tol
        cond4 = mflag and abs(b - c) < tol
        # Condition 5: not mflag and |c−d| < tol
        cond5 = (not mflag) and abs(c - d) < tol

        if cond1 or cond2 or cond3 or cond4 or cond5:
            # Fall back to bisection
            s = (a + b) / 2
            mflag = True
            method_used = "Bisection"
        else:
            mflag = False

        fs = f(s)
        if fs is None:
            return {"error": "Function evaluation failed during iteration."}

        error = abs(b - a)

        # Record this iteration
        iterations.append({
            "iter": i,
            "a": round(a, 10),
            "b": round(b, 10),
            "s": round(s, 10),
            "f_s": round(fs, 10),
            "error": round(error, 10),
            "method": method_used,
        })

        # ── Convergence check ────────────────────────────────────
        if abs(fs) < tol or abs(b - a) < tol:
            return {
                "root": round(s, 10),
                "converged": True,
                "iterations": iterations,
                "message": (
                    f"Converged to root ≈ {round(s, 10)} "
                    f"after {i} iteration(s). |f(root)| = {abs(fs):.2e}"
                ),
            }

        # ── Update bracket ────────────────────────────────────────
        d = c      # save previous c
        c = b      # c becomes old b
        fc = fb

        # Standard bisection update logic
        if fa * fs < 0:
            b = s
            fb = fs
        else:
            a = s
            fa = fs

        # Keep b as the better approximation (|f(b)| ≤ |f(a)|)
        if abs(fa) < abs(fb):
            a, b = b, a
            fa, fb = fb, fa

    # Max iterations reached without convergence
    return {
        "root": round(s, 10),
        "converged": False,
        "iterations": iterations,
        "message": (
            f"Did not converge within {max_iter} iterations. "
            f"Best estimate: {round(s, 10)}"
        ),
    }
