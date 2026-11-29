// Throw these from routes: they become { error, message } JSON with the right status
class HttpError extends Error {
  constructor(status, code, message) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
}

module.exports = HttpError;
