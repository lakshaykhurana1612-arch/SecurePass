import os
import sqlite3

DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "securepass.db")


def get_connection():
    return sqlite3.connect(DB)


def run(sql, values=()):
    conn = get_connection()
    try:
        with conn:
            cursor = conn.execute(sql, values)
            return cursor.fetchall(), cursor.rowcount
    finally:
        conn.close()


def create_table():
    run("""
        CREATE TABLE IF NOT EXISTS passwords (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            website TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    """)


def save_to_database(website, password):
    run("INSERT INTO passwords (website, password) VALUES (?, ?)", (website, password))


def get_all_passwords():
    return run("SELECT website, password FROM passwords")[0]


def update_password(old_website, website, password):
    return run("UPDATE passwords SET website=?, password=? WHERE website=?",
               (website, password, old_website))[1]


def delete_password(website):
    return run("DELETE FROM passwords WHERE website=?", (website,))[1]
