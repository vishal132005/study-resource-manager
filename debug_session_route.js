// ... existing code ...
app.get("/debug-session", (req, res) => {
    res.json({
        user: req.session.user,
        userId: req.session.user ? req.session.user._id : "No User",
        typeOfId: req.session.user ? typeof req.session.user._id : "N/A"
    });
});
// ... existing code ...
