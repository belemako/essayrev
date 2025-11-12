# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - heading "My Essays" [level=1] [ref=e3]
    - link "← Back to Dashboard" [ref=e4] [cursor=pointer]:
      - /url: /dashboard
  - generic [ref=e6]:
    - heading "Functional Testing with Playwright" [level=3] [ref=e7]
    - paragraph [ref=e8]: This is an automated test essay.
    - generic [ref=e9]:
      - button "Edit" [ref=e11]
      - button "Share" [ref=e13]
      - button "Delete" [ref=e15]
```