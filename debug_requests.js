const mongoose = require("mongoose");
const Request = require("./models/Request");
const User = require("./models/User");
const connectDB = require("./config/db");

// Mocking the environment if needed, or just connecting
// We need to know the DB URI. 
// Assuming it's in config/db.js or we can deduce it.
// Let's read config/db.js first to be sure, or just try to require it.

async function runDebug() {
    await connectDB();

    console.log("Connected to DB");

    const users = await User.find({});
    console.log("Users found:", users.length);
    users.forEach(u => console.log(`User: ${u.name} (${u._id})`));

    const requests = await Request.find({});
    console.log("Total Requests:", requests.length);

    for (const r of requests) {
        const from = await User.findById(r.fromUser);
        const to = await User.findById(r.toUser);
        console.log(`REQ ${r._id}: ${from ? from.name : 'Unknown'}(${r.fromUser}) -> ${to ? to.name : 'Unknown'}(${r.toUser}) [${r.status}]`);
    }

    mongoose.connection.close();
}

runDebug().catch(err => console.error(err));
