import json
from pathlib import Path

from flask import Flask, jsonify, render_template

app = Flask(__name__)

# Fichier créé par generer_personnages.py
FICHIER_PERSONNAGES = Path(__file__).parent / "bd" / "personnages.json"


@app.route('/')
def hello_world():  # put application's code here
    return 'Hello World!'


@app.route('/marveldle')
def marveldle():
    return render_template('marveldle.html')


# Notre propre petite API : le jeu appelle cette adresse avec fetch()
@app.route('/api/personnages')
def api_personnages():
    with open(FICHIER_PERSONNAGES, encoding="utf-8") as f:
        return jsonify(json.load(f))


if __name__ == '__main__':
    app.run()
