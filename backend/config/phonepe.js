const { StandardCheckoutClient, Env } = require("@phonepe-pg/pg-sdk-node");
const { PHONEPE_CLIENT_ID, PHONEPE_CLIENT_SECRET, PHONEPE_CLIENT_VERSION, NODE_ENV } = require("./env");

let _client = null;
let _anClient = null;

function getPhonePe() {
  if (!_client) {
    const env = NODE_ENV === "production" ? Env.PRODUCTION : Env.SANDBOX;
    _client = StandardCheckoutClient.getInstance(
      PHONEPE_CLIENT_ID,
      PHONEPE_CLIENT_SECRET,
      Number(PHONEPE_CLIENT_VERSION) || 1,
      env
    );
  }
  return _client;
}

// Akshay Nidhi uses same client (separate merchant ID handled via env if needed)
function getAkshayNidhiPhonePe() {
  if (!_anClient) {
    const env = NODE_ENV === "production" ? Env.PRODUCTION : Env.SANDBOX;
    _anClient = StandardCheckoutClient.getInstance(
      process.env.PHONEPE_AN_CLIENT_ID || PHONEPE_CLIENT_ID,
      process.env.PHONEPE_AN_CLIENT_SECRET || PHONEPE_CLIENT_SECRET,
      Number(PHONEPE_CLIENT_VERSION) || 1,
      env
    );
  }
  return _anClient;
}

module.exports = { getPhonePe, getAkshayNidhiPhonePe };
