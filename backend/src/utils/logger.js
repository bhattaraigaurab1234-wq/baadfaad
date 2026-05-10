function logPayment(event, data) {
  console.log(JSON.stringify({ event, ...data, ts: new Date().toISOString() }));
}
function logError(context, error) {
  console.error(JSON.stringify({ context, message: error.message, ts: new Date().toISOString() }));
}
module.exports = { logPayment, logError };
