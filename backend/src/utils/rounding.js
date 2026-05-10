function toPaisa(amount) { return Math.round(parseFloat(amount) * 100); }
function toNPR(paisa)    { return (paisa / 100).toFixed(2); }
module.exports = { toPaisa, toNPR };
