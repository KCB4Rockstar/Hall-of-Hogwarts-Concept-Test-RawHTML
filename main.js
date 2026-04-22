//FOR FIREBASE
const db = firebase.firestore();

function signIn(){ //sign user into firebase
	if(firebase.auth().currentUser)
		signOut();

	firebase.auth().signInAnonymously().catch(function(error) {
		// Handle Errors here.
		var errorCode = error.code;
		var errorMessage = error.message;
		console.log(errorMessage);
	});
	console.log("Signed in successfully.");
}

function signOut(){ //sign user out of firebase
	var delUser = firebase.auth().currentUser;

	firebase.auth().signOut();
	console.log("Signed out successfully.");

	delUser.delete();
}
//END OF FIREBASE

function genTile() {
	return {
		location: "",
		type: 0,
		rotation: 0,
		flipped: 0,
		top: 0,
		bottom: 0,
		left: 0,
		right: 0
	};
}

function rotateTile(tile, rot, anti = false) {
	if (anti) {
		for (var i = 0; i < rot; i++) {
			var temp = tile.top;

			tile.top = tile.right;
			tile.right = tile.bottom;
			tile.bottom = tile.left;
			tile.left = temp;
		}
	}
	else {
		for (var i = 0; i < rot; i++) {
			var temp = tile.top;

			tile.top = tile.left;
			tile.left = tile.bottom;
			tile.bottom = tile.right;
			tile.right = temp;
		}
	}

	return tile;
}

function generateSchedule() {
	var schedule = [];
	for (schedule = [], i = 0; i < 7; ++i) schedule[i] = i + 1;

	function shuffle(array) {
		var tmp, current, top = array.length;
		if (top) while (--top) {
			current = Math.floor(Math.random() * (top + 1));
			tmp = array[current];
			array[current] = array[top];
			array[top] = tmp;
		}
		return array;
	}

	schedule = shuffle(schedule);
	return schedule;
}

var board = [];
var gameStarted = false;

function startGame() {
	var userCreated = false;
	for(var i=0;i<5;i++){
		if(firebase.auth().currentUser==null){
			signIn();
		}
		else{
			userCreated = true;
			break;
		}
	}

	if(!userCreated){
		alert("Session could not be created. User could not be signed in. You may be missing a proper internet connection.");
		return;
	}

	console.log(firebase.auth().currentUser.uid);

	var name = prompt("Enter a User Name");
	var passcode = prompt("Enter a Lobby Passcode");
	var uid = firebase.auth().currentUser.uid;

	var hostPlayer = {
		name: name,
		uid: uid,
		avatar: "",
		position: 1,
		schedule: generateSchedule(),
		schedulePos: 0,
		cards: [],
		modifiers: 0,
		ready: false
	}

	var lobbyId;

	var lobby = {
		passcode: passcode,
		board: [],
		highlighted: [],
		selected: [],
		players: {
			[hostPlayer.uid]: hostPlayer
		},
		status: {
			playerTurn: 1,
			numPlayers: 1
		}
	};

	generateBoard();
	console.log(board)
	renderBoard();

	/*
	db.collection("lobbies").add(lobby)
	.then(function (docRef) {
		//console.log("Document written with ID: ", docRef.id);
		lobbyId = docRef.id;
		console.log("Lobby Created");
		setPlayerLobby(uid, lobbyId)
		generateBoard();
		renderBoard();
		db.collection("lobbies").doc(docRef.id).update({
			board: board
		});
	})
	.catch(function (error) {
		alert("Session could not be created. Connection failed to online server. (1)");
		console.error("Error adding document: ", error);
	});
	*/

	function generateBoard(){
		board = [];
		gameStarted = true;

		//classroom, star, four, three, two, corner
		var types = [7, 1, 4, 7, 7, 7];
		var classes = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
		var classCount = 0;

		var boardCount = 0;

		for (var i = 1; i <= 33; i++) {
			boardCount++;

			var t = genTile();

			var pos = i;

			var type = Math.floor((Math.random() * 6));

			while (types[type] === 0) {
				type = Math.floor((Math.random() * 6));
			}

			types[type]--;

			if (type === 0) {
				t.type = classes[classCount];
				classCount++;
			}
			else {
				t.type = type;
			}

			var rot = Math.floor((Math.random() * 4) + 1);

			t.location = "t" + pos;
			t.rotation = rot;

			if (type !== 1 || type !== 2) { //not star and not 4 way
				if (type === 0) { //classroom
					t.top = 1;
				}
				else if (type === 3) { //3 way
					t.top = 1;
					t.left = 1;
					t.bottom = 1;
				}
				else if (type === 4) { //2 way
					t.top = 1;
					t.bottom = 1;
				}
				else if (type === 5) { //corner
					t.top = 1;
					t.left = 1;
				}
				t = rotateTile(t, rot);
			}
			else { //star or 4 way
				t.top = 1;
				t.bottom = 1;
				t.left = 1;
				t.right = 1;
			}

			board.push(t);
		}
	}
}

function flipTile(t) {
	var el = document.getElementById(t.location);
	if (t.flipped === 1) {
		return '<img src="img/' + t.type + '.png" alt="tileImg" class="tileImg">';
	}
	else {
		return '<img src="img/down.png" alt="tileImg" class="tileImg">';
	}
}

document.getElementById("board").addEventListener("click", function (event) {
	var parent = event.target.parentElement.id;
	var loc = parseInt(parent.slice(1)) - 1;
	var clickedTile = board[loc];

	if (clickedTile !== undefined) {
		if (clickedTile.flipped === 1) {
			clickedTile.flipped = 0;
		}
		else {
			clickedTile.flipped = 1;
		}
		renderBoard();
	}
	else if (gameStarted === false) {
		alert("You must begin a game with at least 2 players first.");
	}
});

function renderBoard() {
	for (var i = 0; i < 33; i++) {
		var t = board[i];

		var el = document.getElementById(t.location);
		el.innerHTML = flipTile(t);
		var deg = t.rotation * 90;
		el.childNodes[0].style.transform = "rotate(" + deg + "deg)";
	}
}

function setPlayerLobby(uid, lobby){
	db.collection("players").doc(uid).set({
		lobby: lobby
	}).then(function() {
	    console.log("Player Lobby Saved");
	})
	.catch(function(error) {
		console.error("Error writing document: ", error);
	});
}