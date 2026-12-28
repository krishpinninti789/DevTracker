import mongoose, { Schema, Types } from "mongoose";
import {
  ISSUE_TYPES,
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
  type IssueType,
  type IssueStatus,
  type IssuePriority,
} from "../constants/issue.constants.js";

export interface IIssue {
  projectId: Types.ObjectId;
  issueNumber: number;
  issueKey: string;
  type: IssueType;
  parentIssueId: Types.ObjectId | null;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  assigneeId: Types.ObjectId | null;
  reporterId: Types.ObjectId;
  storyPoints: number | null;
  dueDate: Date | null;
}

const issueSchema = new Schema<IIssue>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    issueNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    issueKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ISSUE_TYPES,
      required: true,
    },
    parentIssueId: {
      type: Schema.Types.ObjectId,
      ref: "Issue",
      default: null,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 200,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: "BACKLOG",
      required: true,
    },
    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: "MEDIUM",
      required: true,
    },
    assigneeId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reporterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    storyPoints: {
      type: Number,
      default: null,
      min: 0,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// An issue number must be unique within its project.
issueSchema.index({ projectId: 1, issueNumber: 1 }, { unique: true });

const Issue = mongoose.model<IIssue>("Issue", issueSchema);

export default Issue;
