# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - heading "Dashboard" [level=1] [ref=e3]
    - link "Logout (user1762932715854)" [ref=e4] [cursor=pointer]:
      - /url: /logout
  - navigation [ref=e5]:
    - link "Dashboard" [ref=e6] [cursor=pointer]:
      - /url: /dashboard
    - link "My Essays" [ref=e7] [cursor=pointer]:
      - /url: /essays/my
    - link "Shared" [ref=e8] [cursor=pointer]:
      - /url: /essays/shared
    - link "Public" [ref=e9] [cursor=pointer]:
      - /url: /essays/public
    - link "Add Essay" [ref=e10] [cursor=pointer]:
      - /url: /essays/add
  - generic [ref=e12]:
    - generic [ref=e13]:
      - heading "# My Essays" [level=3] [ref=e14]
      - paragraph [ref=e15]:
        - strong
        - text: essays
    - generic [ref=e16]:
      - heading "# Shared" [level=3] [ref=e17]
      - paragraph [ref=e18]:
        - strong
        - text: essays
    - generic [ref=e19]:
      - heading "# Public" [level=3] [ref=e20]
      - paragraph [ref=e21]:
        - strong
        - text: essays
    - generic [ref=e22]:
      - heading "Recent Activities" [level=2] [ref=e23]
      - paragraph [ref=e25]: No essays yet. Try adding one!
```