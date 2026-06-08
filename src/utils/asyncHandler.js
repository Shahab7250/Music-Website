// Wraps async controller functions so errors are caught automatically
// Instead of writing try/catch in every controller, just wrap with this
function asyncHandler(fn) {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

module.exports = asyncHandler;
