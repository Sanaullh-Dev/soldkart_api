---
name: add-api-endpoint
description: Add a new REST endpoint to an existing Soldkart feature (router, validator, controller, service, response). Use when asked to add, expose or change an API route in soldkart_api.
---

# Add an API endpoint

Use this when a feature folder already exists (`login`, `user`, `ads_post`, `chats`, `std_data`). For a brand-new feature folder, use `add-feature-module` first.

## Steps

1. **Pick the feature folder** under `src/features/<feature>/`. Check the existing router to confirm the naming (`*.router.ts` or `*.route.ts`).
2. **Add the validator rules** in `<feature>.validator.ts`. Follow the existing shape:
   ```ts
   public myAction = [
     check('postId', 'Ads Post Id is Empty').not().isEmpty()
   ];
   ```
   Skip this step only if the endpoint takes no input.
3. **Add the controller method** in `<feature>.controller.ts` as an arrow-function property:
   ```ts
   public myAction = async (req: Request, res: Response) => {
     try {
       const error = validationResult(req);
       if (!error.isEmpty()) {
         return this.apiRes.validationErrorRes(res, error.array());
       }
       const result = await this.someService.doThing(req.body);
       return this.apiRes.successResData(res, 'Done', result);
     } catch (error) {
       return this.apiRes.catchError(res);
     }
   };
   ```
   - Use `this.apiRes` (`ResponseService`). Never hand-write JSON bodies.
   - Put reusable data logic in `<feature>.services.ts`, not in the controller.
4. **Wire the route** in `<feature>.router.ts` inside `initializeRoutes()`:
   ```ts
   this.express.post(
     '/myAction',
     this.userAuth.userAuthToken, // only if the endpoint needs login
     this.validator.myAction,
     this.controller.myAction
   );
   ```
   - `POST` for actions and lookups with a body, `GET` for reads with query params, `PATCH`/`PUT` for updates, `DELETE` only if a real delete is needed.
   - Auth: `userAuthToken` for logged-in users, `userOrGuestAuthToken` when guests may also call it, nothing for public data.
5. **Type-check**: `npx tsc --noEmit`.
6. **Smoke test**: `npm run dev`, then call it with the Postman CLI or curl:
   ```powershell
   curl -X POST http://localhost:8080/api/v1/<feature>/myAction -H "Content-Type: application/json" -d '{"postId":"..."}'
   ```
   Use test values only. Never paste a real JWT or key.
7. **Document**: add a row to the API table in `README.md`.

## Checklist

- [ ] Route is under the feature router, which is mounted in `src/features/index.v1.route.ts`.
- [ ] Auth middleware matches the access rule.
- [ ] Validator covers required fields. Controller checks `validationResult`.
- [ ] Errors go through `catchError`. Success goes through `successResData` or `successRes`.
- [ ] `npx tsc --noEmit` passes. README API table updated.

## Gotchas

- Auth puts the decoded token into `req.body.userAuthId`, so read the user id from there, not from a client-supplied field.
- `express.json()` is global, so `req.body` is always an object for POST/PATCH. GET params come from `req.query`.
- Don't return the `password` field. Use `.select('-password')` when you query users.
