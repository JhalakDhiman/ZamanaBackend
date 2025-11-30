// server.js (root of server folder)
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/database");

const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/orders");
const paymentRoutes = require("./routes/payment");
const authRoutes = require("./routes/auth");

// Clerk webhook route
const clerkWebhook = require("./routes/webhooks/clerk");

connectDB();

const app = express();

// ---- RAW BODY FOR WEBHOOKS (Clerk + Stripe) ----
app.post("/api/webhooks/clerk", express.raw({ type: "application/json" }));
app.post("/api/payment/stripe/webhook", express.raw({ type: "application/json" }));

// ---- Normal JSON for rest ----
app.use(express.json());

// CORS
app.use(cors({ origin: "*", credentials: true }));

// ---- Webhooks (must come BEFORE any auth) ----
app.use("/api/webhooks", clerkWebhook);

// ---- Normal Routes ----
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "ZAMANA Backend API Running",
    version: "1.0.0",
    time: new Date().toISOString(),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("✔ Server running on port:", PORT));
