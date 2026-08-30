import assert from "node:assert/strict";
import { resolveInboundCast } from "../src/lib/diary-match";

const byName = resolveInboundCast({
  to: "diary@h-mitsu.com",
  from: "美咲 <noreply@example.com>",
  subject: "今日の出勤",
  text: "こんにちは、美咲です。",
});
assert.equal(byName?.name, "美咲");
assert.equal(byName?.storeId, "store_nishi");

const byStore = resolveInboundCast({
  to: "diary+kasai@h-mitsu.com",
  subject: "写メ日記",
  text: "あかりです。葛西で待ってます。",
});
assert.equal(byStore?.name, "あかり");

const byPlus = resolveInboundCast({
  to: "diary+kaori@h-mitsu.com",
  text: "本文",
});
assert.equal(byPlus?.name, "香織");

const unknown = resolveInboundCast({
  to: "diary@h-mitsu.com",
  text: "名無しの本文だけ",
});
assert.equal(unknown, undefined);

console.log("inbound resolve ok");
