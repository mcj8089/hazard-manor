// ============================================================================
// 域名锁（基于 SDK 的域名授权）。未授权域名加载后 3 秒自动跳转 pipygames.com。
// SDK 负责倒计时与跳转，这里只把状态/回调透传给 UI 显示提示遮罩。
// ============================================================================
export class DomainLock {
  constructor(cfg) {
    this.cfg = cfg;
    this.sdk = (typeof window !== "undefined" && window.GameSDK) || null;
    this.locked = false;
  }
  /** 检查域名；若未授权则启动 SDK 倒计时跳转，并通过 onNotice 通知 UI。返回是否被锁。 */
  check(onNotice) {
    if (!this.sdk) return false;
    const r = this.sdk.protect.checkDomain();
    this.locked = !r.allowed;
    if (this.locked) {
      this.sdk.protect.enforceDomain({
        onLock: (delay) => { if (onNotice) onNotice(Math.ceil(delay / 1000), false); },
        onTick: (left) => { if (onNotice) onNotice(Math.ceil(left / 1000), true); }
      });
    }
    return this.locked;
  }
  get allowed() { return !this.locked; }
}
