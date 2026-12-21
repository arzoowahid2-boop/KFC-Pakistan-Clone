
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
    productId: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
});

const orderSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true
        },

        email: {
            type: String,
            default: ""
        },

        orderType: {
            type: String,
            enum: ["Delivery", "Pickup"],
            required: true
        },

        city: String,
        address: String,
        landmark: String,

        items: {
            type: [orderItemSchema],
            required: true
        },

        subtotal: {
            type: Number,
            required: true
        },

        delivery: {
            type: Number,
            default: 0
        },

        donation: {
            type: Number,
            default: 0
        },

        total: {
            type: Number,
            required: true
        },

        paymentMethod: {
            type: String,
            enum: ["Cash", "Online"],
            default: "Cash"
        },

        orderStatus: {
            type: String,
            enum: ["Pending", "Preparing", "Delivered", "Cancelled"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
