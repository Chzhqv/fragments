# tests/integration/get-fragment-yaml.hurl
# POST a JSON fragment and GET it back converted to YAML

# 1. POST a JSON fragment
POST http://localhost:8080/v1/fragments
Content-Type: application/json
[BasicAuth]
test-user1@fragments-testing.com:test-password1
{
  "name": "Nik",
  "tags": ["a", "b"]
}

HTTP/1.1 201
[Asserts]
jsonpath "$.fragment.type" == "application/json"
[Captures]
url: header "Location"

# 2. Original JSON comes back unchanged
GET {{url}}
Accept: application/json
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
[Asserts]
header "Content-Type" startsWith "application/json"
jsonpath "$.name" == "Nik"

# 3. JSON -> YAML
GET {{url}}
Accept: application/yaml
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
[Asserts]
header "Content-Type" startsWith "application/yaml"
body == "name: Nik\ntags:\n  - a\n  - b\n"

# 4. JSON can't be converted to HTML
GET {{url}}
Accept: text/html
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 406

# 5. POST a YAML fragment
POST http://localhost:8080/v1/fragments
Content-Type: application/yaml
[BasicAuth]
test-user1@fragments-testing.com:test-password1
```
name: bo
age: 5
```

HTTP/1.1 201
[Asserts]
jsonpath "$.fragment.type" == "application/yaml"
[Captures]
yaml_url: header "Location"

# 6. YAML -> plain text returns the same text
GET {{yaml_url}}
Accept: text/plain
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
[Asserts]
header "Content-Type" startsWith "text/plain"
body == "name: bo\nage: 5\n"
