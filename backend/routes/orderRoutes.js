
const express = require("express");
const router = express.Router();

const {
    createOrder,
    getOrders,
    updateOrderStatus
} = require("../controllers/orderController");

// POST new order
router.post("/", createOrder);

// GET all orders
router.get("/", getOrders);

// UPDATE order status
router.patch("/:id/status", updateOrderStatus);

module.exports = router;
