var showPlayer = document.getElementById("showPlayer");
var playerCard = document.getElementById("playerCard");

showPlayer.addEventListener("click", function togglePlayer(){
	if(showPlayer.checked){
		playerCard.style.opacity = 0;
	}
	else{
		playerCard.style.opacity = 100;
	}
});

var showCards = document.getElementById("showCards");
var eventCards = document.getElementById("eventCards");

showCards.addEventListener("click", function toggleCards(){
	if(showCards.checked){
		eventCards.style.opacity = 0;
	}
	else{
		eventCards.style.opacity = 100;
	}
});

var startGameBtn = document.getElementById("start");
var createLobby = document.getElementById("createLobby");
var joinLobby = document.getElementById("joinLobby");
var ready = document.getElementById("ready");
var readyIndicator = document.getElementById("readyIndicator");

startGameBtn.addEventListener("click", startGame);

var readyClicked = false;

ready.addEventListener("click", function(){
	readyClicked = !readyClicked;

	if(readyClicked){
		readyIndicator.style.backgroundColor = "green";
	}
	else{
		readyIndicator.style.backgroundColor = "red";
	}

	var uid = firebase.auth().currentUser.uid;

	db.collection("players").doc(uid).onSnapshot(function(doc) {
        console.log("Current data: ", doc.data());
    });
});