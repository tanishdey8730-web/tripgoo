import mongoose from 'mongoose';

const AssistantMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true, maxlength: 20000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const AssistantConversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'TripGo Assistant', maxlength: 140 },
    messages: { type: [AssistantMessageSchema], default: [] },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

AssistantConversationSchema.index({ userId: 1, updatedAt: -1 });

export const AssistantConversation = mongoose.model('AssistantConversation', AssistantConversationSchema);

