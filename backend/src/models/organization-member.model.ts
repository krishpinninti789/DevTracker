import mongoose, { Schema, Types } from "mongoose";

export type OrganizationRole = "OWNER" | "ADMIN" | "MEMBER";

export interface IOrganizationMember {
  organizationId: Types.ObjectId;
  userId: Types.ObjectId;
  role: OrganizationRole;
}

const organizationMemberSchema = new Schema<IOrganizationMember>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["OWNER", "ADMIN", "MEMBER"],
      default: "MEMBER",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent the same user from joining an organization more than once.
organizationMemberSchema.index(
  { organizationId: 1, userId: 1 },
  { unique: true },
);

const OrganizationMember = mongoose.model<IOrganizationMember>(
  "OrganizationMember",
  organizationMemberSchema,
);

export default OrganizationMember;
