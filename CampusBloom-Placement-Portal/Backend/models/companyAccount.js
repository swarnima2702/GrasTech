import mongoose from 'mongoose';

const companyAccountSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    industry: {
      type: String,
      default: 'Technology',
    },
    location: {
      type: String,
      default: '',
    },
    about: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      default: 'company',
      immutable: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('CompanyAccount', companyAccountSchema);
