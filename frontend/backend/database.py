
import sqlite3

def connect_db():
    connection = sqlite3.connect("nexora.db")
    connection.row_factory = sqlite3.Row
    return connection

def create_table():
    connection = connect_db()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_name TEXT NOT NULL,
            completed INTEGER DEFAULT 0
        )
    """)

    connection.commit()
    connection.close()

if __name__ == "__main__":
    create_table()
    print("NEXORA database created successfully!")