# Authentication

## Login

**POST** `/api/auth/login`

This endpoint is public.

Request body (both fields must be JSON **strings**; any other field is refused):

| Field | Type | Required | Limit |
|---|---|---:|---|
| email | string | yes | valid e-mail, at most 254 characters |
| password | string | yes | 1–200 characters |

```http
POST /api/auth/login
Content-Type: application/json

{"email":"linh@gradstudio.test","password":"linh-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"…","user":{"id":"u-linh","name":"Nguyễn Thùy Linh","role":"customer"}}
```

The token is a JWT signed with `JWT_SECRET` using **HS256** only. Its payload is `{"sub","role","name","jti","iat","exp"}`: `sub` is the user id, `role` is the account's role from the database (never from the request), `jti` is a random id used for logout, and `exp` is `iat + JWT_EXPIRES_IN` (`8h` in `.env.example`, never more than 24 hours).

### Wrong password and unknown e-mail

A wrong password and an unknown e-mail get exactly the same answer.

```http
POST /api/auth/login
Content-Type: application/json

{"email":"linh@gradstudio.test","password":"wrong-password"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"E-mail hoặc mật khẩu không đúng."}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"nobody@gradstudio.test","password":"wrong-password"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"E-mail hoặc mật khẩu không đúng."}}
```

### Injection payloads (S1)

Values are passed to the database only as query parameters. A quoted SQL fragment in the password simply fails to sign in.

```http
POST /api/auth/login
Content-Type: application/json

{"email":"linh@gradstudio.test","password":"' OR '1'='1"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"E-mail hoặc mật khẩu không đúng."}}
```

An e-mail that is not an e-mail address, or a field that is not a string (for example the operator object `{"$ne":null}`), is refused before any lookup.

```http
POST /api/auth/login
Content-Type: application/json

{"email":"' OR '1'='1","password":"'; DROP TABLE users; --"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu không hợp lệ.","fields":{"email":"Nhập e-mail hợp lệ."}}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":{"$ne":null},"password":{"$ne":null}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu không hợp lệ.","fields":{"email":"Nhập e-mail hợp lệ.","password":"Nhập mật khẩu."}}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"linh@gradstudio.test","password":"linh-demo","role":"admin"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu không hợp lệ.","fields":{"role":"Trường này không được hỗ trợ."}}}
```

### Errors

- `400` a field is missing, is not a string, is out of its limits, or is unknown; broken JSON also gets `400`.
- `401` e-mail or password is incorrect (one answer for both).

## Logout

**POST** `/api/auth/logout`

```http
POST /api/auth/logout
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":true}
```

- `401` missing or invalid token.
- On a successful logout, the server immediately revokes the supplied bearer token (its `jti` is stored until the token expires). Reusing that same token on any protected endpoint must return `401`.
- Every protected endpoint answers `401` with the body below for: no token, a token signed with another secret, a token with `alg: none`, an expired token, a token whose payload was edited, and a revoked token. A signed-in user calling an endpoint of another role gets `403` (`{"error":{"code":"FORBIDDEN","message":"Không có quyền truy cập."}}`).

### Reuse of a logged-out token

This request intentionally reuses the exact token from the successful logout example above.

```http
GET /api/bookings
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

### Missing or invalid token

```http
GET /api/bookings
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

```http
GET /api/bookings
Authorization: Bearer invalid-audit-token
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

### Token revocation for all demo roles

The same login/logout/reuse sequence applies to each signed-in role. These examples verify that logout revokes each account's own token; Customer is represented by `linh` and `customer2`, Staff by `mai`, `tuan` and `staff3`.

```http
POST /api/auth/logout
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":true}
```

```http
GET /api/conversations
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

```http
POST /api/auth/logout
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":true}
```

```http
GET /api/staff/jobs
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

```http
POST /api/auth/logout
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":true}
```

```http
GET /api/staff/jobs
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

```http
POST /api/auth/logout
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":true}
```

```http
GET /api/admin/settings
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

```http
POST /api/auth/logout
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":true}
```

```http
GET /api/bookings
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

```http
POST /api/auth/logout
Authorization: Bearer {{token:staff3}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"ok":true}
```

```http
GET /api/staff/jobs
Authorization: Bearer {{token:staff3}}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"Thiếu hoặc sai token."}}
```

## Changes

- 2026-11-23: Initial contract created for PA#3.
- 2026-11-24: Use the documented ellipsis wildcard for the generated login token.
- 2026-11-26: Specify immediate token revocation on successful logout and require protected requests with the revoked token to return `401`.
- 2026-11-26: Add missing/invalid-token checks and logout-revocation examples for all five demo accounts across the four signed-in roles.
- 2026-12-10 (PA#4): The server signs a real JWT (HS256 only) with `sub`, `role`, `name`, `jti`, `exp` ≤ 24 hours; logout stores the `jti` in `revoked_tokens`.
- 2026-12-10 (PA#4): `email` and `password` must be strings (`{"$ne":null}` → `400`); unknown fields such as `role` → `400`; one `401` answer for a wrong password and an unknown e-mail. Added these examples and the S1 injection examples.
- 2026-12-10 (PA#4): Documented the `401` cases (other secret, `alg: none`, expired, edited payload, revoked) and the `403` body for a wrong role.
- 2026-12-10 (PA#4): Added logout/reuse examples for the new demo accounts `customer2` and `staff3` (7 demo accounts).
