import { ship, GameBoard, player } from "./game.js";
import { renderBoard } from "./domController.js";

let humanBoardData;
let computerBoardData;
let activeTurn;

const computerContainer = document.querySelector('#computer-board-container');
const humanContainer = document.querySelector('#human-board-container');
const restartBtn = document.querySelector('#restart-btn');

let currentOrientation = 'horizontal';
let shipsPlaced = 0;
let draggedShipLength;
let draggedShipElement;

const rotateBtn = document.querySelector('#rotate-btn');
const setupControls = document.querySelector('#setup-controls');
const shipyard = document.querySelector('#shipyard');

// =======================================================
// SETUP & ROTATION LAYOUT
// =======================================================
rotateBtn.addEventListener('click', () => {
    currentOrientation = currentOrientation === 'horizontal' ? 'vertical' : 'horizontal';
    rotateBtn.innerText = `Current Rotation: ${currentOrientation.toUpperCase()}`;
});

shipyard.addEventListener('dragstart', (event) => {
    if (!event.target.classList.contains('draggable-ship')) return; 
    draggedShipLength = parseInt(event.target.dataset.length);
    draggedShipElement = event.target;
});

humanContainer.addEventListener('dragover', (event) => {
    event.preventDefault(); 
});

humanContainer.addEventListener('drop', (event) => {
    event.preventDefault();
    
    if (!event.target.classList.contains('grid-square')) return;

    const targetX = parseInt(event.target.dataset.x);
    const targetY = parseInt(event.target.dataset.y);

    const placementSuccess = humanBoardData.placeShip(targetX, targetY, draggedShipLength, currentOrientation);

    if (placementSuccess) {
        // FIX: Hide the element instead of permanently deleting it from the DOM
        draggedShipElement.classList.add('hidden');
        renderBoard(humanContainer, humanBoardData, false);
        shipsPlaced++;

        if (shipsPlaced === 5) {
            setupControls.classList.add('hidden');
            activeTurn = 'player'; 
            alert("All ships placed! Attack the enemy radar!");
        }
    } else {
        alert("Invalid placement! Ships cannot overlap or go out of bounds.");
    }
});

// =======================================================
// GAME LIFECYCLE INITIALIZER
// =======================================================
function initGame(){
    computerBoardData = new GameBoard();
    humanBoardData = new GameBoard();
    activeTurn = 'setup'; 
    shipsPlaced = 0;

    // FIX: Bring back the shipyard UI panel on reset
    setupControls.classList.remove('hidden');
    
    // FIX: Un-hide all the draggable ships so they can be placed again
    const allDraggableShips = document.querySelectorAll('.draggable-ship');
    allDraggableShips.forEach(shipEl => shipEl.classList.remove('hidden'));

    placeRandomShip(computerBoardData);
    
    renderBoard(computerContainer, computerBoardData, true);
    renderBoard(humanContainer, humanBoardData, false);
}

function placeRandomShip(board) {
    const fleet = [5, 4, 3, 3, 2];
    fleet.forEach((shipLength) => {
        let isPlaced = false;
        while (!isPlaced) {
            const randX = Math.floor(Math.random() * 10);
            const randY = Math.floor(Math.random() * 10);
            const randOrientation = Math.random() > 0.5 ? 'horizontal' : 'vertical';

            isPlaced = board.placeShip(randX, randY, shipLength, randOrientation);
        }
    });
}

// =======================================================
// TURN EXECUTION (HUMAN & COMPUTER)
// =======================================================
computerContainer.addEventListener('click', (event) => {
    if (activeTurn !== 'player') return;
    
    // FIX: Changed .contains() to .classList.contains() to prevent browser crash
    if (!event.target.classList.contains('grid-square')) return;
    
    if (event.target.classList.contains('hit') || event.target.classList.contains('miss')){
        alert('You already shot there! Pick a new target.');
        return;
    }

    let targetX = parseInt(event.target.dataset.x);
    let targetY = parseInt(event.target.dataset.y);

    computerBoardData.receiveAttack(targetX, targetY);
    renderBoard(computerContainer, computerBoardData, true);

    if(computerBoardData.allShipsSunk()){
        alert(`VICTORY!!`);
        activeTurn = 'game-over';
        return;
    }

    activeTurn = 'computer';
    setTimeout(triggerComputerTurn, 600);
});

function triggerComputerTurn(){
    console.log(`The computer is thinking...`);
    
    let isValidMove = false;
    let targetX, targetY;

    while(!isValidMove){
        targetX = Math.floor(Math.random() * 10);
        targetY = Math.floor(Math.random() * 10);

        const alreadyHit = humanBoardData.successfulHits.some((coord) => targetX === coord[0] && targetY === coord[1]);
        const alreadyMiss = humanBoardData.missedShots.some((coord) => targetX === coord[0] && targetY === coord[1]);

        if (!alreadyHit && !alreadyMiss) isValidMove = true;
    }

    humanBoardData.receiveAttack(targetX, targetY);
    renderBoard(humanContainer, humanBoardData, false);
    
    if (humanBoardData.allShipsSunk()){
        alert(`YOU'VE LOST`);
        activeTurn = 'game-over';
        return;
    }
    activeTurn = 'player';
}

restartBtn.addEventListener('click', initGame);

// Fire up the application for the first time
initGame();
