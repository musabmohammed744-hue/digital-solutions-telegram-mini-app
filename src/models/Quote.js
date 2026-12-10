const mongoose = require("mongoose");

const quoteSchema = new mongoose.Schema({
  telegramUserId: { type: String, required: true, index: true },
  telegramUsername: { type: String, default: "" },
  customerName: { type: String, required: true, maxlength: 80 },
  contact: { type: String, required: true, maxlength: 120 },
  service: {
    type: String,
    required: true,
    enum: ["Business Website", "E-commerce Website", "Web Application", "UI/UX Design", "Website Maintenance", "Other"]
  },
  budget: { type: String, maxlength: 80, default: "" },
  details: { type: String, required: true, maxlength: 2000 },
  status: { type: String, enum: ["new", "contacted", "closed"], default: "new", index: true }
}, { timestamps: true });

module.exports = mongoose.model("Quote", quoteSchema);
