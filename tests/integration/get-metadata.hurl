# tests/integration/get-metadata.hurl
# GET /v1/fragments/:id/metadata for a fragment that doesn't exist

GET http://localhost:8080/v1/fragments/fake-id/metadata
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 404
[Asserts]
jsonpath "$.status" == "error"
