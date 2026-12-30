import sqlite3
from flask import Flask, jsonify, render_template, request
from database import (DB, create_table, get_all_passwords, save_to_database,
                      update_password, delete_password)

create_table()
print("Database:", DB, "| saved passwords:", len(get_all_passwords()))
app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/vault")
def vault():
    return render_template("vault.html")


@app.route("/settings")
def settings():
    return render_template("settings.html")


@app.route("/api/passwords", methods=["GET"])
def show_passwords():
    return jsonify(get_all_passwords())


@app.route("/api/passwords", methods=["POST", "PUT"])
def save_password():
    data = request.get_json()
    website, password = data.get("website"), data.get("password")
    if not website or not password:
        return jsonify(error="Website and password are required"), 400
    try:
        if request.method == "POST":
            save_to_database(website, password)
        elif not update_password(data.get("old"), website, password):
            return jsonify(error="Not found"), 404
    except sqlite3.IntegrityError:
        return jsonify(error="This website is already saved"), 409
    return jsonify(message="Saved")


@app.route("/api/passwords", methods=["DELETE"])
def remove_password():
    if not delete_password(request.get_json().get("website")):
        return jsonify(error="Not found"), 404
    return jsonify(message="Deleted")


if __name__ == "__main__":
    app.run(debug=True)
