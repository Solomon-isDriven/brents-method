"""
api/index.py - Vercel Serverless Entry Point
Description:
    Vercel requires a WSGI-compatible app exported from api/index.py.
    We simply import and re-export the Flask app from the parent directory.
"""

import sys
import os

# Add parent directory to path so we can import app.py and brent_solver.py
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app  # noqa: E402

# Vercel looks for a variable named 'app' or 'handler'
handler = app
