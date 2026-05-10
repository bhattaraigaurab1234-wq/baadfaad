const axios = require('axios');

const MERCHANT_CODE = process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST';
const BASE_URL = process.env.ESEWA_BASE_URL || 'https://uat.esewa.com.np';

function buildEsewaFormData({ amount, transactionId }) {
  return {
    amt:  amount,
    psc:  0,
    pdc:  0,
    txAmt: 0,
    tAmt: amount,
    pid:  transactionId,
    scd:  MERCHANT_CODE,
    su:   process.env.ESEWA_SUCCESS_URL,
    fu:   process.env.ESEWA_FAILURE_URL,
    esewaUrl: `${BASE_URL}/epay/main`
  };
}

async function verifyEsewaPayment({ oid, amt, refId }) {
  try {
    const res = await axios.get(`${BASE_URL}/epay/transrec`, {
      params: { amt, scd: MERCHANT_CODE, pid: oid, rid: refId },
      timeout: 10000
    });
    return res.data && res.data.includes('<response>Success</response>');
  } catch (err) {
    console.error('eSewa verification failed:', err.message);
    return false;
  }
}

module.exports = { buildEsewaFormData, verifyEsewaPayment };
