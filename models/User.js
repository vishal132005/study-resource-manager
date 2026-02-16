const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {

        type: String,
        required: true

    },

    email: {

        type: String,
        required: true,
        unique: true

    },

    password: {

        type: String,
        required: true

    },
        bio: {

        type: String,
        default: ""

    },
    profileImage: {

    type: String,
    default: "default.png"

}


});

module.exports = mongoose.model("User", userSchema);
