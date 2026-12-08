/* =========================================================
   万灵当铺 · 机型分档规则
   依据《手机型号总表_游戏帧数优化.docx》的机型命名规律提炼。
   注意：原表来自 MobileModels（CC BY-NC-SA 4.0），这里只保留
   分档规则，不打包 7,784 条原始机型数据；商用前请自行核对许可。
   ========================================================= */
(function (root) {
  "use strict";
  const WLDP = root.WLDP = root.WLDP || {};
  const DATA = WLDP.DATA = WLDP.DATA || {};

  DATA.deviceProfiles = {
    version: 1,
    source: "手机型号总表_游戏帧数优化.docx / MobileModels",
    note: "型号命名规则分档；未知机型按硬件保守回退。",
    tiers: [
      {
        id: "high", fps: 120, quality: "high", label: "旗舰 · 120帧",
        patterns: [
          "iphone\\s*(1[3-9]|2[0-9]).*pro",
          "galaxy\\s*(s2[3-9]|z\\s*(fold|flip)\\s*[5-9])",
          "xiaomi\\s*(1[4-9]|mix\\s*(fold|5|6))",
          "redmi\\s*k(7|8|9)0",
          "vivo\\s*(nex|x(9|10|20)\\d)",
          "iqoo\\s*(1[1-9]|neo\\s*(9|10|11))",
          "oppo\\s*find\\s*x[6-9]",
          "oneplus\\s*(1[1-9]|ace\\s*[3-9])",
          "realme\\s*gt\\s*[5-9]",
          "huawei\\s*(mate\\s*(6|7)\\d|pura\\s*(70|80))",
          "honor\\s*magic\\s*[5-9]",
          "pixel\\s*(8|9|10)\\s*pro",
          "xperia\\s*(1|5)\\s*(iv|v|vi|vii)",
          "rog\\s*phone\\s*[6-9]",
          "(red\\s*magic|redmagic)\\s*[8-9]",
          "nubia\\s*z[5-9]0",
          "nothing\\s*phone\\s*\\(?[2-3]\\)?",
          "meizu\\s*2[0-3]"
        ]
      },
      {
        id: "mid", fps: 60, quality: "medium", label: "主流 · 60帧",
        patterns: [
          "iphone\\s*(1[1-9]|x[rs]?|se\\s*[23])",
          "galaxy\\s*(s2[0-2]|note\\s*20|a[5-7]\\d|m[5-6]\\d)",
          "xiaomi\\s*(1[0-3]|civi)|(^|\\s)mi\\s*(9|1[0-3])",
          "redmi\\s*(k[4-6]0|note\\s*1[0-5]|note\\s*[7-9])",
          "vivo\\s*(x[5-8]0|s1[5-9]|y7\\d|nex)",
          "oppo\\s*(reno\\s*[6-9]|k(9|1[0-2])|find\\s*x[3-5])",
          "huawei\\s*(p[4-6]0|mate\\s*[4-5]0|nova\\s*(9|1[0-3]))",
          "honor\\s*([7-9]0|magic\\s*4|v[2-4])",
          "oneplus\\s*([8-9]|10|nord\\s*[2-4])",
          "pixel\\s*[6-8]",
          "xperia\\s*(1|5)\\s*(ii|iii)|xperia\\s*10\\s*(iv|v|vi)",
          "meizu\\s*(18|19)",
          "realme\\s*(gt|neo)"
        ]
      },
      {
        id: "low", fps: 30, quality: "low", label: "入门 · 30帧",
        patterns: [
          "redmi\\s*(a|9|10|12)",
          "galaxy\\s*a[0-3]",
          "huawei\\s*(y|畅享|nova\\s*[1-8])",
          "honor\\s*(play|x\\d|9x)",
          "oppo\\s*a\\d",
          "vivo\\s*y\\d",
          "iphone\\s*([5-8]|x)"
        ]
      }
    ],
    brandFallbacks: [
      { match: "realme|真我", rule: "realme" },
      { match: "vivo|iqoo", rule: "vivo" },
      { match: "oppo|oneplus", rule: "oppo" },
      { match: "samsung|galaxy", rule: "samsung" },
      { match: "xiaomi|redmi|poco", rule: "xiaomi" },
      { match: "huawei|honor", rule: "huawei" },
      { match: "apple|iphone", rule: "apple" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
