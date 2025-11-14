// Old-style constructor, attaches to global scope.
function Neuron(numInputs) {
    var i;
    this.weights = [];
    for (i = 0; i < numInputs; i++) {
        this.weights.push(Math.random() * 2 - 1);
    }
    this.bias = Math.random() * 2 - 1;
    this.output = 0;
}

Neuron.prototype.activate = function (sum) {
    return 1 / (1 + Math.exp(-sum));
};

Neuron.prototype.derivative = function (output) {
    return output * (1 - output);
};

Neuron.prototype.feedForward = function (inputs) {
    var sum = this.bias;
    var i;
    for (i = 0; i < this.weights.length; i++) {
        sum += inputs[i] * this.weights[i];
    }
    this.output = this.activate(sum);
    return this.output;
};

// expose globally (1999 browsers: globals only)
window.Neuron = Neuron;