---
name: add-mongoose-model
description: Add a new MongoDB entity to soldkart_api with a TypeScript interface in src/interface and a Mongoose schema/model in src/schema. Use when asked to add a collection, table, document type, or data model.
---

# Add a Mongoose model

Each entity has two files that always travel together:

- `src/interface/<name>.interface.ts`: the TypeScript shape of a document.
- `src/schema/<name>.schema.ts`: the Mongoose schema, and the model it exports.

## Steps

1. **Interface** `src/interface/<name>.interface.ts`. Export a plain type with `_id` omitted, because Mongoose adds it:
   ```ts
   import { Types } from 'mongoose';

   export interface CategoryNote {
     name: string;
     mainCatId: Types.ObjectId;
     isActive?: boolean;
   }
   ```
2. **Schema** `src/schema/<name>.schema.ts`, following `user.schema.ts` and `adsPost.schema.ts`:
   ```ts
   import * as mongoose from 'mongoose';
   import { CategoryNote } from '../interface/categoryNote.interface';

   const CategoryNoteSchema = new mongoose.Schema<CategoryNote>(
     {
       name: { type: String, required: true },
       mainCatId: { type: mongoose.Types.ObjectId, ref: 'Category' },
       isActive: { type: Boolean, default: true }
     },
     { timestamps: true }
   );

   export default mongoose.model<CategoryNote & mongoose.Document>('CategoryNote', CategoryNoteSchema);
   ```
   - Model name is PascalCase and singular (`User`, `AdsPost`). Existing `chats` is the exception, don't copy it.
   - Use `timestamps: true` so `createdAt` and `updatedAt` exist.
   - Use `ref` for relations and store the id as `mongoose.Types.ObjectId`.
   - Use `isActive` / `isDeleted` flags for soft delete. Don't hard-delete user-facing records.
3. **Use it** only from `src/features/<feature>/<feature>.services.ts` (or a controller for trivial reads). Import the default export of the schema file.
4. **Indexes**: for fields used in frequent lookups, add `index: true` in the schema, or `schema.index({ a: 1, b: -1 })`.
5. **Type-check**: `npx tsc --noEmit`.
6. **Document**: mention the new collection in the README "Data model" section.

## Checklist

- [ ] Interface and schema files both exist, named `<name>.interface.ts` and `<name>.schema.ts`.
- [ ] `timestamps: true`, refs use `ObjectId` with `ref`.
- [ ] No passwords or tokens stored in plain text. Hash passwords with bcrypt (as `login` does).
- [ ] README data model updated.

## Gotchas

- `mongoose.model` is global. Don't register the same name twice, or tests will throw `OverwriteModelError`.
- Schemas in this repo often use `type: Object` for flexible fields (`location`, `additionalDetails`). Prefer a typed sub-schema for new fields.
- Delete `_id`, `id` and `imageUrl` from client input before `create()`, as `sellPost.controller.ts` does. Never trust client-supplied ids.
