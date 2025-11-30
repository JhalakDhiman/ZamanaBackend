const express = require("express");
const { Webhook } = require("svix");
const User = require("../../models/User.js");

const router = express.Router();

router.post("/clerk", async (req, res) => {
  const payload = req.body.toString();  // raw body
  const svix_id = req.headers["svix-id"];
  const svix_timestamp = req.headers["svix-timestamp"];
  const svix_signature = req.headers["svix-signature"];

  console.log("🔥 Incoming Clerk Webhook");

  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

  try {
    const evt = wh.verify(payload, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    });

    console.log("Webhook verified:", evt.type);

    const { id, email_addresses, first_name, last_name } = evt.data;

    if (evt.type === "user.created") {
      const email = email_addresses?.[0]?.email_address;

      let user = await User.findOne({ clerkId: id });

      if (!user) {
        user = await User.create({
          clerkId: id,
          email,
          name: `${first_name || ""} ${last_name || ""}`.trim(),
        });
      }

      console.log("🎉 User saved in DB:", user);
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error("❌ Webhook signature verification failed:", error.message);
    return res.status(400).json({ error: "Invalid webhook signature" });
  }
});

module.exports = router;
