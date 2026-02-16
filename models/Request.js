const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({

    fromUser: {

        type: mongoose.Schema.Types.ObjectId,
        ref: "User"

    },

    toUser: {

        type: mongoose.Schema.Types.ObjectId,
        ref: "User"

    },

    status: {

        type: String,

        default: "pending"

        // pending, accepted, rejected

    }

});

module.exports = mongoose.model("Request", requestSchema);
