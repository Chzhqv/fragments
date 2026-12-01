# tests/integration/get-fragment-by-id.hurl
# GET /v1/fragments/:id returns the data, converted based on Accept

# 1. POST a Markdown fragment
POST http://localhost:8080/v1/fragments
Content-Type: text/markdown
[BasicAuth]
test-user1@fragments-testing.com:test-password1
`# hi`

HTTP/1.1 201
[Captures]
url: header "Location"

# 2. Markdown is converted to HTML when Accept asks for it
GET {{url}}
Accept: text/html
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
[Asserts]
header "Content-Type" startsWith "text/html"
body contains "<h1>"

# 3. A format Markdown can't be converted to
GET {{url}}
Accept: image/png
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 406
[Asserts]
jsonpath "$.status" == "error"

# 4. A fragment id that doesn't exist
GET http://localhost:8080/v1/fragments/fake-id
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 404
[Asserts]
jsonpath "$.status" == "error"
