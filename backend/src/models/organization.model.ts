import mongoose, { Schema, Types } from "mongoose";

export interface IOrganization {
  name: string;
  slug: string;
  createdBy: Types.ObjectId;
}

const organizationSchema = new Schema<IOrganization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minLength: 2,
      maxLength: 100,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Organization = mongoose.model<IOrganization>(
  "Organization",
  organizationSchema,
);

export default Organization;
