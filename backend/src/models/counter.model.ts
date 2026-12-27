import mongoose, { Schema, Types } from "mongoose";

export interface ICounter {
  projectId: Types.ObjectId;
  lastIssueNumber: number;
}

const counterSchema = new Schema<ICounter>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    lastIssueNumber: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

counterSchema.index({ projectId: 1 }, { unique: true });

const Counter = mongoose.model<ICounter>("Counter", counterSchema);

export default Counter;
