// File: /neural-network-playground/neural-network-playground/js/main.js

document.addEventListener('DOMContentLoaded', () => {
    // Display a message box to the user
    function showMessage(message, duration = 3000) {
        const existingOverlay = document.querySelector('.message-box-overlay');
        if (existingOverlay) existingOverlay.remove();
        
        const overlay = document.createElement('div');
        overlay.className = 'message-box-overlay';
        document.body.appendChild(overlay);

        const messageBox = document.createElement('div');
        messageBox.className = 'message-box';
        messageBox.innerHTML = `
            <p class="text-lg font-medium">${message}</p>
            <button class="mt-4 px-4 py-2 bg-gray-200 rounded-lg text-gray-700 hover:bg-gray-300">OK</button>
        `;
        document.body.appendChild(messageBox);

        const closeButton = messageBox.querySelector('button');
        closeButton.onclick = () => {
            messageBox.remove();
            overlay.remove();
        };

        setTimeout(() => {
            if (messageBox) messageBox.remove();
            if (overlay) overlay.remove();
        }, duration);
    }

    // Removed canvas usage — this project uses an HTML table grid instead.
    const trainBtn = document.getElementById('trainBtn');
    const resetBtn = document.getElementById('resetBtn');
    const predictBtn = document.getElementById('predictBtn');
    const epochsEl = document.getElementById('epochs');
    const lossEl = document.getElementById('loss');

    // Main logic using old JS features only.
    var LEARNING_RATE = 0.1;
    var EPOCHS = 5000;
    var GRID_CELL = 10; // pixels
    var GRID_W = 400;
    var GRID_H = 300;

    // Simple data for the XOR problem
    var trainingData = [
        { input: [0, 0], output: [0] },
        { input: [0, 1], output: [1] },
        { input: [1, 0], output: [1] },
        { input: [1, 1], output: [0] }
    ];

    var network = null;
    var currentEpoch = 0;
    var trainingInterval = null;

    function initNetwork() {
        network = new Network(2, 4, 1); // 2 inputs, 4 hidden neurons, 1 output
    }

    function createGrid() {
        var rows = Math.floor(GRID_H / GRID_CELL);
        var cols = Math.floor(GRID_W / GRID_CELL);
        var table = document.getElementById('grid');
        // remove old content
        while (table.firstChild) {
            table.removeChild(table.firstChild);
        }

        for (var r = 0; r < rows; r++) {
            var tr = document.createElement('tr');
            for (var c = 0; c < cols; c++) {
                var td = document.createElement('td');
                td.style.width = GRID_CELL + 'px';
                td.style.height = GRID_CELL + 'px';
                (function(rr, cc, cell){
                    cell.onclick = function () {
                        cellClicked(rr, cc, cell);
                    };
                })(r, c, td);
                tr.appendChild(td);
            }
            table.appendChild(tr);
        }
    }

    function predictCell(r, c) {
        var cols = Math.floor(GRID_W / GRID_CELL);
        var rows = Math.floor(GRID_H / GRID_CELL);
        var x = (c * GRID_CELL + GRID_CELL / 2) / GRID_W;
        var y = (r * GRID_CELL + GRID_CELL / 2) / GRID_H;
        var out = network.feedForward([x, y])[0];
        return out;
    }

    function drawGrid() {
        var table = document.getElementById('grid');
        var rows = table.rows.length;
        for (var r = 0; r < rows; r++) {
            var cols = table.rows[r].cells.length;
            for (var c = 0; c < cols; c++) {
                var out = predictCell(r, c);
                var colorValue = Math.floor(out * 255);
                var rcol = colorValue;
                var bcol = 255 - colorValue;
                table.rows[r].cells[c].style.backgroundColor = 'rgb(' + rcol + ',0,' + bcol + ')';
                table.rows[r].cells[c].style.border = '1px solid #fff';
            }
        }

        // mark training points (corners)
        for (var i = 0; i < trainingData.length; i++) {
            var tx = Math.floor(trainingData[i].input[0] * (GRID_W - 1));
            var ty = Math.floor(trainingData[i].input[1] * (GRID_H - 1));
            var colIndex = Math.floor(tx / GRID_CELL);
            var rowIndex = Math.floor(ty / GRID_CELL);
            if (rowIndex >= 0 && rowIndex < table.rows.length && colIndex >= 0 && colIndex < table.rows[0].cells.length) {
                var cell = table.rows[rowIndex].cells[colIndex];
                cell.style.backgroundColor = (trainingData[i].output[0] === 1) ? '#059669' : '#DC2626';
                cell.style.border = '1px solid #000';
            }
        }
    }

    function train() {
        if (trainingInterval) { alert('Training already in progress.'); return; }
        alert('Training started.');
        trainingInterval = window.setInterval(function () {
            if (currentEpoch >= EPOCHS) {
                window.clearInterval(trainingInterval);
                trainingInterval = null;
                alert('Training complete.');
                return;
            }
            // simple shuffle (Fisher-Yates)
            for (var i = trainingData.length - 1; i > 0; i--) {
                var j = Math.floor(Math.random() * (i + 1));
                var tmp = trainingData[i];
                trainingData[i] = trainingData[j];
                trainingData[j] = tmp;
            }

            var totalLoss = 0;
            for (var k = 0; k < trainingData.length; k++) {
                network.backpropagate(trainingData[k].input, trainingData[k].output, LEARNING_RATE);
                var pred = network.feedForward(trainingData[k].input);
                var err = trainingData[k].output[0] - pred[0];
                totalLoss += err * err;
            }

            currentEpoch++;
            document.getElementById('epochs').innerHTML = currentEpoch;
            document.getElementById('loss').innerHTML = (totalLoss / trainingData.length).toFixed(4);

            drawGrid();
        }, 20);
    }

    function resetNetwork() {
        if (trainingInterval) {
            window.clearInterval(trainingInterval);
            trainingInterval = null;
        }
        initNetwork();
        currentEpoch = 0;
        document.getElementById('epochs').innerHTML = '0';
        document.getElementById('loss').innerHTML = 'Calculating...';
        drawGrid();
        alert('Network reset.');
    }

    function cellClicked(r, c, cell) {
        if (trainingInterval) {
            alert('Training in progress. Please wait or reset.');
            return;
        }
        var out = predictCell(r, c);
        var msg = 'Prediction: ' + out.toFixed(4) + ' (0..1)';
        alert(msg);
        cell.style.border = '2px solid #000';
    }

    function attachHandlers() {
        var trainBtn = document.getElementById('trainBtn');
        var resetBtn = document.getElementById('resetBtn');
        var predictBtn = document.getElementById('predictBtn');

        trainBtn.onclick = train;
        resetBtn.onclick = resetNetwork;
        predictBtn.onclick = function () { alert('Click a cell in the grid to see prediction.'); };
    }

    // Initial setup
    createGrid();
    initNetwork();
    attachHandlers();
    drawGrid();
});