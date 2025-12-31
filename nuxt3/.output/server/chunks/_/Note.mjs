import mongoose, { Schema } from 'mongoose';

const BlockSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ["paragraph", "heading", "list", "todo", "code", "quote", "divider", "image"],
      default: "paragraph"
    },
    content: { type: String, default: "" },
    properties: { type: Schema.Types.Mixed },
    children: [{ type: Schema.Types.Mixed }]
  },
  { _id: false }
);
const NoteSchema = new Schema(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },
    creator: {
      type: Schema.Types.ObjectId,
      ref: "Profile"
    },
    folder: {
      type: Schema.Types.ObjectId,
      ref: "Folder",
      default: null
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project"
    },
    title: {
      type: String,
      default: "Sem titulo"
    },
    type: {
      type: String,
      enum: ["markdown", "page"],
      default: "markdown"
    },
    content: String,
    blocks: {
      type: [BlockSchema],
      default: []
    },
    icon: String,
    cover: String,
    tags: {
      type: [String],
      default: []
    },
    archived: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }
  }
);
const Note = mongoose.models.Note || mongoose.model("Note", NoteSchema);

export { Note as N };
//# sourceMappingURL=Note.mjs.map
