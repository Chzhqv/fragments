# tests/integration/get-fragment-csv.hurl
# POST a CSV fragment and GET it back converted to JSON

# 1. POST a CSV fragment with a header row
POST http://localhost:8080/v1/fragments
Content-Type: text/csv
[BasicAuth]
test-user1@fragments-testing.com:test-password1
```
name,age
Nik,3
Artemii,5
```

HTTP/1.1 201
[Asserts]
jsonpath "$.fragment.type" == "text/csv"
[Captures]
url: header "Location"

# 2. Original CSV comes back unchanged
GET {{url}}
Accept: text/csv
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
[Asserts]
header "Content-Type" startsWith "text/csv"
body == "name,age\nNik,3\nArtemii,5\n"

# 3. CSV -> JSON: an array of objects keyed by the header row
GET {{url}}
Accept: application/json
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
[Asserts]
header "Content-Type" startsWith "application/json"
jsonpath "$" count == 2
jsonpath "$[0].name" == "Nik"
jsonpath "$[0].age" == "3"
jsonpath "$[1].name" == "Artemii"
jsonpath "$[1].age" == "5"

# 4. CSV can't be converted to HTML
GET {{url}}
Accept: text/html
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 406
