from flask import Flask, render_template

app = Flask(__name__)


@app.route('/')
def hello_world():  # put application's code here
    return 'Hello World!'


@app.route('/marveldle')
def marveldle():
    return render_template('marveldle.html')


if __name__ == '__main__':
    app.run()
