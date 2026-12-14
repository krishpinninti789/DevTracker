import mongoose, { Schema } from "mongoose";

interface IProject {
  title: string;
  description: string;
  status: "planned" | "in-progress" | "completed";
  techStack: string[];
}

const projectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["planned", "in-progress", "completed"],
      default: "planned",
    },
    techStack: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const Project = mongoose.model<IProject>("Project", projectSchema);

export default Project;
