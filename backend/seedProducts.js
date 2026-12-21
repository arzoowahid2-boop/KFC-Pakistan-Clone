
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("./config/db");
const Product = require("./models/productModel");

const products = [
    // DOOM MENU
    {
        productId: "doom-burger",
        name: "Doom Burger",
        price: 660,
        category: "Doom Menu",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "doom-strips",
        name: "Doom Strips & Chips Box",
        price: 590,
        category: "Doom Menu",
        image: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "doom-wings",
        name: "Doom Wings",
        price: 670,
        category: "Doom Menu",
        image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "doom-burger-combo",
        name: "Doom Burger Combo",
        price: 950,
        category: "Doom Menu",
        image: "https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=500&q=80"
    },

    // GET PICKLE'D
    {
        productId: "pickle-burger",
        name: "Pickle Burger",
        price: 690,
        category: "Get Pickle'd",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "pickle-strips",
        name: "Pickle Strips",
        price: 590,
        category: "Get Pickle'd",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "pickle-burger-combo",
        name: "Pickle Burger Combo",
        price: 950,
        category: "Get Pickle'd",
        image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=500&q=80"
    },

    // EVERYDAY VALUE
    {
        productId: "krunch-burger",
        name: "Krunch Burger",
        price: 320,
        category: "Everyday Value",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "one-piece-chicken",
        name: "One Piece Chicken",
        price: 330,
        category: "Everyday Value",
        image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "zingeratha",
        name: "Zingeratha",
        price: 420,
        category: "Everyday Value",
        image: "https://images.unsplash.com/photo-1610614819513-58e34989848b?auto=format&fit=crop&w=500&q=80"
    },

    // HOMEPAGE BEST SELLERS AND TOP DEALS
    {
        productId: "hot-wings-bucket",
        name: "Hot Wings Bucket",
        price: 690,
        category: "Best Sellers",
        image: "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "krunch-combo",
        name: "Krunch Combo",
        price: 590,
        category: "Best Sellers",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=500&q=80"
    },
    {
        productId: "snack-box",
        name: "Snack Box",
        price: 1050,
        category: "Top Deals",
        image: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=500&q=90"
    },
    {
        productId: "family-festivals",
        name: "Family Festivals",
        price: 2690,
        category: "Top Deals",
        image: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=500&q=90"
    },
    {
        productId: "kentucky-burger-combo",
        name: "Kentucky Burger Combo",
        price: 970,
        category: "Top Deals",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=500&q=90"
    },

    // YOU MAY ALSO LIKE
    {
        productId: "7up-regular",
        name: "7UP Regular",
        price: 190,
        category: "You May Also Like",
        image: ""
    },
    {
        productId: "coleslaw",
        name: "Coleslaw",
        price: 160,
        category: "You May Also Like",
        image: ""
    },
    {
        productId: "corn-on-the-cob",
        name: "Corn On The Cob",
        price: 300,
        category: "You May Also Like",
        image: ""
    },
    {
        productId: "dinner-roll",
        name: "Dinner Roll",
        price: 50,
        category: "You May Also Like",
        image: ""
    },
    {
        productId: "hot-shots",
        name: "Hot Shots",
        price: 520,
        category: "You May Also Like",
        image: ""
    },
    {
        productId: "mountain-dew-regular",
        name: "Mountain Dew Regular",
        price: 190,
        category: "You May Also Like",
        image: ""
    }
];

const seedProducts = async () => {
    try {
        await connectDB();

        for (const product of products) {
            await Product.findOneAndUpdate(
                { productId: product.productId },
                product,
                {
                    upsert: true,
                    returnDocument: "after",
                 runValidators: true
                }
            );
        }

        const total = await Product.countDocuments();

        console.log(`${products.length} Website Products Saved Successfully!`);
        console.log(`Total Products in Database: ${total}`);

        await mongoose.disconnect();
        process.exit(0);

    } catch (error) {
        console.error("Product Seeding Error:", error.message);
        await mongoose.disconnect();
        process.exit(1);
    }
};

seedProducts();
