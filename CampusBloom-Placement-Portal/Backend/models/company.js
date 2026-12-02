import mongoose from "mongoose";

// A "company" here is one placement drive / open role shown on the Companies page
const companySchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    salaryPackage: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    about: {
      type: String,
      default: "",
    },
    perks: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Open",
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CompanyAccount",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Company", companySchema);
