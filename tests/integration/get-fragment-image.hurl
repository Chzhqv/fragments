# tests/integration/get-fragment-image.hurl
# POST a PNG image and GET it back converted to each supported image type

# 1. POST a PNG fragment from tests/fixtures
POST http://localhost:8080/v1/fragments
Content-Type: image/png
[BasicAuth]
test-user1@fragments-testing.com:test-password1
file,fixtures/test.png;

HTTP/1.1 201
[Asserts]
jsonpath "$.fragment.type" == "image/png"
jsonpath "$.fragment.size" == 103
[Captures]
url: header "Location"

# 2. Original type comes back unchanged
GET {{url}}
Accept: image/png
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
Content-Type: image/png
[Asserts]
bytes count == 103
# PNG signature
bytes startsWith hex,89504E470D0A1A0A;

# 3. PNG -> JPEG
GET {{url}}
Accept: image/jpeg
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
Content-Type: image/jpeg
[Asserts]
# JPEG SOI marker
bytes startsWith hex,FFD8FF;

# 4. PNG -> WebP
GET {{url}}
Accept: image/webp
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
Content-Type: image/webp
[Asserts]
# "RIFF" header
bytes startsWith hex,52494646;

# 5. PNG -> GIF
GET {{url}}
Accept: image/gif
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
Content-Type: image/gif
[Asserts]
# "GIF8"
bytes startsWith hex,47494638;

# 6. PNG -> AVIF
GET {{url}}
Accept: image/avif
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 200
Content-Type: image/avif
[Asserts]
# ISO BMFF "ftyp" box at offset 4
bytes contains hex,66747970617669;

# 7. Images can't be converted to text
GET {{url}}
Accept: text/plain
[BasicAuth]
test-user1@fragments-testing.com:test-password1

HTTP/1.1 406
