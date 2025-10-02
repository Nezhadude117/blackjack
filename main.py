# app.py
from flask import Flask, request, render_template, jsonify
from threading import Thread, Lock
from time import sleep
from random import choice

lock = Lock()

app = Flask(__name__)

idcounter = 0

games = {}

start_a_game = False

def calc_hand(hand):
    total = 0
    hand = sorted(hand,key=lambda x: 50 if x=="A" else 1)
    for card in hand:
        if card.isnumeric():
            total += int(card)
        elif card == "A":
            if total + 11 > 21:
                total += 1
            else:
                total += 11
        else:
            total += 10
    return total

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/get_id')
def get_id():
    global idcounter
    idcounter += 1
    return jsonify({'id':idcounter})

@app.route('/start_game',methods=['POST'])
def start_game():
    global games
    if request.method == 'POST':
        data = request.get_json()
        host_id = data.get('id')
        games[host_id] = {'state':'starting','host':host_id,'player':None,'host_cards':[],'player_cards':[],'last_move':None}
        print(games)
    return "WORKED"

@app.route('/end_game',methods=['POST'])
def end_game():
    global games
    if request.method == 'POST':
        data = request.get_json()
        host_id = data.get('id')
        games.pop(host_id)
        print(games)
    return "WORKED"

@app.route('/reset_game',methods=['POST'])
def reset_game():
    global games
    if request.method == 'POST':
        data = request.get_json()
        host_id = data.get('game id')
        games[host_id]['state'] = 'pass out'
        games[host_id]['host_cards'] = []
        games[host_id]['player_cards'] = []
        games[host_id]['last_move'] = None
        Thread(target=begin_animation,args=[host_id]).start()
        return "WORKED"

@app.route('/join_game',methods=['POST'])
def join_game():
    global games
    succesful = False
    if request.method == 'POST':
        data = request.get_json()
        player_id = data.get('id')
        join_id = data.get('game')
        if games.get(join_id) != None and games.get(join_id)['player'] == None:
            succesful = True
            games[join_id]['player'] = player_id
            games[join_id]['state'] = 'pass out'
            Thread(target=begin_animation,args=[join_id]).start()
        print(data)
        print(games)
    return jsonify({"status":succesful}) 

cards = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"]

@app.route('/get_game_state', methods=['POST'])
def get_game_state():
    if request.method == 'POST':
        data = request.get_json()
        player_id = data.get('p id')
        host_id = data.get('h id')
        if games.get(host_id) != None:
            status = games.get(host_id).copy()
            status["player_cards"] = status["player_cards"].copy()
            status["host_cards"] = status["host_cards"].copy()
            if status["state"] == "end":
                p = calc_hand(status["player_cards"])
                h = calc_hand(status["host_cards"])
                status["player_points"] = p
                status["host_points"] = h
                if (p>21 and h>21) or p==h:
                    winner = "n"
                elif p<=21 and h<=21:
                    winner = "p" if p>h else "h"
                else:
                    winner = "p" if p<=21 else "h"
                status["winner"] = winner
            else:
                status["player_points"] = 0
                status["host_points"] = 0
                status["winner"] ='n'
            if host_id == player_id:
                for id, card in enumerate(status["player_cards"]):
                    if id != 0 and status["state"] != "end":
                        status['player_cards'][id] = "[?]"
                    else: status['player_cards'][id] = f"[{card}]"
                for id, card in enumerate(status["host_cards"]):
                    status["host_cards"][id] = f"[{card}]"
            else:
                for id, card in enumerate(status["host_cards"]):
                    if id != 0 and status["state"] != "end":
                        status['host_cards'][id] = "[?]"
                    else: status['host_cards'][id] = f"[{card}]"
                for id, card in enumerate(status["player_cards"]):
                    status["player_cards"][id] = f"[{card}]"
            print(status)
        else:
            status = {"state":"no game found"}
        return jsonify(status)

@app.route('/hit', methods=['POST'])
def hit():
    global games
    if request.method == 'POST':
        data = request.get_json()
        player_id = data.get('p id')
        host_id = data.get('h id')
        with lock:
            if player_id == host_id:
                games[host_id]["host_cards"].append(choice(cards))
            else:
                games[host_id]["player_cards"].append(choice(cards))
            games[host_id]["state"] = "host" if games[host_id]["state"] != "host" else "player" 
            if calc_hand(games[host_id]["player_cards"])>21 and calc_hand(games[host_id]["host_cards"])>21: games[host_id]["state"] = "end"
            games[host_id]["last_move"] = "hit"
        return "WORKED"

@app.route('/stand', methods=['POST'])
def stand():
    global games
    if request.method == 'POST':
        data = request.get_json()
        player_id = data.get('p id')
        host_id = data.get('h id')
        with lock:
            games[host_id]["state"] = "host" if games[host_id]["state"] != "host" else "player" 
            if games[host_id]["last_move"] == "stand":
                games[host_id]["state"] = "end"
            games[host_id]["last_move"] = "stand"
        return "WORKED"
        

def begin_animation(id):
    global games
    card = 0
    while card != 4:
        card += 1
        if card % 2 == 0:
            with lock:
                games[id]["player_cards"].append(choice(cards))
        else:
            with lock:
                games[id]["host_cards"].append(choice(cards))
        sleep(0.5)
    sleep(0.5)
    with lock:
        games[id]["state"] = "host"


if __name__ == '__main__':
    app.run(host='172.16.37.69', port=5000,debug=True)