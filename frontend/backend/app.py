
from flask import Flask, request, jsonify
from flask_cors import CORS
from database import connect_db, create_table

app = Flask(__name__)
CORS(app)

create_table()


@app.route("/")
def home():
    return "NEXORA Backend is running!"


@app.route("/tasks", methods=["GET"])
def get_tasks():
    connection = connect_db()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM tasks")
    tasks = [dict(row) for row in cursor.fetchall()]
    connection.close()
    return jsonify(tasks)


@app.route("/tasks", methods=["POST"])
def add_task():
    data = request.json

    if not data or not data.get("task_name", "").strip():
        return jsonify({"error": "Task name required"}), 400

    connection = connect_db()
    cursor = connection.cursor()

    cursor.execute(
        "INSERT INTO tasks (task_name) VALUES (?)",
        (data["task_name"].strip(),)
    )

    connection.commit()
    task_id = cursor.lastrowid
    connection.close()

    return jsonify({"id": task_id, "message": "Task added"}), 201


@app.route("/tasks/<int:task_id>", methods=["PATCH"])
def update_task(task_id):
    data = request.json

    connection = connect_db()
    cursor = connection.cursor()

    cursor.execute(
        "UPDATE tasks SET completed = ? WHERE id = ?",
        (int(bool(data.get("completed"))), task_id)
    )

    connection.commit()
    updated = cursor.rowcount
    connection.close()

    if updated == 0:
        return jsonify({"error": "Task not found"}), 404

    return jsonify({"message": "Task updated"})


if __name__ == "__main__":
    app.run(debug=True)
