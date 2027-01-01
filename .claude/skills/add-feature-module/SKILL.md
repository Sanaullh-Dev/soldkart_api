---
name: add-feature-module
description: Scaffold a new feature folder in soldkart_api (router, controller, services, validator, interface, schema) and register it under /api/v1. Use when asked to create a new feature, module, or resource group for the API.
---

# Add a feature module

A feature is one folder under `src/features/` with its own router, validator, controller and services. Data shapes live outside the folder in `src/interface/` and `src/schema/`.

## Folder layout

```
src/features/<feature_name>/        # snake_case folder, e.g. order_items
├── <feature>.router.ts             # paths + middleware + handlers
├── <feature>.validator.ts          # express-validator rule arrays
├── <feature>.controller.ts         # request/response handling
└── <feature>.services.ts           # data access and business logic
src/interface/<entity>.interface.ts # TypeScript type for the document
src/schema/<entity>.schema.ts       # Mongoose schema + model (see add-mongoose-model)
```

Use the same file names as the existing features (`login`, `user`). Match the `*.router.ts` suffix that the most recent feature uses.

## Steps

1. **Create the entity first**: use `add-mongoose-model` to add the interface and schema.
2. **Create the folder** `src/features/<feature_name>/` with the four files above.
3. **Router** (copy the pattern from `src/features/user/user.router.ts`):
   ```ts
   import express = require('express');
   import Controller from './<feature>.controller';
   import Validator from './<feature>.validator';
   import UserAuth from '../../middleware/userAuth.middleware';

   class FeatureRoute {
     public express: express.Application;
     public controller = new Controller();
     public validator = new Validator();
     public userAuth = new UserAuth();

     constructor() {
       this.express = express();
       this.initializeRoutes();
     }

     private initializeRoutes(): void {
       // this.express.post('/path', this.userAuth.userAuthToken, this.validator.x, this.controller.x);
     }
   }

   export default new FeatureRoute().express;
   ```
4. **Validator**: `const { check } = require('express-validator');` and export a class with rule arrays.
5. **Controller**: class with arrow-function methods, each returning through `ResponseService` (see `add-api-endpoint`).
6. **Service**: class with async methods that use the model from `src/schema/`.
7. **Register** in `src/features/index.v1.route.ts`:
   ```ts
   import FeatureRoute from './<feature_name>/<feature>.router';
   // inside routes():
   this.express.use('/<feature-path>', FeatureRoute);
   ```
   The public path is `/api/v1/<feature-path>/...`. Use kebab or snake case consistently with the other mounts (`std_data`, `ads_post`, `chat`).
8. **Type-check and run**: `npx tsc --noEmit`, then `npm run dev`.
9. **Document**: add the feature's endpoints to the README API table, and add the folder to the map in `AGENTS.md`.

## Checklist

- [ ] Four files in the feature folder, plus interface and schema.
- [ ] Router mounted in `index.v1.route.ts`.
- [ ] No logic in the router. No `res.json` outside `ResponseService`.
- [ ] README API table and `AGENTS.md` folder map updated.

## Gotchas

- Avoid the misspellings in the current tree (`servie`, `interfase`, `sdtData`). Name new files correctly.
- Mounting a router at `'/'` (like `home.routs.ts`) catches every path. Mount feature routers at a prefix.
