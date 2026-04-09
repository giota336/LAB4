from flask import Flask, request, jsonify, render_template
import requests
import sys

app = Flask(__name__)

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api")
def get_facts():
    try:
        raw = request.args.get("count", "1")
        if not raw.isdigit():
            return jsonify({"error": "Invalid count"}), 400
        count = max(1, min(int(raw), 20))
        facts = []

        for _ in range(count):
            response = requests.get(
                "https://uselessfacts.jsph.pl/api/v2/facts/random",
                timeout=5
            )

            if response.status_code == 200:
                data = response.json()
                facts.append(data["text"])
            else:
                facts.append(f"Помилка {response.status_code}")

        return jsonify({"facts": facts})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = 8080
    if len(sys.argv) > 1:
        port = int(sys.argv[1])

    app.run(host="0.0.0.0", port=port, debug=True)