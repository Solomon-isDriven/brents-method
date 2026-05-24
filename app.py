"""
app.py - Main Flask Application for Brent's Method Numerical Calculator
Author: PIT Project
Description: Serves the web interface and handles API requests for Brent's Method.
"""

from flask import Flask, render_template, request, jsonify
from brent_solver import brents_method, safe_evaluate

app = Flask(__name__)


@app.route("/")
def index():
    """Render the main single-page application."""
    return render_template("index.html")


@app.route("/api/solve", methods=["POST"])
def solve():
    """
    API endpoint to run Brent's Method.

    Expected JSON body:
    {
        "function": "x**3 - x - 2",
        "a": "1",
        "b": "2",
        "tol": "1e-6",
        "max_iter": "50"
    }

    Returns JSON with iteration data or error message.
    """
    data = request.get_json()

    # --- Input Extraction ---
    func_str = data.get("function", "").strip()
    a_str = data.get("a", "").strip()
    b_str = data.get("b", "").strip()
    tol_str = data.get("tol", "1e-6").strip()
    max_iter_str = data.get("max_iter", "50").strip()

    # --- Input Validation ---
    if not func_str:
        return jsonify({"error": "Function expression is required."}), 400

    try:
        a = float(a_str)
        b = float(b_str)
    except ValueError:
        return jsonify({"error": "Bounds a and b must be valid numbers."}), 400

    try:
        tol = float(tol_str)
        if tol <= 0:
            raise ValueError
    except ValueError:
        return jsonify({"error": "Tolerance must be a positive number."}), 400

    try:
        max_iter = int(max_iter_str)
        if max_iter < 1 or max_iter > 200:
            raise ValueError
    except ValueError:
        return jsonify({"error": "Max iterations must be an integer between 1 and 200."}), 400

    # --- Test that function evaluates safely ---
    test_val = safe_evaluate(func_str, a)
    if test_val is None:
        return jsonify({"error": "Invalid or unsafe function expression. Use Python math syntax (e.g., x**2 - 4, sin(x), exp(x))."}), 400

    # --- Run Brent's Method ---
    result = brents_method(func_str, a, b, tol, max_iter)

    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True)
