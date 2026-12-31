/* ============================================================
 * Yukie ACG 状态页 · 管理员校验组件
 * 本文件由本地工具自动生成（_tools/admin-auth-gen.mjs），请勿手改。
 * 仅保存加盐摘要（SHA-256 / PBKDF2-SHA256 310000 轮），
 * 不含任何明文账号或密码；摘要经 XOR + Base64 分片混淆，运行时才还原。
 * 更换账号密码：在项目根目录执行
 *   node _tools/admin-auth-gen.mjs <新账号> <新密码>
 * ============================================================ */
(function () {
  "use strict";
  var d = ["uvdRs0K28f/yD85sWOBWoxl6GQr0zxeJU=","fytK886o789dZ9OuGpTZS6ooUCLZNqJ+72","I+sxRlCutU8uIKPNi+xGqm3cFK0G5fZVQt","2fqmlHBBUxlE/FSrl+i4hIPG5sjZb0Ky8E"];
  var k = [130, 160, 248, 116, 218, 242, 69, 98, 157, 58, 146, 162, 148, 122, 51, 224];
  var P = window.crypto && (window.crypto.subtle || (window.msCrypto && window.msCrypto.subtle));
  var TE = window.TextEncoder;

  function dec() {
    var raw = atob(d.slice().reverse().join(""));
    var n = raw.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = raw.charCodeAt(i) ^ (k[i % k.length] ^ 0x5a);
    return out;
  }
  function eq(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    var r = 0;
    for (var i = 0; i < a.length; i++) r |= a[i] ^ b[i];
    return r === 0;
  }
  function verify(user, pass) {
    return new Promise(function (resolve, reject) {
      if (!P || !TE) { reject(new Error("crypto unavailable")); return; }
      var buf;
      try { buf = dec(); } catch (e) { reject(e); return; }
      var iter = ((buf[1] << 24) | (buf[2] << 16) | (buf[3] << 8) | buf[4]) >>> 0;
      var saltU = buf.slice(5, 21), hashU = buf.slice(21, 53), saltP = buf.slice(53, 69), hashP = buf.slice(69, 101);
      var enc = new TE();
      var uBytes = enc.encode("u:" + String(user == null ? "" : user).trim().toLowerCase());
      var input = new Uint8Array(saltU.length + uBytes.length);
      input.set(saltU, 0);
      input.set(uBytes, saltU.length);
      var pUser = P.digest("SHA-256", input).then(function (h) { return new Uint8Array(h); });
      var pPass = P.importKey("raw", enc.encode(String(pass == null ? "" : pass)), "PBKDF2", false, ["deriveBits"]).then(function (key) {
        return P.deriveBits({ name: "PBKDF2", salt: saltP, iterations: iter, hash: "SHA-256" }, key, 256);
      }).then(function (bits) { return new Uint8Array(bits); });
      Promise.all([pUser, pPass]).then(function (r) {
        var okU = eq(r[0], hashU);
        var okP = eq(r[1], hashP);
        resolve(okU && okP);
      }).catch(reject);
    });
  }
  window.__ykGuard = { verify: verify };
})();
