// Old-style constructor, depends on global Neuron
function Network(inputNodes, hiddenNodes, outputNodes) {
    var i;
    this.inputNodes = inputNodes;
    this.hiddenNodes = hiddenNodes;
    this.outputNodes = outputNodes;

    this.hiddenLayer = [];
    for (i = 0; i < hiddenNodes; i++) {
        this.hiddenLayer.push(new Neuron(inputNodes));
    }

    this.outputLayer = [];
    for (i = 0; i < outputNodes; i++) {
        this.outputLayer.push(new Neuron(hiddenNodes));
    }
}

Network.prototype.feedForward = function (inputArray) {
    var hiddenOutputs = [];
    var outputs = [];
    var i;
    for (i = 0; i < this.hiddenLayer.length; i++) {
        hiddenOutputs.push(this.hiddenLayer[i].feedForward(inputArray));
    }
    for (i = 0; i < this.outputLayer.length; i++) {
        outputs.push(this.outputLayer[i].feedForward(hiddenOutputs));
    }
    return outputs;
};

Network.prototype.backpropagate = function (inputArray, targetArray, learningRate) {
    // forward
    this.feedForward(inputArray);

    var i, j;
    var outputDeltas = [];
    for (i = 0; i < this.outputLayer.length; i++) {
        var neuron = this.outputLayer[i];
        var error = targetArray[i] - neuron.output;
        outputDeltas.push(error * neuron.derivative(neuron.output));
    }

    var hiddenDeltas = [];
    for (i = 0; i < this.hiddenLayer.length; i++) {
        var hNeuron = this.hiddenLayer[i];
        var err = 0;
        for (j = 0; j < this.outputLayer.length; j++) {
            err += this.outputLayer[j].weights[i] * outputDeltas[j];
        }
        hiddenDeltas.push(err * hNeuron.derivative(hNeuron.output));
    }

    // update output layer
    for (i = 0; i < this.outputLayer.length; i++) {
        var outN = this.outputLayer[i];
        for (j = 0; j < outN.weights.length; j++) {
            outN.weights[j] += learningRate * outputDeltas[i] * this.hiddenLayer[j].output;
        }
        outN.bias += learningRate * outputDeltas[i];
    }

    // update hidden layer
    for (i = 0; i < this.hiddenLayer.length; i++) {
        var hn = this.hiddenLayer[i];
        for (j = 0; j < hn.weights.length; j++) {
            hn.weights[j] += learningRate * hiddenDeltas[i] * inputArray[j];
        }
        hn.bias += learningRate * hiddenDeltas[i];
    }
};

window.Network = Network;