# tests/integration/get-fragments.hurl
# GET /v1/fragments lists the user's fragments

# 1. Unauthenticated request is rejected
GET http://localhost:8080/v1/fragments

HTTP/1.1 401

# 2. POST a fragment so the list is not empty
POST http://localhost:8080/v1/fragments
Content-Type: text/plain
[BasicAuth]
test-user1@fragments-testing.com:test-password1
`hello`

HTTP/1.1 201

# 3. Expanded list returns full fragment metadata
GET http://localhost:8080/v1/fragments?expand=1
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
[Asserts]
jsonpath "$.status" == "ok"
jsonpath "$.fragments" isCollection
jsonpath "$.fragments[0].id" exists
