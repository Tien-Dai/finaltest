
let isGameRunning = false;
let timerInterval;
let seconds = 0;
let movesCount = 0;

const WINNING_STATE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 'black'];
let boardState = [...WINNING_STATE];
const ROWS = 3;
const COLS = 4;
const TOTAL_CELLS = ROWS * COLS;

const startButton = document.getElementById('startButton');
const timerDisplay = document.getElementById('timer');
const movesDisplay = document.getElementById('movesDisplay');
const gameBoardContainer = document.querySelector('.grid');
const historyBody = document.getElementById('historyBody');
let historyCount = 0;


startButton.addEventListener('click', handleStartStop);
document.addEventListener('keydown', handleKeyDown);

document.addEventListener('DOMContentLoaded', () => {
    reorderCellsInDOM(WINNING_STATE);
    updateBoardStateFromDOM();
});


function startTimer() {
    clearInterval(timerInterval);
    seconds = 0;
    if (movesDisplay) movesDisplay.textContent = '0';
    timerDisplay.textContent = '00:00';
    timerInterval = setInterval(() => {
        seconds++;
        const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
        const secs = String(seconds % 60).padStart(2, '0');
        timerDisplay.textContent = `${mins}:${secs}`;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}


function shuffleBoard(array, shuffles = 100) {
    let newArray = [...array];
    for (let i = 0; i < shuffles; i++) {
        let blackIndex = newArray.indexOf('black');
        let possibleMoves = [];
        let blackRow = Math.floor(blackIndex / COLS);
        let blackCol = blackIndex % COLS;


        if (blackRow > 0) possibleMoves.push(blackIndex - COLS);
        if (blackRow < ROWS - 1) possibleMoves.push(blackIndex + COLS);
        if (blackCol > 0) possibleMoves.push(blackIndex - 1);
        if (blackCol < COLS - 1) possibleMoves.push(blackIndex + 1);

        if (possibleMoves.length > 0) {
            const randomIndex = Math.floor(Math.random() * possibleMoves.length);
            const swapIndex = possibleMoves[randomIndex];
            [newArray[blackIndex], newArray[swapIndex]] = [newArray[swapIndex], newArray[blackIndex]];
        }
    }
    return newArray;
}

function handleStartStop() {
    if (!isGameRunning) {

        isGameRunning = true;
        startButton.textContent = 'Kết thúc';
        movesCount = 0;

        boardState = shuffleBoard(WINNING_STATE, 100);
        reorderCellsInDOM(boardState);
        startTimer();
    } else {

        isGameRunning = false;
        startButton.textContent = 'Bắt đầu';
        stopTimer();

        boardState = [...WINNING_STATE];
        reorderCellsInDOM(boardState);
    }
}

function reorderCellsInDOM(state) {
    const fragment = document.createDocumentFragment();
    const cellsMap = new Map();

    gameBoardContainer.querySelectorAll('.cell').forEach(cell => {
        const value = cell.classList.contains('black-cell') ? 'black' : parseInt(cell.textContent.trim());
        cellsMap.set(value, cell);
    });

    state.forEach(value => {
        const cell = cellsMap.get(value);
        if (cell) {
            fragment.appendChild(cell);
        }
    });

    gameBoardContainer.innerHTML = '';
    gameBoardContainer.appendChild(fragment);
}

function updateBoardStateFromDOM() {
    const currentCells = Array.from(gameBoardContainer.children);
    boardState = currentCells.map(cell => {
        if (cell.classList.contains('black-cell')) {
            return 'black';
        }
        return parseInt(cell.textContent.trim());
    });
}

function performSwap(blackIndex, targetIndex) {

    const currentCells = Array.from(gameBoardContainer.children);

    const blackCell = currentCells[blackIndex];
    const targetCell = currentCells[targetIndex];

    if (!blackCell || !targetCell) return;

    console.log(`Swapping: black at ${blackIndex}, target at ${targetIndex}`);


    const parent = gameBoardContainer;

    const newCells = [...currentCells];

    [newCells[blackIndex], newCells[targetIndex]] = [newCells[targetIndex], newCells[blackIndex]];

    parent.innerHTML = '';
    newCells.forEach(cell => parent.appendChild(cell));

    updateBoardStateFromDOM();

    movesCount++;
    if (movesDisplay) movesDisplay.textContent = movesCount;

    addMoveToHistory(movesCount);
    checkWin();
}

function handleKeyDown(event) {
    if (!isGameRunning) return;

    const currentCells = Array.from(gameBoardContainer.children);
    const blackIndex = currentCells.findIndex(cell => cell.classList.contains('black-cell'));

    if (blackIndex === -1) return;

    const blackRow = Math.floor(blackIndex / COLS);
    const blackCol = blackIndex % COLS;

    let targetIndex = -1;

    switch (event.key) {
        case 'ArrowUp': case 'w': case 'W': 
            if (blackRow < ROWS - 1) targetIndex = blackIndex + COLS;
            break;
        case 'ArrowDown': case 's': case 'S': 
            if (blackRow > 0) targetIndex = blackIndex - COLS;
            break;
        case 'ArrowLeft': case 'a': case 'A': 
            if (blackCol < COLS - 1) targetIndex = blackIndex + 1;
            break;
        case 'ArrowRight': case 'd': case 'D': 
            if (blackCol > 0) targetIndex = blackIndex - 1;
            break;
        default: return;
    }

    if (targetIndex !== -1) {
        event.preventDefault();
        console.log(`Key: ${event.key}, Black: ${blackIndex}, Target: ${targetIndex}`);
        performSwap(blackIndex, targetIndex);
    }
}


function arraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }
    return true;
}

function checkWin() {
    if (arraysEqual(boardState, WINNING_STATE)) {
        isGameRunning = false;
        stopTimer();
        startButton.textContent = 'Bắt đầu';

        setTimeout(() => {
            alert(`YOU WIN! Nhấn OK để chơi lại `);
        }, 100);

        addHistoryRecord(movesCount, timerDisplay.textContent);
    }
}


function addMoveToHistory(moveNumber) {
    if (movesDisplay) {
        movesDisplay.textContent = moveNumber;
    }
}

function addHistoryRecord(moves, time) {
    historyCount++;
    const newRow = historyBody.insertRow();
    newRow.insertCell().textContent = historyCount;
    newRow.insertCell().textContent = moves;
    newRow.insertCell().textContent = time;
}


function printBoardState() {
    console.log('Current Board State:');
    for (let i = 0; i < ROWS; i++) {
        let row = '';
        for (let j = 0; j < COLS; j++) {
            row += boardState[i * COLS + j] + '\t';
        }
        console.log(row);
    }
    console.log('---');
}


gameBoardContainer.addEventListener('click', (event) => {
    if (!isGameRunning) return;

    const clickedCell = event.target;
    if (!clickedCell.classList.contains('cell') || clickedCell.classList.contains('black-cell')) return;

    const currentCells = Array.from(gameBoardContainer.children);
    const clickedIndex = currentCells.indexOf(clickedCell);
    const blackIndex = currentCells.findIndex(cell => cell.classList.contains('black-cell'));

    const clickedRow = Math.floor(clickedIndex / COLS);
    const clickedCol = clickedIndex % COLS;
    const blackRow = Math.floor(blackIndex / COLS);
    const blackCol = blackIndex % COLS;


    const isAdjacent = (Math.abs(clickedRow - blackRow) === 1 && clickedCol === blackCol) ||
        (Math.abs(clickedCol - blackCol) === 1 && clickedRow === blackRow);

    if (isAdjacent) {
        performSwap(blackIndex, clickedIndex);
    }
});

console.log('Game script loaded successfully!');