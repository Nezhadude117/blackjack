// static/js/main.js

hosting = false
connecting = false
joining = false
failed_to_connect = false
playing = false

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getAndAlertId() {
  try {
    const response = await fetch("/get_id");
    return await response.json();
  } catch (error) {
    console.error(error);
  }
}

async function getgamestate() {
  try {
    if (hosting) {host_id=player_id}
    else {host_id=parseInt(document.getElementById('host id').value)}
    const response = await fetch("/get_game_state",{method: 'POST', headers:{'Content-Type': 'application/json'}, body:JSON.stringify({'h id':host_id,'p id':player_id})});
    return await response.json();
  } catch (error) {
    console.error(error);
  }
}

async function manage_game() {
    document.getElementById('Hit').addEventListener('click', function() { if (hosting) {host_id=player_id} else {host_id=parseInt(document.getElementById('host id').value)};{fetch('/hit', {method: 'POST', headers: { 'Content-Type': 'application/json' },body: JSON.stringify({ 'p id': player_id, 'h id': host_id})})}})
    document.getElementById('Stand').addEventListener('click', function() { if (hosting) {host_id=player_id} else {host_id=parseInt(document.getElementById('host id').value)};{fetch('/stand', {method: 'POST', headers: { 'Content-Type': 'application/json' },body: JSON.stringify({ 'p id': player_id, 'h id': host_id})})}})
    document.getElementById('Host').addEventListener('click', function() {hosting = true; fetch('/start_game',{method: 'POST', headers:{'Content-Type': 'application/json'}, body:JSON.stringify({'id':player_id})})});
    document.getElementById('quit host').addEventListener('click', function() {hosting = false; fetch('/end_game',{method: 'POST', headers:{'Content-Type': 'application/json'}, body:JSON.stringify({'id':player_id})})});
    document.getElementById('Join').addEventListener('click', function() {if (joining) {fetch('/join_game', {method: 'POST', headers: { 'Content-Type': 'application/json' },body: JSON.stringify({ id: player_id, game: parseInt(document.getElementById('host id').value)})}).then(res => res.json()).then(data => (failed_to_connect = !data.status, connecting = data.status));} else {joining = true}});
    document.getElementById('rematch').addEventListener('click', function() {fetch('/reset_game',{method: 'POST', headers:{'Content-Type': 'application/json'}, body:JSON.stringify({'game id':player_id})})})
    while (true) {
        if (!playing) {
            if (hosting) {
                document.getElementById('Host').hidden = true
                document.getElementById('Join').hidden = true
                document.getElementById('host id').hidden = true
                document.getElementById('host wait').hidden = false
                document.getElementById('quit host').hidden = false
                document.getElementById('failed connecting').hidden = true
                getgamestate().then(game=> {if (game.state != "starting") {playing = true}})
            }
            else {
                if (joining) {
                    document.getElementById('host wait').hidden = true
                    document.getElementById('quit host').hidden = true
                    document.getElementById('quit host').hidden = true
                    document.getElementById('Host').hidden = true
                    document.getElementById('Join').hidden = false
                    document.getElementById('host id').hidden = false
                    if (failed_to_connect) {document.getElementById('failed connecting').hidden = false}
                    else {document.getElementById('failed connecting').hidden = true}
                    if (connecting) {getgamestate().then(game => {if (game.state != "starting") {playing = true}})}
                }
                else {
                    document.getElementById('host wait').hidden = true
                    document.getElementById('quit host').hidden = true
                    document.getElementById('failed connecting').hidden = true
                    document.getElementById('quit host').hidden = true
                    document.getElementById('host id').hidden = true
                    document.getElementById('Host').hidden = false
                    document.getElementById('Join').hidden = false
                }
            }
            document.getElementById('rematch').hidden = true
            document.getElementById('win screen').hidden = true
            document.getElementById('hand_title1').hidden = true
            document.getElementById('their hand').hidden = true
            document.getElementById('hand sepperator').hidden = true;
            document.getElementById('hand_title2').hidden = true;
            document.getElementById('your hand').hidden = true
            document.getElementById('Hit').hidden = true
            document.getElementById('Stand').hidden = true
        }
        else {
            getgamestate().then(
                game =>
                {
                    if (game.state == "no game found") {playing = false}
                    else {
                        if ((game.state == "host" && hosting) || (game.state == "player" && joining)) 
                        {
                            document.getElementById('Hit').hidden = false;
                            document.getElementById('Stand').hidden = false;
                        } else 
                        {
                            document.getElementById('Hit').hidden = true;
                            document.getElementById('Stand').hidden = true;
                        }
                        if (hosting) 
                        {
                            document.getElementById('their hand').innerText = game.player_cards
                            document.getElementById('your hand').innerText = game.host_cards
                        }
                        if (joining) 
                        {
                            document.getElementById('their hand').innerText = game.host_cards
                            document.getElementById('your hand').innerText = game.player_cards
                        }

                        if (game.state=="end") {
                            document.getElementById('win screen').hidden = false
                            if (game.winner == "n") {document.getElementById('win screen').innerText="Tie ;-;"}
                            if (hosting) {
                                document.getElementById('rematch').hidden = false
                                if (game.winner=="h") {document.getElementById('win screen').innerText="You Win!"}
                                if (game.winner=="p") {document.getElementById('win screen').innerText="you lose"}
                            }   
                            if (joining) {
                                document.getElementById('rematch').hidden = true
                                if (game.winner=="p") {document.getElementById('win screen').innerText="You Win!"}
                                if (game.winner=="h") {document.getElementById('win screen').innerText="you lose"}
                            }
                        } else {document.getElementById('win screen').hidden=true; document.getElementById('rematch').hidden = true}
                    }
                } 
                )
            document.getElementById('hand_title1').hidden = false
            document.getElementById('their hand').hidden = false
            document.getElementById('hand sepperator').hidden = false;
            document.getElementById('hand_title2').hidden = false;
            document.getElementById('your hand').hidden = false
            document.getElementById('host wait').hidden = true;
            document.getElementById('quit host').hidden = true;
            document.getElementById('failed connecting').hidden = true;
            document.getElementById('quit host').hidden = true;
            document.getElementById('host id').hidden = true;
            document.getElementById('Host').hidden = true;
            document.getElementById('Join').hidden = true;
        }
        await sleep(250)
    }
}
player_id = 0
getAndAlertId().then(id => {document.getElementById('player id').innerText = "player id: "+id.id; player_id=id.id});

manage_game()