// 404 handler for unmatched routes
const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

// Global error handler
const errorHandler = (err, _req, res, _next) => {
  // console.error(`[${new Date().toISOString()}] ${err.message}`);
  // console.error(err.stack);
  res
    .status(err.status || 500)
    .json({ success: false, message: err.message || "Internal server error" });
};

module.exports = { notFound, errorHandler };
