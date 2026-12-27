1. **`S-02` 外部升级链接**：`/diff` 当前 `DiffLimitExceeded` 没有外部链接，保持现状。
2. **CI/测试脚本**：是否保持 Phase 1 不新增 CI/test 脚本，只使用直接 `node --test` 和 `check-diff.ts` 命令。
3. **10 秒超时浏览器验证方式**：接受“Compare 前用 DevTools 替换 `window.Worker` 为不响应假 Worker，等真实 10 秒看门狗”的可复现装置。
4. **测试红灯暂停点**：执行时是否要在 `01-01-T1`、`01-02-T1` 测试预期红灯后继续执行到实现转绿。
5. **Deferred 需求**：确认 `REQ-021`、`REQ-022`、`REQ-024`~`REQ-027` 继续留在 Deferred、不纳入 Phase 1 验收。