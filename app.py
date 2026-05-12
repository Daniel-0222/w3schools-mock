"""W3Schools Mock - Flask Application."""

import json
import os
import sqlite3

from flask import Flask, g, jsonify, redirect, render_template, request, url_for

app = Flask(__name__)
app.config["DATABASE"] = os.path.join(app.instance_path, "w3schools.db")

# Ensure instance folder exists
os.makedirs(app.instance_path, exist_ok=True)

LANGUAGES = {
    "html": {"name": "HTML", "color": "#D9EEE1"},
    "css": {"name": "CSS", "color": "#FFF4A3"},
    "js": {"name": "JavaScript", "color": "#F3ECEA"},
    "python": {"name": "Python", "color": "#D9EEE1"},
    "sql": {"name": "SQL", "color": "#F3ECEA"},
}

NAV_LANGUAGES = [
    "HTML", "CSS", "JAVASCRIPT", "SQL", "PYTHON",
    "JAVA", "PHP", "HOW TO", "W3.CSS",
    "C", "C++", "C#", "BOOTSTRAP", "REACT",
]


# ---------------------------------------------------------------------------
# Database helpers
# ---------------------------------------------------------------------------

def get_db():
    """Open a new database connection if there is none for the current request."""
    if "db" not in g:
        g.db = sqlite3.connect(app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(exception):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    """Create tables if they do not exist."""
    db = get_db()
    db.executescript("""
        CREATE TABLE IF NOT EXISTS tutorials (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            language TEXT NOT NULL,
            slug TEXT NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            code_example TEXT,
            order_num INTEGER NOT NULL DEFAULT 0,
            UNIQUE(language, slug)
        );
        CREATE TABLE IF NOT EXISTS exercises (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            language TEXT NOT NULL,
            category TEXT NOT NULL,
            question_html TEXT NOT NULL,
            answer TEXT NOT NULL,
            hint TEXT,
            order_num INTEGER NOT NULL DEFAULT 0
        );
    """)
    db.commit()


# Initialize on first request
with app.app_context():
    init_db()
    # Auto-seed if empty
    db = get_db()
    count = db.execute("SELECT COUNT(*) FROM tutorials").fetchone()[0]
    if count == 0:
        import seed_data
        seed_data.seed(db)


# ---------------------------------------------------------------------------
# Context processor – make helpers available in every template
# ---------------------------------------------------------------------------

@app.context_processor
def inject_globals():
    return {
        "languages": LANGUAGES,
        "nav_languages": NAV_LANGUAGES,
    }


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/search")
def search():
    q = request.args.get("q", "").strip()
    results = []
    if q:
        db = get_db()
        results = db.execute(
            "SELECT * FROM tutorials WHERE title LIKE ? OR content LIKE ? ORDER BY language, order_num",
            (f"%{q}%", f"%{q}%"),
        ).fetchall()
    return render_template("search.html", query=q, results=results)


@app.route("/<language>/default.asp")
def tutorial_home(language):
    language = _normalize_lang(language)
    if language not in LANGUAGES:
        return "Language not found", 404
    db = get_db()
    topic = db.execute(
        "SELECT * FROM tutorials WHERE language=? ORDER BY order_num LIMIT 1",
        (language,),
    ).fetchone()
    if topic is None:
        return "No tutorials found", 404
    return _render_tutorial(language, topic)


@app.route("/<language>/<topic_file>")
def tutorial_topic(language, topic_file):
    language = _normalize_lang(language)
    if language not in LANGUAGES:
        return "Language not found", 404

    # Handle tryit.asp
    if topic_file == "tryit.asp":
        return tryit_editor(language)

    # Handle exercises.asp
    if topic_file == "exercises.asp":
        return exercises_list(language)

    # Handle exercise.asp
    if topic_file == "exercise.asp":
        return exercise_single(language)

    # Regular tutorial topic
    slug = topic_file.replace(".asp", "")
    db = get_db()
    topic = db.execute(
        "SELECT * FROM tutorials WHERE language=? AND slug=?",
        (language, slug),
    ).fetchone()
    if topic is None:
        return "Topic not found", 404
    return _render_tutorial(language, topic)


def _normalize_lang(language):
    """Normalize language key: javascript -> js."""
    lang = language.lower()
    if lang == "javascript":
        return "js"
    return lang


def _render_tutorial(language, topic):
    db = get_db()
    sidebar = db.execute(
        "SELECT slug, title FROM tutorials WHERE language=? ORDER BY order_num",
        (language,),
    ).fetchall()
    # Previous / Next
    prev_topic = db.execute(
        "SELECT * FROM tutorials WHERE language=? AND order_num < ? ORDER BY order_num DESC LIMIT 1",
        (language, topic["order_num"]),
    ).fetchone()
    next_topic = db.execute(
        "SELECT * FROM tutorials WHERE language=? AND order_num > ? ORDER BY order_num ASC LIMIT 1",
        (language, topic["order_num"]),
    ).fetchone()
    return render_template(
        "tutorial.html",
        language=language,
        lang_info=LANGUAGES[language],
        topic=topic,
        sidebar=sidebar,
        prev_topic=prev_topic,
        next_topic=next_topic,
    )


def tryit_editor(language):
    filename = request.args.get("filename", "")
    db = get_db()
    # Try to find the tutorial with matching code
    topic = None
    code = ""
    if filename:
        slug = filename.replace("tryit_", "").replace(f"_{language}", "")
        topic = db.execute(
            "SELECT * FROM tutorials WHERE language=? AND slug=?",
            (language, slug),
        ).fetchone()
    if topic and topic["code_example"]:
        code = topic["code_example"]
    else:
        # Fallback: first tutorial with code
        topic = db.execute(
            "SELECT * FROM tutorials WHERE language=? AND code_example IS NOT NULL AND code_example != '' ORDER BY order_num LIMIT 1",
            (language,),
        ).fetchone()
        code = topic["code_example"] if topic else ""
    return render_template(
        "tryit.html",
        language=language,
        lang_info=LANGUAGES[language],
        filename=filename,
        code=code,
    )


def exercises_list(language):
    db = get_db()
    categories = db.execute(
        "SELECT DISTINCT category FROM exercises WHERE language=? ORDER BY category",
        (language,),
    ).fetchall()
    cat_list = []
    for cat in categories:
        count = db.execute(
            "SELECT COUNT(*) FROM exercises WHERE language=? AND category=?",
            (language, cat["category"]),
        ).fetchone()[0]
        cat_list.append({"name": cat["category"], "count": count})
    return render_template(
        "exercises.html",
        language=language,
        lang_info=LANGUAGES[language],
        categories=cat_list,
    )


def exercise_single(language):
    db = get_db()
    cat = request.args.get("category", "")
    num = request.args.get("num", "1")
    try:
        num = int(num)
    except ValueError:
        num = 1

    exercises = db.execute(
        "SELECT * FROM exercises WHERE language=? AND category=? ORDER BY order_num",
        (language, cat),
    ).fetchall()
    total = len(exercises)
    if total == 0:
        return "No exercises found", 404
    idx = max(0, min(num - 1, total - 1))
    exercise = exercises[idx]
    return render_template(
        "exercise.html",
        language=language,
        lang_info=LANGUAGES[language],
        exercise=exercise,
        category=cat,
        current_num=idx + 1,
        total=total,
    )


# ---------------------------------------------------------------------------
# Environment support routes
# ---------------------------------------------------------------------------

@app.route("/env/reset", methods=["POST"])
def env_reset():
    db = get_db()
    db.executescript("DELETE FROM tutorials; DELETE FROM exercises;")
    db.commit()
    import seed_data
    seed_data.seed(db)
    return jsonify({"status": "ok", "message": "Database reset and re-seeded."})


@app.route("/env/state", methods=["GET"])
def env_state():
    db = get_db()
    tutorials = [dict(r) for r in db.execute("SELECT * FROM tutorials ORDER BY language, order_num").fetchall()]
    exercises = [dict(r) for r in db.execute("SELECT * FROM exercises ORDER BY language, category, order_num").fetchall()]
    return jsonify({
        "tutorials_count": len(tutorials),
        "exercises_count": len(exercises),
        "tutorials": tutorials,
        "exercises": exercises,
    })


# ---------------------------------------------------------------------------
# Run
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    app.run(debug=True, port=5000)
