# tests/integration/delete-fragments.hurl
# DELETE /v1/fragments/:id for a fragment that doesn't exist

DELETE http://localhost:8080/v1/fragments/fake-id
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 404
[Asserts]
jsonpath "$.status" == "error"
