
const Order = require("../models/orderModel");
const Product = require("../models/productModel");

// PLACE NEW ORDER
const createOrder = async (req, res) => {
    try {
        const {
            customerName,
            phone,
            email,
            orderType,
            city,
            address,
            landmark,
            items,
            donation,
            paymentMethod
        } = req.body;

        // Basic validation
        if (
            !customerName ||
            !phone ||
            !orderType ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required order details."
            });
        }

        const normalizedOrderType =
            orderType.toLowerCase() === "delivery"
                ? "Delivery"
                : orderType.toLowerCase() === "pickup"
                ? "Pickup"
                : null;

        if (!normalizedOrderType) {
            return res.status(400).json({
                success: false,
                message: "Invalid order type."
            });
        }

        if (
            normalizedOrderType === "Delivery" &&
            (!city || !address)
        ) {
            return res.status(400).json({
                success: false,
                message: "City and address are required for delivery."
            });
        }

        // Verify products and prices from database
        let subtotal = 0;
        const verifiedItems = [];

        for (const item of items) {
            const productId = String(
                item.productId || item.id || ""
            );

            const quantity = Number(item.quantity);

            if (
                !productId ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity."
                });
            }

            const product = await Product.findOne({ productId });

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: `Product not found: ${productId}`
                });
            }

            const itemTotal = product.price * quantity;
            subtotal += itemTotal;

            verifiedItems.push({
                productId: product.productId,
                name: product.name,
                price: product.price,
                quantity
            });
        }

        const safeDonation = Number(donation || 0);

        if (
            !Number.isFinite(safeDonation) ||
            safeDonation < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation amount."
            });
        }

        const delivery = 0;
        const total = subtotal + delivery + safeDonation;

        const order = await Order.create({
            customerName,
            phone,
            email,
            orderType: normalizedOrderType,
            city: normalizedOrderType === "Delivery" ? city : "",
            address: normalizedOrderType === "Delivery" ? address : "",
            landmark,
            items: verifiedItems,
            subtotal,
            delivery,
            donation: safeDonation,
            total,
            paymentMethod: paymentMethod === "Online" ? "Online" : "Cash",
            orderStatus: "Pending"
        });

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL ORDERS
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE ORDER STATUS (ADMIN)
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { orderStatus } = req.body;

        const allowedStatuses = [
            "Pending",
            "Preparing",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        order.orderStatus = orderStatus;

        await order.save();

        res.status(200).json({
            success: true,
            message: "Order status updated successfully!",
            order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createOrder,
    getOrders,
    updateOrderStatus
};
