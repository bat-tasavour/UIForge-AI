import mongoose, { Schema, Document } from 'mongoose';

// Types
export interface IUser extends Document {
  email: string;
  name: string;
  createdAt: Date;
}

export interface IProject extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGeneration extends Document {
  userId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  inputType: 'image' | 'url' | 'text';
  sourceUrl?: string;
  sourceImageId?: string;
  status: 'pending' | 'parsing' | 'generating' | 'completed' | 'failed';
  ast?: any;
  designTokens?: any;
  generatedCode?: { filePath: string; content: string }[];
  createdAt: Date;
  updatedAt: Date;
}

// Schemas
const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const ProjectSchema = new Schema<IProject>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const GenerationSchema = new Schema<IGeneration>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  inputType: { type: String, enum: ['image', 'url', 'text'], required: true },
  sourceUrl: { type: String },
  sourceImageId: { type: String },
  status: {
    type: String,
    enum: ['pending', 'parsing', 'generating', 'completed', 'failed'],
    default: 'pending',
  },
  ast: { type: Schema.Types.Mixed },
  designTokens: { type: Schema.Types.Mixed },
  generatedCode: [
    {
      filePath: { type: String, required: true },
      content: { type: String, required: true },
    },
  ],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Models (with compilation check for hot-reloading)
export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export const Project = mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
export const Generation = mongoose.models.Generation || mongoose.model<IGeneration>('Generation', GenerationSchema);
