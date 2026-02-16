 const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema({

name: {
type: String,
required: true
},

user: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",   // 🔥 THIS IS VERY IMPORTANT
required: true
}

});

module.exports = mongoose.model("Skill", skillSchema);
