# tests/integration/put-fragments.hurl
# PUT /v1/fragments/:id updates an existing fragment's data

# 1. POST a text/plain fragment we can update
POST http://localhost:8080/v1/fragments
Content-Type: text/plain
[BasicAuth]
test-user1@fragments-testing.com:test-password1
`hello`

HTTP/1.1 201
[Captures]
url: header "Location"

# 2. PUT new data with the same Content-Type
PUT {{url}}
Content-Type: text/plain
[BasicAuth]
test-user1@fragments-testing.com:test-password1
`hello world`

HTTP/1.1 200
[Asserts]
jsonpath "$.status" == "ok"
jsonpath "$.fragment.type" == "text/plain"
# 11 is the length of 'hello world'
jsonpath "$.fragment.size" == 11

# 3. GET the fragment and confirm the data was replaced
GET {{url}}
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
Content-Type: text/plain; charset=utf-8
[Asserts]
body == "hello world"

# 4. PUT with a different (but supported) type is rejected
PUT {{url}}
Content-Type: text/markdown
[BasicAuth]
test-user1@fragments-testing.com:test-password1
`# hello`

HTTP/1.1 400
[Asserts]
jsonpath "$.status" == "error"

# 5. PUT to a fragment id that doesn't exist
PUT http://localhost:8080/v1/fragments/fake-id
Content-Type: text/plain
[BasicAuth]
test-user1@fragments-testing.com:test-password1
`hello`

HTTP/1.1 404
[Asserts]
jsonpath "$.status" == "error"

# 6. PUT with an unsupported Content-Type
PUT {{url}}
Content-Type: audio/webm
[BasicAuth]
test-user1@fragments-testing.com:test-password1
`hello`

HTTP/1.1 415
[Asserts]
jsonpath "$.status" == "error"
