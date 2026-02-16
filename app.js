const express = require("express");
const session = require("express-session");
const connectDB = require("./config/db");
const upload = require("./config/multer");
const path = require("path");
const bcrypt = require("bcrypt");
const User = require("./models/User");
const Skill = require("./models/Skill");
const Request = require("./models/Request");




const app = express();

// Connect Database
connectDB();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
// Middleware to protect routes
const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    res.redirect("/login");
};

// Request Logger
app.use((req, res, next) => {
    console.log(`Request made to: ${req.url}`);
    next();
});


// Session
app.use(session({
    secret: "skillswap",
    resave: false,
    saveUninitialized: false
}));

// Route
app.get("/", (req, res) => {
    res.render("index");
});

app.get("/add-skill", isAuthenticated, (req, res) => {
    res.render("addSkill");
});

app.post("/add-skill", isAuthenticated, async (req, res) => {

    let { name } = req.body;

    let skill = new Skill({

        name,

        user: req.session.user._id

    });

    await skill.save();

    res.redirect("/dashboard");

});


app.get("/login", (req, res) => {
    res.render("login");
});
 app.get("/profile", async (req, res) => {

if (!req.session.user) {
return res.redirect("/login");
}

const userId = req.session.user._id;

const user = await User.findById(userId);

const connections = await Request.countDocuments({

$or: [
{ fromUser: userId, status: "accepted" },
{ toUser: userId, status: "accepted" }
]

});

res.render("profile", { user, connections });

});

app.get("/edit-profile", async (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const user = await User.findById(req.session.user._id);

    res.render("editProfile", { user });

});
// POST Update Profile
app.post("/edit-profile", upload.single("profileImage"), async (req, res) => {

    const { name, email, bio } = req.body;

    const updateData = {

        name,
        email,
        bio

    };

    // if image uploaded
    if (req.file) {

        updateData.profileImage = req.file.filename;

    }

    await User.findByIdAndUpdate(req.session.user._id, updateData);

    res.redirect("/profile");

});
// View other user's profile

app.get("/user/:id", async (req, res) => {

    const user = await User.findById(req.params.id);

    const skills = await Skill.find({

        user: req.params.id

    });

    res.render("publicProfile", {

        user,

        skills

    });

});
app.get("/send-request/:id", isAuthenticated, async (req, res) => {

    await Request.create({

        fromUser: req.session.user._id,

        toUser: req.params.id

    });

    res.send("Request Sent");

});
app.get("/requests", isAuthenticated, async (req, res) => {
    console.log("Current User ID:", req.session.user._id);

    const requests = await Request.find({

        toUser: req.session.user._id,

        status: "pending"

    }).populate("fromUser");

    console.log("Fetched Requests:", requests);

    res.render("requests", { requests });

});
app.get("/accept/:id", isAuthenticated, async (req, res) => {

    await Request.findByIdAndUpdate(

        req.params.id,

        { status: "accepted" }

    );

    res.redirect("/requests");

});
app.get("/reject/:id", isAuthenticated, async (req, res) => {

    await Request.findByIdAndUpdate(

        req.params.id,

        { status: "rejected" }

    );

    res.redirect("/requests");

});

// Show all users
 app.get("/users", isAuthenticated, async (req, res) => {

try {

const users = await User.find();

const currentUserId = req.session.user._id;

// get all requests of current user
const requests = await Request.find({

$or: [
{ fromUser: currentUserId },
{ toUser: currentUserId }
]

});

res.render("users", {

users,
requests,
currentUserId

});

}

catch (err) {

console.log(err);
res.send("Error");

}

});


app.get("/register", (req, res) => {
    res.render("register");
});


app.post("/register", upload.single("profileImage"), async (req, res) => {

    try {

        const { name, email, password, bio } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {

            return res.send("Email already registered");

        }

        let profileImage = "default.png";

        if (req.file) {

            profileImage = req.file.filename;

        }

        // ✅ HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({

            name,
            email,
            password: hashedPassword, // save hashed password
            bio,
            profileImage

        });

        await user.save();

        res.redirect("/login");

    }
    catch (err) {

        console.log(err);
        res.send("Error");

    }

});

// Login Logic
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.redirect("/login");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.redirect("/login");
        }

        req.session.user = user;
        res.redirect("/dashboard");
    } catch (err) {
        console.log(err);
        res.redirect("/login");
    }
});

app.get("/browse", async (req, res) => {

const skills = await Skill.aggregate([
{
$group: {
_id: "$name",
count: { $sum: 1 }
}
}
]);

res.render("browseSkills", { skills });

});

app.get("/skill/:name", async (req, res) => {

const skills = await Skill.find({

name: req.params.name

}).populate("user");
console.log(skills); 
res.render("skillUsers", { skills });

});

app.get("/debug-session", (req, res) => {
    res.json({
        user: req.session.user,
        userId: req.session.user ? req.session.user._id : "No User",
        typeOfId: req.session.user ? typeof req.session.user._id : "N/A"
    });
});

app.get("/dashboard", isAuthenticated, (req, res) => {
    res.render("dashboard", { user: req.session.user });
});

// Logout
app.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) console.log(err);
        res.redirect("/login");
    });
});

// Listen Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
