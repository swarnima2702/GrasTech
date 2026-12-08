import mongoose from 'mongoose';

// The hiring stages a recruiter can move an application through
export const APPLICATION_STATUSES = ['Applied', 'In review', 'Interview', 'Selected', 'Not selected'];

// One student applying to one placement drive
const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied',
    },
    // set by the recruiter when the student reaches the interview stage
    interviewAt: {
      type: Date,
      default: null,
    },
    // short message from the recruiter, shown on the student's dashboard
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

// a student can apply to a drive only once
applicationSchema.index({ student: 1, drive: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
